import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local", "utf8");
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const keyMatch = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/);
if (!urlMatch || !keyMatch) {
  console.error("Missing env vars");
  process.exit(1);
}
const supabase = createClient(urlMatch[1], keyMatch[1]);
async function run() {
  const { data, error } = await supabase.from("base_resumes").select("*").limit(1);
  if (error) {
    console.error("DB Error:", error);
  } else if (data && data.length > 0) {
    console.log("Found resume for user:", data[0].user_id);
    console.log("Original File URL:", data[0].original_file_url);
  } else {
    console.log("No base resumes found.");
  }
}
run();
