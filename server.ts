import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import cors from "cors";

// AI prediction logic using Gemini
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  app.post("/api/predict", async (req, res) => {
    try {
      const { fromCurrency, toCurrency, history } = req.body;
      if (!ai) {
        return res.status(503).json({ error: "Gemini API key is missing. Cannot provide AI prediction." });
      }

      const prompt = `Act as an expert financial analyst. Based on this very recent historical trend (mocked if needed) for ${fromCurrency} to ${toCurrency}: ${JSON.stringify(history)}, predict if the rate is likely to go "UP", "DOWN", or "STABLE" in the short term. Provide a short 2-sentence explanation of why. Also estimate the next likely rate. Format your response exactly as JSON: { "trend": "UP|DOWN|STABLE", "nextRate": number, "explanation": "your explanation" }`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      if (response.text) {
        res.json(JSON.parse(response.text));
      } else {
        throw new Error("Empty response from AI");
      }
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: "Failed to generate prediction" });
    }
  });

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
