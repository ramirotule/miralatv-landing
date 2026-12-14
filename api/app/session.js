import { readAppToken } from "../_lib/auth.js";
import { accessResponse, fingerprintOf } from "../_lib/app-login.js";
import { getUser, storageReady } from "../_lib/store.js";

// GET /api/app/session   Authorization: Bearer <token>
// La app lo llama al abrir: revisa de nuevo si sigue habilitado y con días disponibles.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Método no permitido." });
  if (!storageReady()) return res.status(503).json({ ok: false, error: "Servicio no disponible." });

  const data = readAppToken(req);
  if (!data || data.t !== "app") return res.status(401).json({ ok: false, reason: "invalid", error: "Sesión inválida. Volvé a ingresar." });

  try {
    const user = await getUser(String(data.e));
    // Si cambiaron la contraseña, el token anterior deja de valer.
    if (!user || fingerprintOf(user) !== data.v) {
      return res.status(401).json({ ok: false, reason: "invalid", error: "Sesión inválida. Volvé a ingresar." });
    }
    const result = accessResponse(user);
    return res.status(result.code).json(result.body);
  } catch {
    return res.status(500).json({ ok: false, error: "Error del servidor." });
  }
}
