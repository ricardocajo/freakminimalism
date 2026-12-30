/** Public origin of the storefront, without a trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.freak-minimalism.com").replace(/\/+$/, "");
