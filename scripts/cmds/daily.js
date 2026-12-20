const { createCanvas, loadImage } = require("@napi-rs/canvas");
const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");

module.exports = {
  config: {
    name: "daily",
    version: "2.1-card",
    author: "ḾŐŃŚTÉŰŔ",
    countDown: 5,
    role: 0,
    shortDescription: { en: "Récompense quotidienne en carte visuelle" },
    longDescription: { en: "Donne les pièces du jour avec une carte 3x6 cm sur votre photo de profil" },
    category: "economy",
    guide: { en: "{pn}" },
    envConfig: {
      rewardFirstDay: { coin: 200, exp: 20 }
    }
  },

  onStart: async function ({ message, event, usersData, envCommands }) {
    const { senderID } = event;
    const dateTime = moment.tz("Africa/Douala").format("DD/MM/YYYY");
    const userData = await usersData.get(senderID);

    if (userData.data?.lastTimeGetReward === dateTime) {
      return message.reply("☠︎ 𝔗𝔲 𝔞𝔰 𝔡𝔢́𝔧𝔞̀ 𝔯𝔢́𝔠𝔲𝔭𝔢́𝔯𝔢́ 𝔱𝔬𝔫 𝔟𝔲𝔱𝔦𝔫 𝔞𝔲𝔧𝔬𝔲𝔯𝔡'𝔥𝔲𝔦. ℜ𝔢𝔳𝔦𝔢𝔫𝔰 𝔡𝔢𝔪𝔞𝔦𝔫.");
    }

    const baseCoin = envCommands.daily?.rewardFirstDay?.coin || 200;
    const baseExp = envCommands.daily?.rewardFirstDay?.exp || 20;
    const getCoin = baseCoin + Math.floor(Math.random() * 50);
    const getExp = baseExp + Math.floor(Math.random() * 10);

    const newMoney = (userData.money || 0) + getCoin;
    const newExp = (userData.exp || 0) + getExp;

    await usersData.set(senderID, {
      money: newMoney,
      exp: newExp,
      data: {
        ...userData.data,
        lastTimeGetReward: dateTime
      }
    });

    // Dimensions 3 cm x 6 cm (ratio 1:2 -> 360px x 720px)
    const width = 360;
    const height = 720;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");

    try {
      const avatarUrl = await usersData.getAvatarUrl(senderID);
      const avatar = await loadImage(avatarUrl);
      const scale = Math.max(width / avatar.width, height / avatar.height);
      const x = (width - avatar.width * scale) / 2;
      const y = (height - avatar.height * scale) / 2;
      ctx.drawImage(avatar, x, y, avatar.width * scale, avatar.height * scale);
    } catch (e) {
      ctx.fillStyle = "#1a1a1a";
      ctx.fillRect(0, 0, width, height);
    }

    // Dégradé très léger pour laisser la photo de profil bien visible
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.05)");
    grad.addColorStop(0.60, "rgba(0, 0, 0, 0.15)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.80)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "#cc0000";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.textAlign = "center";

    ctx.fillStyle = "#ff4444";
    ctx.font = "bold 21px sans-serif";
    ctx.fillText("⸸ 𝔅𝔘𝔗ℑ𝔑 𝔔𝔘𝔒𝔗ℑ𝔇ℑ𝔈𝔑 ⸸", width / 2, 55);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText((userData.name || "Membre").slice(0, 20), width / 2, 485);

    ctx.fillStyle = "#00ff88";
    ctx.font = "bold 31px sans-serif";
    ctx.fillText(`+ ${getCoin} $`, width / 2, 545);

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 21px sans-serif";
    ctx.fillText(`+ ${getExp} EXP`, width / 2, 590);

    ctx.fillStyle = "#f0f0f0";
    ctx.font = "18px sans-serif";
    ctx.fillText(`Total : ${newMoney.toLocaleString()} $`, width / 2, 635);

    ctx.fillStyle = "#cccccc";
    ctx.font = "15px sans-serif";
    ctx.fillText("☠︎ ḾŐŃŚTÉŰŔ ☠︎", width / 2, 685);

    const imgPath = path.join(__dirname, "cache", `daily_${senderID}.png`);
    await fs.ensureDir(path.dirname(imgPath));
    await fs.writeFile(imgPath, canvas.toBuffer("image/png"));

    return message.reply({
      body: `⛧ +${getCoin} $ et +${getExp} EXP ajoutés à ton coffre !`,
      attachment: fs.createReadStream(imgPath)
    }, () => fs.unlinkSync(imgPath));
  }
};
