class AIRequestHandler {
  constructor(rawText, metadata = {}) {
    this.rawText       = rawText;
    this.metadata      = metadata;
    this.sanitizedText = this.#sanitize(rawText);
    this.timestamp     = new Date().toISOString();
  }

  #sanitize(text) {
    return text
      .replace(/[<>{}[\]\\]/g, '')
      .replace(/[^\w\sáéíóúüñÁÉÍÓÚÜÑ.,;:!?¿¡()\-"'@]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  buildPrompt() {
    const { nombre, apellidos } = this.metadata;
    return `Eres un evaluador experto en proyectos de programación.
Un estudiante llamado ${nombre} ${apellidos} envió la siguiente propuesta de proyecto:

"${this.sanitizedText}"

Proporciona una retroalimentación breve (3-4 oraciones) que incluya:
1. Un punto fuerte de la propuesta.
2. Un área de mejora o riesgo a considerar.
3. Una sugerencia concreta para hacerla más viable.

Responde en español, de forma amable y constructiva.`;
  }
}

/**
 * ============================================================
 * HANDLER PRINCIPAL
 * ============================================================
 */
export default async function handler(req, res) {

  // Solo POST
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Método no permitido.' });
  }

  // ── Leer API Key ──
  const API_KEY = process.env.GEMINI_API_KEY;
  if (!API_KEY) {
    return res.status(500).json({ message: 'API Key no configurada en el servidor.' });
  }

  // ── Extraer y validar campos ──
  const { nombre, apellidos, propuesta } = req.body;

  if (!nombre || !apellidos || !propuesta) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
  }

  if (propuesta.trim().split(/\s+/).filter(Boolean).length < 5) {
    return res.status(400).json({ message: 'La propuesta es demasiado corta. Descríbela con más detalle.' });
  }

  // ── Crear instancia de AIRequestHandler ──
  const aiHandler = new AIRequestHandler(propuesta, {
    nombre:    nombre.trim(),
    apellidos: apellidos.trim(),
    
  });

  // ── Llamar a Gemini API ──
  try {
    const geminiRes = await fetch(
  `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: aiHandler.buildPrompt() }
          ]
        }
      ]
    }),
  }
);

    if (!geminiRes.ok) {
      const errData = await geminiRes.json();
      console.error('Gemini API error:', errData);
      return res.status(502).json({
        message: 'Error al contactar Gemini API. Revisa tu API Key y cuota.',
      });
    }

    const geminiData = await geminiRes.json();
    const geminiText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text
      ?? 'Gemini no devolvió una respuesta.';

    return res.status(200).json({
      message:        'Datos procesados correctamente.',
      nombre:         `${nombre.trim()} ${apellidos.trim()}`,
      geminiResponse: geminiText,
      timestamp:      aiHandler.timestamp,
    });

  } catch (err) {
    console.error('Error interno:', err);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
}