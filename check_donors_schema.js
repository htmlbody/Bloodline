
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://riajpqbnnfkonvhaipwp.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpYWpwcWJubmZrb252aGFpcHdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjYxNTk5NywiZXhwIjoyMDg4MTkxOTk3fQ.IAznaMjHn4O4BMYs0NO1-L1VCwIOEC9hYEbQFaFGBSg';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function checkColumns() {
    console.log('--- Checking Donors Columns ---');
    // Try to select one row and see what we get
    const { data, error } = await supabase.from('donors').select('*').limit(1);

    if (error) {
        console.error('Error selecting *:', error);
    } else {
        if (data.length > 0) {
            console.log('Columns found:', Object.keys(data[0]));
        } else {
            console.log('No rows found, trying to get columns from schema...');
            // Another trick to get columns
            const { data: columns, error: cErr } = await supabase.rpc('get_table_columns', { table_name: 'donors' });
            if (cErr) console.error('RPC Error:', cErr);
            else console.log('Columns from RPC:', columns);
        }
    }
}

checkColumns();
