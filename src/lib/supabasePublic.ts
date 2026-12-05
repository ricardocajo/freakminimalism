// FREAK CARD Supabase project: URL and the PUBLIC anon key. Both are public by
// design (the FREAK CARD site ships the same key); every table and function is
// protected by row level security and by checks on the member's own login.
// Never put the secret/service_role key here or anywhere on Vercel.
export const SUPABASE_URL = "https://ckqhzjicmtbowuikrerw.supabase.co";
export const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrcWh6amljbXRib3d1aWtyZXJ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTIzMTksImV4cCI6MjA3NzkyODMxOX0.hjI15BLxOYpyyEBZfAjfWWyXujQpms8f_fXvO6XhIuo";
