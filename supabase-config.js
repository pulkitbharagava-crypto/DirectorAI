const SUPABASE_URL = "https://jcasngydsigbublthnpz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_IhNaPvxQfuSp3q5T7Q3I0w_Z0l_zEGC";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

window.supabaseClient = supabaseClient;