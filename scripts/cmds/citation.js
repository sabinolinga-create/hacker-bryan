const Quote = require("inspirational-quotes");
const translate = require("translate-google");

function toFondStyle(text) {
  const clean = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let result = "";
  for (const ch of clean) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      result += String.fromCodePoint(0x1D5D4 + (code - 65));
    } else if (code >= 97 && code <= 122) {
      result += String.fromCodePoint(0x1D5EE + (code - 97));
    } else if (code >= 48 && code <= 57) {
      result += String.fromCodePoint(0x1D7EC + (code - 48));
    } else {
      result += ch;
    }
  }
  return result;
}

module.exports = {
  config: {
    name: "citation",
    aliases: ["quote", "proverbe", "inspire"],
    version: "1.2",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: {
      en: "Afficher une citation inspirante en français",
      fr: "Afficher une citation inspirante en français"
    },
    longDescription: {
      en: "Génère une citation aléatoire traduite en français dans un cadre unique",
      fr: "Génère une citation aléatoire traduite en français dans un cadre unique"
    },
    category: "fun",
    guide: {
      en: "{pn}",
      fr: "{pn}"
    }
  },

  onStart: async function ({ api, event }) {
    const { threadID, messageID } = event;
    const rawQuote = typeof Quote.getRandomQuote === "function" ? Quote.getRandomQuote() : Quote.getQuote();
    const quoteText = typeof rawQuote === "string" ? rawQuote : rawQuote.text;
    const rawAuthor = typeof rawQuote === "object" && rawQuote.author ? rawQuote.author : "Inconnu";

    let translatedText = quoteText;
    try {
      translatedText = await translate(quoteText, { to: "fr" });
    } catch (e) {}

    const cleanAuthor = rawAuthor.split(",")[0].trim();

    const styledTitle = toFondStyle("CITATION DU JOUR");
    const styledQuote = toFondStyle(`« ${translatedText} »`);
    const styledAuthor = toFondStyle(cleanAuthor);

    const frame = [
      `┏━━✦❘༻ 🖋️ ༺❘✦━━┓`,
      `  ✨ ${styledTitle} ✨`,
      `┣━━━━━━━━━━━━━┫`,
      ``,
      `${styledQuote}`,
      ``,
      `┣━━━━━━━━━━━━━┫`,
      `  ✍️ ${styledAuthor}`,
      `┗━━✦❘༻ 🖤 ༺❘✦━━┛`
    ].join("\n");

    return api.sendMessage(frame, threadID, messageID);
  }
};
