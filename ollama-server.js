
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5500",
    "http://127.0.0.1:5500"
  ]
}));

app.use(express.json({ limit: "10mb" }));

const OLLAMA = "http://127.0.0.1:11434/api/chat";
const MODELO = "qwen2.5vl:3b";

app.post("/api/ia/analisar", async (req, res) => {
  try {
    const { prompt, imagem } = req.body;

    if (!prompt || !imagem) {
      return res.status(400).json({
        success: false,
        message: "Prompt e imagem são obrigatórios."
      });
    }

    if (typeof imagem !== "string" ||
        imagem.length > 12_000_000 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(imagem)) {
      return res.status(400).json({
        success: false,
        message: "Imagem Base64 inválida ou muito grande."
      });
    }

    const resposta = await fetch(OLLAMA, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODELO,
        stream: false,
        format: "json",
        messages: [
          {
            role: "user",
            content: prompt,
            images: [imagem]
          }
        ],
        options: {
          temperature: 0.2
        }
      }),
      signal: AbortSignal.timeout(310000)
    });

    if (!resposta.ok) {
      const erro = await resposta.text();
      throw new Error("Ollama: " + erro);
    }

    const dados = await resposta.json();

    res.json({
      success: true,
      resultado: dados.message.content
    });

  } catch (erro) {
    console.error("Erro Ollama:", erro);

    res.status(500).json({
      success: false,
      message: erro.name === "TimeoutError"
        ? "Tempo limite da análise excedido."
        : erro.message
    });
  }
});

app.listen(3001, "127.0.0.1", () => {
  console.log("ALPHA IA conectada na porta 3001");
});
