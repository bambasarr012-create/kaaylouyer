import { createClient } from "@supabase/supabase-js";

// ATTENTION : ce client utilise la clé "service_role", qui a tous les droits
// sur la base de données (elle ignore les règles de sécurité RLS). Il ne doit
// JAMAIS être importé dans un composant "use client" ni exposé au navigateur.
// Il ne doit être utilisé que dans des fichiers app/api/**/route.ts (côté serveur).

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
