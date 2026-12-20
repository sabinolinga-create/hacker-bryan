const { execFile } = require("child_process");

module.exports = {
  config: {
    name: "lyrics",
    aliases: ["paroles", "lyric"],
    version: "2.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: "Afficher les paroles d'une chanson",
    category: "media",
    guide: "{pn} [titre - artiste]"
  },
  onStart: async function ({ args, message }) {
    const query = args.join(" ");
    if (!query) {
      return message.reply("🎤 Écrivez le nom de la chanson.\n💡 Exemple : `.lyrics Gims Chute`");
    }

    const pyScript = `
import sys, json, urllib.request, urllib.parse

q = urllib.parse.quote(sys.argv[1])
url = "https://lrclib.net" + "/api/search?q=" + q
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})

try:
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        if not data:
            print("NOT_FOUND")
            sys.exit(0)
        song = next((s for s in data if s.get("plainLyrics")), data[0])
        lyrics = song.get("plainLyrics", "").strip()
        if not lyrics:
            print("NOT_FOUND")
            sys.exit(0)
        title = song.get("trackName", "")
        artist = song.get("artistName", "")
        print(f"🎵 **{title}** — *{artist}*\\n\\n{lyrics}")
except Exception as e:
    print("ERROR")
`;

    execFile("python3", ["-c", pyScript, query], { timeout: 20000 }, (err, stdout) => {
      const output = (stdout || "").trim();
      if (err || !output || output === "ERROR") {
        return message.reply("❌ Erreur lors de la recherche des paroles. Réessayez dans un instant.");
      }
      if (output === "NOT_FOUND") {
        return message.reply(`❌ Aucune parole trouvée pour "${query}".`);
      }

      let finalMsg = output;
      if (finalMsg.length > 3500) {
        finalMsg = finalMsg.slice(0, 3500) + "\n\n... *(paroles coupées car trop longues pour Messenger)*";
      }

      return message.reply(finalMsg);
    });
  }
};
