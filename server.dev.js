
import express    from 'express';
import path       from 'path';
import { fileURLToPath } from 'url';
import submitHandler from './api/submit.js';

// Cargar .env 
import { readFileSync } from 'fs';
try {
  const env = readFileSync('.env', 'utf8');
  env.split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && val.length) process.env[key.trim()] = val.join('=').trim();
  });
  console.log('✅ Variables de entorno cargadas desde .env');
} catch {
  console.warn('⚠️  No se encontró .env — asegúrate de tener GEMINI_API_KEY en el entorno.');
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app       = express();
const PORT      = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

app.post('/api/submit', (req, res) => submitHandler(req, res));

app.listen(PORT, () => {
  console.log(`🚀 Servidor en http://localhost:${PORT}`);
});