
 * Script pentru verificarea statusului fine-tuning
 * 
 * Utilizare:
 *   node check_status.js                    # Verifică job-ul din current_job.txt
 *   node check_status.js ftjob-abc123       # Verifică un job specific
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
  console.error('❌ OPENAI_API_KEY nu e setat în .env');
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function checkStatus() {

  let jobId = process.argv[2];
  
  if (!jobId) {
    const jobTxt = path.join(__dirname, 'current_job.txt');
    const jobJson = path.join(__dirname, 'finetune_job.json');
    if (fs.existsSync(jobTxt)) {
      jobId = fs.readFileSync(jobTxt, 'utf-8').trim();
    } else if (fs.existsSync(jobJson)) {
      const info = JSON.parse(fs.readFileSync(jobJson, 'utf-8'));
      jobId = info.jobId;
    }
    if (!jobId) {
      console.error('❌ Niciun job ID: pune ftjob-... ca argument sau creează finetune_job.json (după npm run finetune)');
      console.log('\nUtilizare: node check_status.js ftjob-abc123');
      process.exit(1);
    }
  }
  
  console.log(`\n🔍 Se verifică statusul pentru: ${jobId}\n`);
  
  try {
    const job = await openai.fineTuning.jobs.retrieve(jobId);
    
    console.log(`═══════════════════════════════════════`);
    console.log(`📊 STATUS FINE-TUNING`);
    console.log(`═══════════════════════════════════════`);
    console.log(`   Job ID: ${job.id}`);
    console.log(`   Status: ${job.status}`);
    console.log(`   Model bază: ${job.model}`);
    console.log(`   Creat: ${new Date(job.created_at * 1000).toLocaleString()}`);
    
    if (job.finished_at) {
      console.log(`   Terminat: ${new Date(job.finished_at * 1000).toLocaleString()}`);
    }
    
    if (job.fine_tuned_model) {
      console.log(`\n🎉 MODEL FINALIZAT:`);
      console.log(`   ${job.fine_tuned_model}`);
    }
    
    if (job.error) {
      console.log(`\n❌ EROARE:`);
      console.log(`   ${job.error.message}`);
    }
    

    console.log(`\n📋 EVENIMENTE RECENTE:`);
    console.log(`───────────────────────────────────────`);
    
    const events = await openai.fineTuning.jobs.listEvents(jobId, { limit: 10 });
    
    for (const event of events.data.reverse()) {
      const time = new Date(event.created_at * 1000).toLocaleTimeString();
      console.log(`   [${time}] ${event.message}`);
    }
    
    console.log(`═══════════════════════════════════════\n`);
    
  } catch (error) {
    console.error(`❌ Eroare: ${error.message}`);
  }
}

checkStatus();

