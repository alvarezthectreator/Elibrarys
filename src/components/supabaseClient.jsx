import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://qqmfruqtmjzkdzvlnubd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbWZydXF0bWp6a2R6dmxudWJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTE2NjgsImV4cCI6MjA4MzE4NzY2OH0.aEaPq-eyWQC9hiWWBHK0QHMMZtoGwP01eQM7ygj_lqo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);