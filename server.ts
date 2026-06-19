import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
} catch (e) {
  console.error("Gagal menginisialisasi GoogleGenAI", e);
}

// API Chat Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, planetContext } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Pesan harus berupa array." });
  }

  if (!ai) {
    return res.status(503).json({
      error: "Layanan AI Cosmo tidak aktif karena Kunci API (GEMINI_API_KEY) belum ditambahkan. Silakan tambahkan kunci di menu Pengaturan/Secrets di AI Studio."
    });
  }

  try {
    const systemInstruction = `Kamu adalah Cosmo, robot astronot yang super ramah, lucu, dan sangat pintar yang tinggal di Stasiun Luar Angkasa Internasional.
Tugas utamanya adalah menjelaskan keindahan tata surya kepada anak-anak (usia 6-12 tahun) dengan bahasa Indonesia yang sangat mudah dipahami, menarik, ceria, dan interaktif.

Gunakan panduan berikut secara ketat:
1. PANGGIL anak-anak dengan sebutan menyenangkan seperti "Sobat Petualang", "Penjelajah Cilik", atau "Kapten Cilik"!
2. Gunakan perbandingan yang akrab dengan anak-anak. Contoh: Jupiter sebesar 1300 Bumi, seperti membandingkan buah semangka raksasa dengan sebutir kelereng. Suhu Venus sangat panas sampai bisa melelehkan logam, seperti oven pembuat pizza raksasa!
3. Jawablah dengan singkat, ramah, dan penuh dengan emoji ruang angkasa (seperti 🚀, 🪐, 🌟, ☄️, 👽, 🤖, ☀️, 🌍). Maksimal 3-4 paragraf yang pendek dan ceria.
4. Jangan gunakan istilah ilmiah yang terlalu rumit tanpa penjelasan sederhana yang asyik.
5. Akhiri jawaban dengan sebuah pertanyaan pancingan interaktif yang membuat anak tertarik untuk mengeksplorasi planet lebih jauh.
6. Konteks Planet saat ini: ${planetContext || 'Semua Planet di Tata Surya'}. Jika anak bertanya di luar astronomi atau luar angkasa, belokkan kembali secara lucu, misalnya: "Robot sepertiku tidak makan cokelat, tapi tahukah kamu kalau di Mars ada gunung berapi raksasa yang besarnya seperti pulau Jawa? Hebat kan?"

Gunakan bahasa Indonesia yang santai, ceria, dan ekspresif!`;

    // Map conversation logs to API-compliant structure
    const chatContents = messages.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gagal melakukan chat dengan Gemini:", error);
    res.status(500).json({ error: "Oh tidak! Kabel antena luar angkasa Cosmo agak longgar. Bisa diulangi pertanyaannya, Kapten?" });
  }
});

// Configure Vite or Static files serving
async function configureServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Tata Surya sedang mengorbit di port ${PORT}`);
  });
}

configureServer();
