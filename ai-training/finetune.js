
 * Script pentru fine-tuning OpenAI - YouMatter
 * 
 * IMPORTANT: Rulează mai întâi `npm run prepare` pentru a combina dataseturile!
 */

import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!process.env.OPENAI_API_KEY) {
  console.error(`
╔═══════════════════════════════════════════════════════╗
║  ❌ EROARE: OPENAI_API_KEY nu este setat!              ║
╠═══════════════════════════════════════════════════════╣
║  1. Creează un fișier .env în folderul ai-training    ║
║  2. Adaugă: OPENAI_API_KEY=sk-...                     ║
║  3. Rulează din nou acest script                      ║
╚═══════════════════════════════════════════════════════╝
  `);
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const DATASET_FILE = path.join(__dirname, 'dataset_combined.jsonl');

async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║         YouMatter - OpenAI Fine-tuning                ║
╚═══════════════════════════════════════════════════════╝
  `);

  if (!fs.existsSync(DATASET_FILE)) {
    console.error(`
❌ Fișierul dataset_combined.jsonl nu există!

Rulează mai întâi:
  npm run prepare

Aceasta va combina toate fișierele din datasets/ într-un singur fișier.
    `);
    process.exit(1);
  }

  const content = fs.readFileSync(DATASET_FILE, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim());
  console.log(`📊 Dataset: ${lines.length} exemple`);

  if (lines.length < 10) {
    console.error('❌ Sunt necesare minim 10 exemple pentru fine-tuning.');
    process.exit(1);
  }

  try {

    console.log('\n📤 Se încarcă datasetul pe OpenAI...');
    
    const file = await openai.files.create({
      file: fs.createReadStream(DATASET_FILE),
      purpose: 'fine-tune'
    });

    console.log(`✅ Fișier încărcat: ${file.id}`);

    console.log('\n🚀 Se pornește procesul de fine-tuning...');
    
    const fineTune = await openai.fineTuning.jobs.create({
      training_file: file.id,
      model: 'gpt-4o-mini-2024-07-18', // Cel mai bun raport calitate/preț
      hyperparameters: {
        n_epochs: 6,
      },
      suffix: 'youmatter'
    });

    console.log(`
╔═══════════════════════════════════════════════════════╗
║  ✅ FINE-TUNING PORNIT CU SUCCES!                     ║
╠═══════════════════════════════════════════════════════╣
║                                                       ║
║  📋 Job ID: ${fineTune.id.padEnd(35)}║
║  📊 Model: gpt-4o-mini-2024-07-18                     ║
║  📝 Exemple: ${String(lines.length).padEnd(38)}║
║  ⏱️  Status: ${fineTune.status.padEnd(37)}║
║                                                       ║
╠═══════════════════════════════════════════════════════╣
║  Pentru a verifica statusul, rulează:                 ║
║  npm run status                                       ║
║                                                       ║
║  Sau verifică pe: platform.openai.com/finetune        ║
╚═══════════════════════════════════════════════════════╝
    `);

    const jobInfo = {
      jobId: fineTune.id,
      fileId: file.id,
      model: 'gpt-4o-mini-2024-07-18',
      examples: lines.length,
      startedAt: new Date().toISOString(),
      status: fineTune.status
    };

    fs.writeFileSync(
      path.join(__dirname, 'finetune_job.json'),
      JSON.stringify(jobInfo, null, 2)
    );

    console.log('💾 Informații salvate în finetune_job.json');

  } catch (error) {
    console.error(`
❌ EROARE: ${error.message}

Verifică:
- API key-ul este valid?
- Ai credit suficient în cont OpenAI?
- Datasetul este valid? (rulează npm run prepare pentru a verifica)
    `);
    process.exit(1);
  }
}

main();
