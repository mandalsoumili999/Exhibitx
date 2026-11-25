// Makes a safe hash of your admin password so the real password never has to be stored on the server.
//   PowerShell:  node scripts/hash-password.mjs "your-password"
// Copy the printed line into server/.env (or into the Render dashboard) and delete ADMIN_PASSWORD.
import { hashPassword } from '../src/middleware/auth.js'
const pw = process.argv[2]
if (!pw || pw.length < 10) { console.error('Usage: node scripts/hash-password.mjs "a password of 10+ characters"'); process.exit(1) }
console.log('ADMIN_PASSWORD_HASH=' + hashPassword(pw))
