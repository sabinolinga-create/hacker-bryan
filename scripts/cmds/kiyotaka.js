const axios = require("axios");

module.exports = {
  config: {
    name: "kiyotaka",
    aliases: ["ia", "ai", "gpt"],
    version: "2.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: "Discuter avec l'IA Kiyotaka (Groq)",
    category: "ia",
    guide: "{pn} [votre question]"
  },
  onStart: async function ({ args, message }) {
    const prompt = args.join(" ");
    if (!prompt) {
      return message.reply("Posez une question.");
    }

    const apiKey = process.env.GROQ_API_KEY || "";

    try {
      const res = await axios.post(
        "https://groq.com",
        {
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content: "Tu es Kiyotaka, un assistant IA intelligent, direct et utile sur Messenger. Réponds en français de manière claire et concise."
            },
            {
              role: "user",
              content: prompt
            }
          ]
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          timeout: 25000
        }
      );

      const reply = res.data?.choices?.[0]?.message?.content;
      if (!reply) {
        return message.reply("❌ Aucune réponse reçue de Groq.");
      }

      return message.reply(reply.trim());
    } catch (err) {
      const detail = err.response?.data?.error?.message || err.message;
      return message.reply(`❌ Erreur API Groq : ${detail}`);
    }
  }
};
