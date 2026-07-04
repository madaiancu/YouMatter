
 * Script pentru pregătirea și validarea datasetului YouMatter
 * 
 * Acest script:
 * 1. Combină toate fișierele JSONL din folderul datasets/
 * 2. Validează formatul fiecărui exemplu
 * 3. Afișează statistici despre dataset
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const datasetsFolder = path.join(__dirname, 'datasets');
const outputFile = path.join(__dirname, 'dataset_combined.jsonl');

const stats = {
  totalExamples: 0,
  validExamples: 0,
  invalidExamples: 0,
  errors: [],
  fileStats: {},
  categories: {
    introducere: 0,
    bullying_verbal: 0,
    cyberbullying: 0,
    excludere: 0,
    fizic_amenintari: 0,
    criza: 0,
    followup: 0,
    coaching: 0,
    emotional: 0,
    reflectie: 0,
    altele: 0
  }
};

 * Validează un exemplu de conversație
 */
function validateExample(line, lineNumber, filename) {
  try {
    const example = JSON.parse(line);
    
    if (!example.messages || !Array.isArray(example.messages)) {
      throw new Error('Lipsește câmpul "messages" sau nu e array');
    }
    
    const roles = example.messages.map(m => m.role);
    
    if (!roles.includes('system')) throw new Error('Lipsește system message');
    if (!roles.includes('user')) throw new Error('Lipsește user message');
    if (!roles.includes('assistant')) throw new Error('Lipsește assistant message');
    
    for (const msg of example.messages) {
      if (!msg.role || !msg.content) {
        throw new Error('Mesaj invalid - lipsește role sau content');
      }
    }
    

    const lowerFilename = filename.toLowerCase();
    if (lowerFilename.includes('introducere') || lowerFilename.includes('01_')) {
      stats.categories.introducere++;
    } else if (lowerFilename.includes('verbal') || lowerFilename.includes('02_')) {
      stats.categories.bullying_verbal++;
    } else if (lowerFilename.includes('cyber') || lowerFilename.includes('03_')) {
      stats.categories.cyberbullying++;
    } else if (lowerFilename.includes('excludere') || lowerFilename.includes('04_')) {
      stats.categories.excludere++;
    } else if (lowerFilename.includes('fizic') || lowerFilename.includes('05_')) {
      stats.categories.fizic_amenintari++;
    } else if (lowerFilename.includes('criza') || lowerFilename.includes('06_')) {
      stats.categories.criza++;
    } else if (lowerFilename.includes('followup') || lowerFilename.includes('07_')) {
      stats.categories.followup++;
    } else if (lowerFilename.includes('coaching') || lowerFilename.includes('08_')) {
      stats.categories.coaching++;
    } else if (lowerFilename.includes('emotional') || lowerFilename.includes('09_')) {
      stats.categories.emotional++;
    } else if (lowerFilename.includes('reflectie') || lowerFilename.includes('10_')) {
      stats.categories.reflectie++;
    } else {
      stats.categories.altele++;
    }
    
    return { valid: true, example };
    
  } catch (error) {
    return { 
      valid: false, 
      error: `${filename}:${lineNumber} - ${error.message}` 
    };
  }
}

 * Procesează fișierele
 */
function processFiles() {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║       YouMatter - Pregătire Dataset Fine-tuning       ║
╚═══════════════════════════════════════════════════════╝
`);

  if (!fs.existsSync(datasetsFolder)) {
    console.log('⚠️  Folderul "datasets/" nu există. Se caută fișiere în directorul curent...');
    return processLegacyFiles();
  }

  const allExamples = [];
  const files = fs.readdirSync(datasetsFolder).filter(f => f.endsWith('.jsonl'));
  
  console.log(`📁 Se procesează ${files.length} fișiere din datasets/\n`);
  
  for (const filename of files) {
    const filepath = path.join(datasetsFolder, filename);
    const content = fs.readFileSync(filepath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    let fileValid = 0;
    let fileInvalid = 0;
    
    for (let i = 0; i < lines.length; i++) {
      stats.totalExamples++;
      const result = validateExample(lines[i], i + 1, filename);
      
      if (result.valid) {
        stats.validExamples++;
        fileValid++;
        allExamples.push(lines[i]);
      } else {
        stats.invalidExamples++;
        fileInvalid++;
        stats.errors.push(result.error);
      }
    }
    
    stats.fileStats[filename] = { valid: fileValid, invalid: fileInvalid };
    const status = fileInvalid === 0 ? '✅' : '⚠️';
    console.log(`${status} ${filename}: ${fileValid} exemple`);
  }
  

  fs.writeFileSync(outputFile, allExamples.join('\n'));
  
  printStats();
}

 * Procesează fișierele vechi (pentru compatibilitate)
 */
function processLegacyFiles() {
  const sourceFiles = [
    'dataset_youmatter.jsonl',
    'dataset_youmatter_part2.jsonl'
  ];
  
  const allExamples = [];
  
  for (const filename of sourceFiles) {
    const filepath = path.join(__dirname, filename);
    
    if (!fs.existsSync(filepath)) {
      console.log(`⚠️  ${filename} nu există, se sare peste...`);
      continue;
    }
    
    console.log(`📄 ${filename}...`);
    
    const content = fs.readFileSync(filepath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    for (let i = 0; i < lines.length; i++) {
      stats.totalExamples++;
      const result = validateExample(lines[i], i + 1, filename);
      
      if (result.valid) {
        stats.validExamples++;
        allExamples.push(lines[i]);
      } else {
        stats.invalidExamples++;
        stats.errors.push(result.error);
      }
    }
  }
  
  fs.writeFileSync(outputFile, allExamples.join('\n'));
  printStats();
}

 * Afișează statisticile
 */
function printStats() {
  console.log(`
═══════════════════════════════════════════════════════
📊 STATISTICI DATASET
═══════════════════════════════════════════════════════

   📝 Total exemple: ${stats.totalExamples}
   ✅ Valide: ${stats.validExamples}
   ❌ Invalide: ${stats.invalidExamples}

📂 CATEGORII:
───────────────────────────────────────────────────────
   👋 Introducere & Gen: ${stats.categories.introducere}
   💬 Bullying verbal: ${stats.categories.bullying_verbal}
   💻 Cyberbullying: ${stats.categories.cyberbullying}
   🚫 Excludere socială: ${stats.categories.excludere}
   👊 Fizic & Amenințări: ${stats.categories.fizic_amenintari}
   🚨 Criză & Urgență: ${stats.categories.criza}
   🔄 Follow-up & Check-in: ${stats.categories.followup}
   👨‍👩‍👧 Coaching adulți: ${stats.categories.coaching}
   💙 Suport emoțional: ${stats.categories.emotional}
   🪞 Reflecție & Încredere: ${stats.categories.reflectie}
   📦 Altele: ${stats.categories.altele}
`);

  if (stats.errors.length > 0 && stats.errors.length <= 10) {
    console.log(`❌ ERORI GĂSITE:`);
    console.log(`───────────────────────────────────────────────────────`);
    stats.errors.forEach(err => console.log(`   • ${err}`));
  } else if (stats.errors.length > 10) {
    console.log(`❌ ${stats.errors.length} erori găsite (primele 10):`);
    stats.errors.slice(0, 10).forEach(err => console.log(`   • ${err}`));
  }

  const avgTokensPerExample = 500;
  const trainingTokens = stats.validExamples * avgTokensPerExample * 3;
  const costPerMillion = 3; // $3/1M pentru gpt-4o-mini
  const estimatedCost = (trainingTokens / 1000000) * costPerMillion;

  console.log(`
💰 COST ESTIMAT:
───────────────────────────────────────────────────────
   Tokens antrenament: ~${trainingTokens.toLocaleString()}
   Cost estimat: ~$${estimatedCost.toFixed(2)}

═══════════════════════════════════════════════════════
`);

  if (stats.validExamples < 50) {
    console.log(`⚠️  ATENȚIE: OpenAI recomandă minim 50 exemple pentru fine-tuning.`);
  } else if (stats.validExamples >= 200) {
    console.log(`🎉 Excelent! Ai ${stats.validExamples} exemple - un dataset solid!`);
  } else {
    console.log(`✅ Datasetul e gata pentru fine-tuning!`);
  }

  console.log(`
📄 Fișierul combinat: dataset_combined.jsonl
🚀 Pentru a antrena: npm run finetune
`);
}

processFiles();
