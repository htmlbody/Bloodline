
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://riajpqbnnfkonvhaipwp.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpYWpwcWJubmZrb252aGFpcHdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjYxNTk5NywiZXhwIjoyMDg4MTkxOTk3fQ.IAznaMjHn4O4BMYs0NO1-L1VCwIOEC9hYEbQFaFGBSg';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function checkUsers() {
    console.log('--- PROFILES ---');
    const { data: profiles, error: pErr } = await supabase.from('profiles').select('email, whatsapp_number, phone');
    if (pErr) console.error(pErr);
    else console.table(profiles);

    console.log('--- DONORS ---');
    const { data: donors, error: dErr } = await supabase.from('donors').select('email, phone');
    if (dErr) console.error(dErr);
    else console.table(donors);
}

checkUsers();
