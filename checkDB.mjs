import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '../Users/sangeethsajanbaby/Documents/Applications/ResumeMaker/resumeforge/.env.local');
let envContent;
try {
  envContent = fs.readFileSync(envPath, 'utf8');
} catch (e) {
  const envPath2 = path.resolve('/Users/sangeethsajanbaby/Documents/Applications/ResumeMaker/resumeforge/.env.local');
  envContent = fs.readFileSync(envPath2, 'utf8');
}

const getEnv = (key) => {
  const match = envContent.match(new RegExp(`${key}=(.*)`));
  return match ? match[1] : null;
};

const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL');
const supabaseKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase.from('base_resumes').select('template_profile, original_file_name').order('created_at', { ascending: false }).limit(2);
  console.log(JSON.stringify(data, null, 2));
}

check();
