import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import readline from 'readline';
import path from 'path';
import { AnalysisResult, BullyingType, SeverityLevel } from '../types';

interface PythonPredictResult {
  error?: string;
  is_bullying?: boolean;
  types?: string[];
  primary_type?: string | null;
  severity?: string;
  confidence?: number;
}

const REQUEST_TIMEOUT_MS = Number(process.env.BERT_REQUEST_TIMEOUT_MS) || 90_000;
const DAEMON_START_TIMEOUT_MS = Number(process.env.BERT_DAEMON_START_TIMEOUT_MS) || 300_000;
const ONE_SHOT_TIMEOUT_MS = Number(process.env.BERT_ONE_SHOT_TIMEOUT_MS) || 180_000;
const DAEMON_SLOW_WARN_MS = 120_000;

function getDetectorRoot(): string {
  if (process.env.BULLYING_DETECTOR_PATH) {
    return path.resolve(process.env.BULLYING_DETECTOR_PATH);
  }
  return path.resolve(__dirname, '../../../bullying-detection');
}

function getPythonExecutable(): string {
  return process.env.BULLYING_DETECTOR_PYTHON || 'python';
}

function getScriptPath(): string {
  return path.join(getDetectorRoot(), 'bert_predict.py');
}

function isDaemonEnabled(): boolean {
  return process.env.BERT_USE_DAEMON !== 'false';
}

let daemonProc: ChildProcessWithoutNullStreams | null = null;
let daemonReady = false;
let daemonHardFailed = false;
let daemonStarting: Promise<void> | null = null;
let readlineInterface: readline.Interface | null = null;
let startupSlowLogged = false;

type PendingRequest = {
  resolve: (line: string) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
};

type ReadyWaiter = {
  resolve: () => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
};

const pendingResponses: PendingRequest[] = [];
const readyWaiters: ReadyWaiter[] = [];

let analysisChain: Promise<unknown> = Promise.resolve();

function enqueueAnalysis<T>(fn: () => Promise<T>): Promise<T> {
  const run = analysisChain.then(fn, fn);
  analysisChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function rejectAllPending(error: Error): void {
  while (pendingResponses.length > 0) {
    const pending = pendingResponses.shift();
    if (!pending) break;
    clearTimeout(pending.timer);
    pending.reject(error);
  }
}

function rejectReadyWaiters(error: Error): void {
  while (readyWaiters.length > 0) {
    const waiter = readyWaiters.shift();
    if (!waiter) break;
    clearTimeout(waiter.timer);
    waiter.reject(error);
  }
}

function resolveReadyWaiters(): void {
  while (readyWaiters.length > 0) {
    const waiter = readyWaiters.shift();
    if (!waiter) break;
    clearTimeout(waiter.timer);
    waiter.resolve();
  }
}

function resetDaemonState(killProcess = false): void {
  daemonReady = false;
  if (readlineInterface) {
    readlineInterface.close();
    readlineInterface = null;
  }
  if (killProcess && daemonProc) {
    try {
      daemonProc.kill();
    } catch {

    }
  }
  daemonProc = null;
  daemonStarting = null;
  startupSlowLogged = false;
}

function handleDaemonExit(code: number | null, signal: NodeJS.Signals | null): void {
  const reason = signal ? `signal ${signal}` : `code ${code}`;
  const error = new Error(`Procesul BERT daemon s-a închis (${reason})`);
  rejectAllPending(error);
  rejectReadyWaiters(error);
  resetDaemonState(false);
  daemonHardFailed = true;
}

function getPythonArgs(...scriptArgs: string[]): string[] {
  return ['-u', getScriptPath(), ...scriptArgs];
}

function spawnPython(
  scriptArgs: string[],
  extraEnv: Record<string, string> = {}
): ChildProcessWithoutNullStreams {
  const python = getPythonExecutable();
  return spawn(python, getPythonArgs(...scriptArgs), {
    cwd: getDetectorRoot(),
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      ...process.env,
      PYTHONUNBUFFERED: '1',
      PYTHONIOENCODING: 'utf-8',
      TRANSFORMERS_VERBOSITY: 'error',
      HF_HUB_DISABLE_PROGRESS_BARS: '1',
      ...extraEnv,
    },
  });
}

function attachDaemonStdout(proc: ChildProcessWithoutNullStreams): void {
  if (readlineInterface) return;

  readlineInterface = readline.createInterface({ input: proc.stdout });
  readlineInterface.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed || !daemonReady) return;

    const pending = pendingResponses.shift();
    if (pending) {
      clearTimeout(pending.timer);
      pending.resolve(trimmed);
    }
  });
}

function writeToDaemonStdin(payload: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!daemonProc?.stdin) {
      reject(new Error('BERT daemon stdin indisponibil'));
      return;
    }

    const line = `${payload}\n`;
    const ok = daemonProc.stdin.write(line, 'utf8', (err) => {
      if (err) reject(err);
    });

    if (ok) {
      resolve();
      return;
    }

    daemonProc.stdin.once('drain', () => resolve());
    daemonProc.stdin.once('error', reject);
  });
}

function waitForDaemonReady(): Promise<void> {
  if (daemonReady && daemonProc) {
    return Promise.resolve();
  }
  if (daemonHardFailed) {
    return Promise.reject(new Error('BERT daemon indisponibil permanent'));
  }

  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      const idx = readyWaiters.findIndex((w) => w.timer === timer);
      if (idx >= 0) readyWaiters.splice(idx, 1);
      reject(
        new Error(
          'Modelele BERT se încarcă încă. Așteaptă mesajul „BERT daemon READY” în consola backend, apoi reîncearcă.'
        )
      );
    }, DAEMON_START_TIMEOUT_MS);

    readyWaiters.push({ resolve, reject, timer });
  });
}

function spawnDaemonProcess(): Promise<void> {
  console.log('⏳ BERT daemon: se încarcă modelele (prima dată poate dura 2-5 minute pe CPU)...');

  return new Promise<void>((resolve, reject) => {
    const proc = spawnPython(['--daemon']);

    daemonProc = proc;
    proc.stdout.setEncoding('utf8');
    proc.stderr.setEncoding('utf8');
    attachDaemonStdout(proc);

    const slowTimer = setTimeout(() => {
      if (!startupSlowLogged) {
        startupSlowLogged = true;
        console.warn('⏳ BERT daemon: încă se încarcă... (nu opri backend-ul)');
      }
    }, DAEMON_SLOW_WARN_MS);

    proc.stderr.on('data', (chunk: string) => {
      if (chunk.includes('READY')) {
        clearTimeout(slowTimer);
        daemonReady = true;
        console.log('✅ BERT daemon READY (modele în memorie)');
        resolve();
        resolveReadyWaiters();
      } else if (chunk.includes('FAILED')) {
        clearTimeout(slowTimer);
        daemonHardFailed = true;
        const err = new Error('BERT daemon: încărcarea modelelor a eșuat');
        reject(err);
        rejectReadyWaiters(err);
        resetDaemonState(true);
      }
    });

    proc.on('error', (e) => {
      clearTimeout(slowTimer);
      daemonHardFailed = true;
      const err = new Error(`Nu s-a putut porni BERT daemon: ${(e as Error).message}`);
      reject(err);
      rejectReadyWaiters(err);
      resetDaemonState(true);
    });

    proc.on('close', (code, signal) => {
      clearTimeout(slowTimer);
      if (!daemonReady) {
        const err = new Error(`BERT daemon s-a închis înainte de READY (${signal || code})`);
        reject(err);
        rejectReadyWaiters(err);
      }
      handleDaemonExit(code, signal);
    });
  });
}

async function ensureDaemonStarted(): Promise<void> {
  if (daemonReady && daemonProc) {
    return;
  }
  if (daemonHardFailed) {
    throw new Error('BERT daemon indisponibil permanent');
  }
  if (daemonProc && !daemonReady) {
    return waitForDaemonReady();
  }
  if (daemonStarting) {
    return daemonStarting;
  }

  daemonStarting = spawnDaemonProcess().finally(() => {
    daemonStarting = null;
  });

  return daemonStarting;
}

async function runOneShotAnalysis(payload: string): Promise<string> {
  console.log('⏳ Analiză one-shot BERT (încărcare modele — ~30-60 sec)...');

  return new Promise<string>((resolve, reject) => {
    const proc = spawnPython(['--json']);

    let out = '';
    let err = '';
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error('Analiza BERT durează prea mult. Încearcă din nou.'));
    }, ONE_SHOT_TIMEOUT_MS);

    proc.stdout.setEncoding('utf8');
    proc.stderr.setEncoding('utf8');
    proc.stdout.on('data', (chunk: string) => {
      out += chunk;
    });
    proc.stderr.on('data', (chunk: string) => {
      err += chunk;
    });

    proc.on('error', (e) => {
      clearTimeout(timer);
      reject(new Error(`Nu s-a putut porni Python: ${(e as Error).message}`));
    });

    proc.stdin.write(payload, 'utf8');
    proc.stdin.end();

    proc.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0 && !out.trim()) {
        reject(
          new Error(
            err.trim() ||
              `bert_predict.py s-a încheiat cu codul ${code}. Verifică bullying-detection/models_bert/.`
          )
        );
        return;
      }
      resolve(out);
    });
  });
}

async function runDaemonAnalysis(payload: string): Promise<string> {
  await ensureDaemonStarted();

  if (!daemonProc || !daemonReady) {
    throw new Error('BERT daemon indisponibil');
  }

  return new Promise<string>((resolve, reject) => {
    const pending: PendingRequest = {
      resolve,
      reject,
      timer: setTimeout(() => {
        const idx = pendingResponses.indexOf(pending);
        if (idx >= 0) pendingResponses.splice(idx, 1);
        resetDaemonState(true);
        reject(new Error('Timeout la analiza BERT daemon'));
      }, REQUEST_TIMEOUT_MS),
    };

    pendingResponses.push(pending);

    writeToDaemonStdin(payload).catch((e) => {
      clearTimeout(pending.timer);
      const idx = pendingResponses.indexOf(pending);
      if (idx >= 0) pendingResponses.splice(idx, 1);
      reject(e instanceof Error ? e : new Error(String(e)));
    });
  });
}

async function invokePythonPredict(payload: string): Promise<string> {
  if (isDaemonEnabled()) {
    try {
      return await runDaemonAnalysis(payload);
    } catch (daemonError) {
      const err = daemonError instanceof Error ? daemonError : new Error(String(daemonError));

      if (daemonProc && !daemonReady && !daemonHardFailed) {
        throw new Error(
          'Modelele AI se încarcă. Așteaptă mesajul „BERT daemon READY” în consola backend, apoi reîncearcă.'
        );
      }

      console.warn('BERT daemon eșuat, fallback one-shot:', err.message);
      resetDaemonState(true);
      daemonHardFailed = false;
      return runOneShotAnalysis(payload);
    }
  }

  return runOneShotAnalysis(payload);
}

export function isBertDaemonReady(): boolean {
  return daemonReady && daemonProc !== null;
}

export async function startBertDaemon(): Promise<void> {
  if (!isDaemonEnabled()) {
    console.log('BERT daemon dezactivat (BERT_USE_DAEMON=false)');
    return;
  }
  try {
    await ensureDaemonStarted();
    console.log('✅ BERT daemon pornit (modele încărcate în memorie)');
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (daemonProc && !daemonReady) {
      console.warn(`⚠️ BERT daemon se încarcă în fundal: ${msg}`);
    } else {
      console.warn('⚠️ BERT daemon indisponibil, se folosește mod one-shot la analiză:', msg);
    }
  }
}

export function stopBertDaemon(): void {
  if (daemonProc && daemonReady) {
    try {
      daemonProc.stdin.write('SHUTDOWN\n', 'utf8');
    } catch {
    }
  }
  rejectAllPending(new Error('BERT daemon oprit'));
  rejectReadyWaiters(new Error('BERT daemon oprit'));
  resetDaemonState(true);
  daemonHardFailed = false;
}

function mapPrimarySlugToBullyingType(primarySlug: string | undefined | null, isBullying: boolean): BullyingType {
  if (!isBullying || !primarySlug) {
    return BullyingType.NONE;
  }
  const primary = primarySlug.toLowerCase();
  const table: Record<string, BullyingType> = {
    verbal: BullyingType.VERBAL,
    amenintare: BullyingType.AMENINTARE,
    discriminare: BullyingType.DISCRIMINARE,
    sexual: BullyingType.SEXUAL,
    cyber: BullyingType.CYBER,
    doxxing: BullyingType.DOXXING,
    santaj: BullyingType.SANTAJ,
    excludere: BullyingType.EXCLUDERE,
  };
  return table[primary] ?? BullyingType.MIXT;
}

function mapPythonSeverityToLevel(severity: string | undefined): SeverityLevel {
  if (!severity) {
    return SeverityLevel.LOW;
  }
  const s = severity
    .toLowerCase()
    .replace(/ă|â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/ș/g, 's')
    .replace(/ț/g, 't');
  if (s.includes('critic')) {
    return SeverityLevel.HIGH;
  }
  if (s.includes('ridicat')) {
    return SeverityLevel.HIGH;
  }
  if (s.includes('medie')) {
    return SeverityLevel.MEDIUM;
  }
  return SeverityLevel.LOW;
}

function buildRecommendations(isBullying: boolean, severity: SeverityLevel): string[] {
  if (!isBullying) {
    return [
      'Nu s-au detectat forme clare de bullying în textul analizat.',
      'Dacă te simți totuși rău, vorbește cu un adult de încredere.',
    ];
  }
  const base = [
    'Păstrează dovezi (mesaje, capturi de ecran) într-un loc sigur.',
    'Caută sprijin de la un adult de încredere (părinte, profesor, consilier școlar).',
  ];
  if (severity === SeverityLevel.HIGH || severity === SeverityLevel.CRITICAL) {
    return [
      'Situația este evaluată ca fiind gravă: nu rămâne singur/ă și anunță un adult cât mai curând.',
      ...base,
    ];
  }
  return base;
}

function pythonResultToAnalysisResult(raw: PythonPredictResult): AnalysisResult {
  const isBullying = Boolean(raw.is_bullying);
  const types = raw.types ?? [];
  const primarySlug = raw.primary_type ?? (types?.length ? types[0] : undefined);
  const bullyingType = mapPrimarySlugToBullyingType(primarySlug, isBullying);
  const severity = mapPythonSeverityToLevel(raw.severity);
  const confidenceScore =
    typeof raw.confidence === 'number' && !Number.isNaN(raw.confidence)
      ? Math.min(1, Math.max(0, raw.confidence))
      : 0;

  return {
    bullyingType,
    severity,
    confidenceScore,
    recommendations: buildRecommendations(isBullying, severity),
  };
}

export async function analyzeWithLocalPython(
  content: string,
  screenshotBase64?: string
): Promise<AnalysisResult> {
  const normalizedText =
    typeof content === 'string' ? content.trim() : String(content ?? '').trim();

  const payload = JSON.stringify({
    text: normalizedText,
    screenshotBase64: screenshotBase64 || '',
  });

  const stdout = await enqueueAnalysis(() => invokePythonPredict(payload));

  let parsed: PythonPredictResult;
  try {
    parsed = JSON.parse(stdout.trim()) as PythonPredictResult;
  } catch {
    throw new Error(
      `Răspuns invalid de la bert_predict.py (nu e JSON). stdout: ${stdout.slice(0, 200)}`
    );
  }

  if (parsed.error) {
    throw new Error(parsed.error);
  }

  return pythonResultToAnalysisResult(parsed);
}
