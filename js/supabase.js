// ==========================================
// CONNECTA - CONEXÃO COM SUPABASE
// ==========================================

const SUPABASE_URL = "https://mztctggrfnrdvwvcixim.supabase.co";

const SUPABASE_KEY = "sb_publishable_MK6yCkK6T5yYJF6D3zIwpA_ZuZJlbnh";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("CONNECTA: Supabase inicializado!");