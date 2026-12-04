/** Allowed pattern for uploaded or external organization logo URLs on profile records. */
export const LOGO_URL_PATTERN =
  /^(\/uploads\/images\/[A-Za-z0-9._-]+|https?:\/\/\S+)$/;

export const LOGO_URL_MESSAGE =
  'logo_url must be an uploaded image path (/uploads/images/...) or an http(s) URL.';
