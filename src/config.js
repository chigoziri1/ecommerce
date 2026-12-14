// Base URL for the Django API.
//
// Vite bakes VITE_* variables in at build time, so the production value must be
// set in the Vercel project settings before deploying:
//   VITE_API_URL=https://djangobackend-2-xo3l.onrender.com
//
// When the variable is missing we fall back to the local development server.
const FALLBACK_API_BASE = "http://127.0.0.1:9000";

export const API_BASE = (
  import.meta.env.VITE_API_URL || FALLBACK_API_BASE
).replace(/\/+$/, "");
