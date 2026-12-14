// Uso: node scripts/setup-admin.mjs <usuario>
// Pide la contraseña sin mostrarla y genera las variables de entorno para el login de /admin.
import crypto from "node:crypto";
import readline from "node:readline";
import { base32Encode, hashPassword } from "../api/_lib/auth.js";

const user = process.argv[2];
if (!user) {
  console.error("Uso: node scripts/setup-admin.mjs <usuario>");
  process.exit(1);
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (text) => { if (text.includes(question)) process.stdout.write(text); };
    rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
  });
}

const password = await askHidden("Contraseña (mínimo 12 caracteres): ");
if (password.length < 12) {
  console.error("Muy corta: usá al menos 12 caracteres.");
  process.exit(1);
}
if (password !== (await askHidden("Repetila: "))) {
  console.error("No coinciden.");
  process.exit(1);
}

const totp = base32Encode(crypto.randomBytes(20));
const uri = `otpauth://totp/miralaTV:${encodeURIComponent(user)}?secret=${totp}&issuer=miralaTV`;

console.log(`
Cargá estas variables en Vercel (Settings → Environment Variables) y en .env.local para desarrollo.
El hash lleva "$": en .env.local ponelo entre comillas simples.

ADMIN_USER=${user}
ADMIN_PASSWORD_HASH='${hashPassword(password)}'
ADMIN_TOTP_SECRET=${totp}
SESSION_SECRET=${crypto.randomBytes(32).toString("hex")}

2FA: en Google Authenticator / Authy / 1Password elegí "Ingresar clave de configuración"
  Cuenta: miralaTV   Clave: ${totp}   Tipo: basado en tiempo
  (o abrí este enlace otpauth en un lector de QR: ${uri})
`);
