/* Public browser configuration. The publishable key is designed for frontend use.
   Database access is protected by Row Level Security. Never put a secret/service key here. */
const SUPABASE_URL = "https://snfevmqxzwtfuqtayglq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ShIXOMgMDIHAhxGNIY-kTw_Vns9ZUij";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
