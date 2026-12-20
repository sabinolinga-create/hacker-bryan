const { search } = require("pinterest-media-downloader");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports = {
  config: {
    name: "pinterest",
    aliases: ["pin", "pint"],
    version: "3.0.0",
    author: "MONSTEUR",
    countDown: 10,
    role: 0,
    shortDescription: { en: "Recherche Pinterest" },
    longDescription: { en: "Recherche 6 images Pinterest" },
    category: "media",
    guide: { en: "{pn} <mot-clé>" }
  },

  onStart: async function ({ message, args }) {
    const keyword = args.join(" ").trim();

    if (!keyword) {
      return message.reply(
        "💀 𝕸𝕺𝕹𝕾𝕿𝕰𝖀𝕽 𝕻𝕴𝕹𝕿𝕰𝕽𝕰𝕾𝕿\n\n" +
        "❌ Précise ce que tu recherches.\n\n" +
        "Exemple : !pinterest anime"
      );
    }

    const cacheDir = path.join(__dirname, "cache");
    const files = [];

    try {
      if (!fs.existsSync(cacheDir)) {
        fs.mkdirSync(cacheDir, { recursive: true });
      }

      await message.reply(
        "🔎 𝕸𝕺𝕹𝕾𝕿𝕽𝕰 𝕾𝕰𝕬𝕽𝕮𝕳\n\n" +
        "📌 Recherche : " + keyword
      );

      const result = await search(keyword, {
        limit: 6,
        type: "images"
      });

      const pins = result?.pins || [];

      if (!pins.length) {
        return message.reply("💀 Aucun résultat Pinterest trouvé.");
      }

      const attachments = [];
      const links = [];

      for (let i = 0; i < Math.min(pins.length, 6); i++) {
        const pin = pins[i];

        const imageUrl =
          pin.images?.large ||
          pin.images?.original ||
          pin.images?.medium;

        if (!imageUrl) continue;

        try {
          const response = await axios.get(imageUrl, {
            responseType: "arraybuffer",
            timeout: 20000,
            maxContentLength: 15 * 1024 * 1024
          });

          const type = response.headers["content-type"] || "";

          if (!type.startsWith("image/")) continue;

          const extension = type.includes("png")
            ? "png"
            : type.includes("webp")
              ? "webp"
              : "jpg";

          const imgPath = path.join(
            cacheDir,
            "pin_" + Date.now() + "_" + i + "." + extension
          );

          fs.writeFileSync(imgPath, response.data);

          files.push(imgPath);
          attachments.push(imgPath);

          if (pin.link) {
            links.push(pin.link);
          }

        } catch (err) {
          console.log("Pinterest image error:", err.message);
        }
      }

      if (!attachments.length) {
        return message.reply("❌ Aucune image n'a pu être téléchargée.");
      }

      const body =
        "💀 𝕸𝕺𝕹𝕾𝕿𝕽𝕰 𝕻𝕴𝕹𝕿𝕰𝕽𝕰𝕾𝕿\n\n" +
        "📌 Recherche : " + keyword + "\n" +
        "🔥 Résultats : " + attachments.length + "\n\n" +
        "😈 𝕲𝕬𝕷𝕰𝕽𝕴𝕰 𝕻𝕴𝕹𝕿𝕰𝕽𝕰𝕾𝕿\n\n" +
        links.map((link, i) =>
          "🔗 Photo " + (i + 1) + " : " + link
        ).join("\n\n");

      await message.reply({
        body,
        attachment: attachments.map(file =>
          fs.createReadStream(file)
        )
      });

    } catch (error) {
      console.error("PINTEREST ERROR:", error);

      return message.reply(
        "💀 ERREUR PINTEREST : " + error.message
      );

    } finally {
      setTimeout(() => {
        for (const file of files) {
          try {
            if (fs.existsSync(file)) {
              fs.unlinkSync(file);
            }
          } catch (e) {}
        }
      }, 30000);
    }
  }
};
