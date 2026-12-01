import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "(https://oiesexstnyqdidscmjbi.supabase.co)";
const SUPABASE_ANON_KEY = "(sb_publishable__m6KCMTNhAsGB2pO9cfx_A_E2bt0QEh)";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);