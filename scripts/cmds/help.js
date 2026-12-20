const { getPrefix } = global.utils;
const { commands, aliases } = global.GoatBot;

const demonImageURL = "https://files.catbox.moe/3u0hsg.jpg";

function toShadowFont(text) {
  const normal = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const shadow = "𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗";
  return text.split("").map(c => {
    const i = normal.indexOf(c);
    return i !== -1 ? [...shadow][i] : c;
  }).join("");
}

module.exports = {
  config: {
    name: "help",
    version: "2.1-terrifier",
    author: "ḾŐŃŚTÉŰŔ",
    countDown: 5,
    role: 0,
    shortDescription: { en: "Grimoire des commandes de l'ombre" },
    longDescription: { en: "Affiche la liste maléfique des commandes" },
    category: "info",
    guide: { en: "{pn} [page | nom de commande]" },
    priority: 1
  },

  onStart: async function ({ message, args, event, role }) {
    const prefix = getPrefix(event.threadID);
    let attachment = null;
    try {
      attachment = await global.utils.getStreamFromURL(demonImageURL);
    } catch (e) {}

    if (args[0] && isNaN(args[0])) {
      const cmdName = args[0].toLowerCase();
      const command = commands.get(cmdName) || commands.get(aliases.get(cmdName));
      if (!command) {
        return message.reply(`☠︎ 𝔏𝔢 𝔰𝔬𝔯𝔱 « ${cmdName} » 𝔫'𝔢𝔵𝔦𝔰𝔱𝔢 𝔭𝔞𝔰 𝔡𝔞𝔫𝔰 𝔩𝔢 𝔤𝔯𝔦𝔪𝔬𝔦𝔯𝔢.`);
      }
      const cfg = command.config;
      const desc = typeof cfg.longDescription === "object"
        ? (cfg.longDescription.fr || cfg.longDescription.en || "Aucune")
        : (cfg.longDescription || "Aucune");
      const guide = typeof cfg.guide === "object"
        ? (cfg.guide.fr || cfg.guide.en || "{pn}")
        : (cfg.guide || "{pn}");

      const infoMsg = [
        "╔══❖•° ⸸ 𝔖𝔒ℜ𝔗 𝔇𝔈 𝔏'𝔒𝔐𝔅ℜ𝔈 ⸸ °•❖══╗",
        `⛧ 𝔑𝔬𝔪 : ${toShadowFont(cfg.name)}`,
        `⛧ ℭ𝔞𝔱𝔢𝔤𝔬𝔯𝔦𝔢 : ${toShadowFont(cfg.category || "ombre")}`,
        `⛧ 𝔇𝔢𝔰𝔠𝔯𝔦𝔭𝔱𝔦𝔬𝔫 : ${desc}`,
        `⛧ ℑ𝔫𝔳𝔬𝔠𝔞𝔱𝔦𝔬𝔫 : ${guide.replace(/\{pn\}/g, prefix + cfg.name)}`,
        "╚══❖•° ☠︎ ḾŐŃŚTÉŰŔ ☠︎ °•❖══╝"
      ].join("\n");

      return message.reply({ body: infoMsg, attachment });
    }

    const arrayInfo = [];
    for (const [name, value] of commands) {
      if (value.config.role > 1 && role < value.config.role) continue;
      arrayInfo.push({ name, priority: value.config.priority || 0 });
    }
    arrayInfo.sort((a, b) => a.name.localeCompare(b.name));

    const page = parseInt(args[0]) || 1;
    const numberOfOnePage = 25;
    const { allPage, totalPage } = global.utils.splitPage(arrayInfo, numberOfOnePage);

    if (page < 1 || page > totalPage) {
      return message.reply(`☠︎ 𝔏𝔞 𝔭𝔞𝔤𝔢 ${page} 𝔢𝔰𝔱 𝔦𝔫𝔱𝔯𝔬𝔲𝔳𝔞𝔟𝔩𝔢 𝔡𝔞𝔫𝔰 𝔩𝔢𝔰 𝔱𝔢𝔫𝔢𝔟𝔯𝔢𝔰.`);
    }

    const startNumber = (page - 1) * numberOfOnePage + 1;
    const listText = allPage[page - 1]
      .map((item, idx) => `┃ ⛧ ${startNumber + idx}. ${toShadowFont(item.name)}`)
      .join("\n");

    const body = [
      "╔═══❖•ೋ° ⸸ 𝔊ℜℑ𝔐𝔒ℑℜ𝔈 𝔇𝔈 𝔏'𝔒𝔐𝔅ℜ𝔈 ⸸ °ೋ•❖═══╗",
      listText,
      "╠══════════════════════════════════╣",
      `┃ ☠︎ 𝔓𝔞𝔤𝔢 : ${page}/${totalPage} | 𝔗𝔬𝔱𝔞𝔩 : ${arrayInfo.length} 𝔰𝔬𝔯𝔱𝔰`,
      `┃ ⸸ 𝔓𝔯𝔢𝔣𝔦𝔵𝔢 : [ ${prefix} ]  (𝔢𝔵: ${prefix}help 2)`,
      "╚═══❖•ೋ° ☠︎ ḾŐŃŚTÉŰŔ 𝔖𝔜𝔖𝔗𝔈𝔐 ☠︎ °ೋ•❖═══╝"
    ].join("\n");

    return message.reply({ body, attachment });
  }
};
