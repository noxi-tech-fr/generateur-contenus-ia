import tonParDefaut from '../config/ton.js';
import { json } from './_lib/http.js';

/** GET /api/config  →  indique à l'interface si un code d'accès est demandé. */
export function GET() {
  return json({ protege: Boolean(process.env.ACCESS_CODE), cle: Boolean(process.env.GEMINI_API_KEY), guide: tonParDefaut });
}
