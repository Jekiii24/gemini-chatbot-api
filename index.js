import "dotenv/config";
import express from "express";
import cors from "cors";
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation))
      throw new Error("Conversation must be an array of messages.");

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.9,
        systemInstructions: `Anda adalah asisten AI yang membantu pengguna untuk konsultasi tentang kesehatan mental, memberikan saran, dan mendukung kesejahteraan emosional mereka. Anda harus memberikan jawaban yang empatik, informatif, dan bermanfaat. Jika pertanyaan di luar kapasitas Anda, sarankan pengguna untuk mencari bantuan profesional, gunakanlah bahasa indonesia, dan jangan memberikan saran medis yang spesifik. Jawaban Anda harus jelas, ringkas, dan mudah dipahami. Gunakan bahasa yang sopan dan ramah.`,
      },
    });
    res.status(200).json({ result: response.text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
