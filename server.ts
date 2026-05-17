import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Initialization
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Routes
  app.post("/api/transform", async (req, res) => {
    const { contexto, mejora, texto } = req.body;

    if (!texto) {
      return res.status(400).json({ error: "El texto es requerido" });
    }

    try {
      const prompt = `
Eres un asistente experto en productividad, redacción profesional y adaptación de texto para aplicaciones de oficina.

El usuario está usando una herramienta flotante de dictado por voz para escribir en aplicaciones como Excel, Word, facturas, correos, formularios, CRM o ERP.

Tu tarea es analizar el texto dictado y transformarlo en una versión más útil, clara y productiva.

Reglas:
- No inventes información.
- Conserva la intención original.
- Corrige errores de dictado.
- Mejora ortografía, gramática y puntuación.
- Adapta el texto al contexto indicado.
- Si el contexto es factura, hazlo claro, concreto y comercial.
- Si el contexto es Excel, ordénalo de forma estructurada (puedes usar listas o separadores).
- Si el contexto es Word, mejora redacción y coherencia.
- Si el contexto es correo, hazlo profesional y natural.

Contexto de uso: ${contexto || 'General'}
Tipo de mejora: ${mejora || 'Profesional'}

Texto original:
"${texto}"

Respuesta esperada en formato JSON:
{
  "texto_mejorado": "El texto transformado aquí",
  "explicacion": "Breve explicación de los cambios realizados"
}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const result = JSON.parse(response.text || "{}");
      res.json(result);
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Error al procesar el texto con IA" });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
