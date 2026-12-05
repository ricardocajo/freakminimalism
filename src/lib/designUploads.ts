// Design files from the Personalizar page go straight from the browser to a
// private Supabase Storage bucket (FREAK CARD project). The anon key below is
// public by design (the FREAK CARD site ships the same one): the bucket's only
// rule lets it ADD a file under pending/<uuid>/, never read, list or replace
// one. The shop opens the files in the Supabase dashboard; the Stripe order
// carries each file's path. Bucket + rule: FREAK-CLIENTE
// supabase/migrations/20261205_customize_designs_bucket.sql.

export const SUPABASE_URL = "https://ckqhzjicmtbowuikrerw.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrcWh6amljbXRib3d1aWtyZXJ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTIzMTksImV4cCI6MjA3NzkyODMxOX0.hjI15BLxOYpyyEBZfAjfWWyXujQpms8f_fXvO6XhIuo";
const BUCKET = "customize-designs";

/** Same limits as the bucket. */
export const DESIGN_MAX_BYTES = 15 * 1024 * 1024;
export const DESIGN_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"];
export const DESIGN_ACCEPT = ".png,.jpg,.jpeg,.webp,.svg,.pdf";

/** pending/<uuid>/<file>: what the checkout route accepts as a design reference. */
export const DESIGN_PATH_RE =
  /^pending\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9._-]{1,80}$/;

export type UploadError = "too_big" | "bad_type" | "failed";

const safeName = (name: string) => {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "design"}${ext ? `.${ext}` : ""}`;
};

export function checkDesignFile(file: File): UploadError | null {
  if (file.size > DESIGN_MAX_BYTES) return "too_big";
  if (!DESIGN_TYPES.includes(file.type)) return "bad_type";
  return null;
}

/** Uploads one design; resolves to its storage path. Reports progress 0–1. */
export function uploadDesign(file: File, onProgress?: (fraction: number) => void): Promise<string> {
  const problem = checkDesignFile(file);
  if (problem) return Promise.reject(new Error(problem));
  const path = `pending/${crypto.randomUUID()}/${safeName(file.name)}`;
  return new Promise((resolve, reject) => {
    // XHR rather than fetch: it reports upload progress.
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`);
    xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Authorization", `Bearer ${SUPABASE_ANON_KEY}`);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(path) : reject(new Error("failed")));
    xhr.onerror = () => reject(new Error("failed"));
    xhr.send(file);
  });
}
