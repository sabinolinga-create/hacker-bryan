module.exports = {
  config: {
    name: "cybermenu",
    aliases: ["menu", "vmenu"],
    version: "1.3",
    author: "HackerStyle",
    countDown: 5,
    role: 0,
    shortDescription: "Menu Cyber avec police stylisée",
    category: "systeme"
  },
  onStart: async function ({ message, prefix }) {
    message.reply(`╔══════════════════════════╗
  ☠︎︎ 𝐆𝐎𝐀𝐓-𝐂𝐘𝐁𝐄𝐑 𝐕𝟐 𝐓𝐄𝐑𝐌𝐈𝐍𝐀𝐋 ☠︎︎
╚══════════════════════════╝
  ⚡ ᴘʀᴇғɪxᴇ : [ ${prefix} ]
  🛡️ sᴛᴀᴛᴜᴛ  : ᴏɴʟɪɴᴇ • ʀᴏᴏᴛ ᴀᴄᴄᴇss

╭───〔 ⚙️ sʏsᴛᴇ̀ᴍᴇ & ᴏᴜᴛɪʟs 〕───╮
│ ➣ ${prefix}ping ➔ ʟᴀᴛᴇɴᴄᴇ & ʀᴀᴍ
│ ➣ ${prefix}style <ɴᴏᴍ> ➔ ᴘsᴇᴜᴅᴏs
│ ➣ ${prefix}uid / ${prefix}tid ➔ ɪᴅᴇɴᴛɪғɪᴀɴᴛs
│ ➣ ${prefix}gpt ➔ ɪɴᴛᴇʟʟɪɢᴇɴᴄᴇ ᴀʀᴛɪғ.
╰────────────────────────╯

╭───〔 📥 ᴍᴇ́ᴅɪᴀ & ᴀᴜᴛᴏ-ᴅʟ 〕───╮
│ ➣ ᴀᴜᴛᴏ-ᴅʟ ➔ ᴛɪᴋᴛᴏᴋ/ғʙ/ɪɢ/ʏᴛ
│ ➣ ${prefix}autodl on/off ➔ ᴀᴄᴛɪᴠᴇʀ
│ ➣ ${prefix}tiktok <ʟɪᴇɴ> ➔ ᴠɪᴅᴇ́ᴏ
│ ➣ ${prefix}ytb <ᴛɪᴛʀᴇ> ➔ ᴍᴜsɪǫᴜᴇ
╰────────────────────────╯

╭───〔 🛡️ sᴇ́ᴄᴜʀɪᴛᴇ́ ɢʀᴏᴜᴘᴇ 〕───╮
│ ➣ ${prefix}antilink on/off ➔ ᴘᴀʀᴇ-ғᴇᴜ
│ ➣ ${prefix}all ➔ ᴍᴇɴᴛɪᴏɴɴᴇʀ ᴛᴏᴜs
│ ➣ ${prefix}setname / ${prefix}setavt
│ ➣ ${prefix}kick ➔ ᴇxᴘᴜʟsᴇʀ ᴄɪʙʟᴇ
╰────────────────────────╯

╭───〔 🎮 ᴊᴇᴜx & ᴇ́ᴄᴏɴᴏᴍɪᴇ 〕───╮
│ ➣ ${prefix}quiz [ᴛʜᴇ̀ᴍᴇ] ➔ 𝟷𝟶𝟶ᴋ$/ʀᴇᴘ
│ ➣ ${prefix}topmoney ➔ ᴄʟᴀssᴇᴍᴇɴᴛ $
│ ➣ ${prefix}balance / ${prefix}daily
│ ➣ ${prefix}hack @ɴᴏᴍ ➔ sᴄᴀɴ ғɪᴄᴛɪғ
╰────────────────────────╯`);
  }
};
