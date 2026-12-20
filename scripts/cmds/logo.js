const { execFile } = require("child_process");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "logo",
    aliases: ["style", "textpro", "ephoto", "banner"],
    version: "2.0",
    author: "Custom",
    countDown: 3,
    role: 0,
    shortDescription: "Générer un logo stylisé à partir d'un texte",
    category: "image",
    guide: "{pn} [style] [texte]\nStyles : neon, cyber, gold, fire, glitch, dark"
  },
  onStart: async function ({ args, message }) {
    const validStyles = ["neon", "cyber", "gold", "fire", "glitch", "dark"];

    if (args.length === 0) {
      return message.reply(
        `🎨 **Utilisation :** .style [style] [texte]\n` +
        `📌 **Styles :** ${validStyles.join(", ")}\n` +
        `💡 **Exemple :** .style cyber lynda kat`
      );
    }

    let styleKey = args[0].toLowerCase();
    let text = args.slice(1).join(" ");

    if (!validStyles.includes(styleKey)) {
      styleKey = "cyber";
      text = args.join(" ");
    }

    if (!text) return message.reply("⚠️ Écrivez un texte après le style. Exemple : `.style neon lynda kat`");

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);
    const tempPath = path.join(cacheDir, `logo_${Date.now()}.png`);

    const pyScript = `
import sys, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

style = sys.argv[1]
text = sys.argv[2].upper()
out_path = sys.argv[3]

W, H = 1024, 512
themes = {
    "neon":   {"bg1": (10, 5, 30),  "bg2": (30, 0, 60),  "main": (0, 255, 255),   "glow": (255, 0, 200)},
    "cyber":  {"bg1": (5, 15, 35),  "bg2": (0, 45, 80),  "main": (0, 230, 255),   "glow": (140, 0, 255)},
    "gold":   {"bg1": (15, 12, 8),  "bg2": (45, 32, 10), "main": (255, 215, 0),   "glow": (218, 130, 10)},
    "fire":   {"bg1": (25, 5, 0),   "bg2": (70, 15, 0),  "main": (255, 200, 0),   "glow": (255, 40, 0)},
    "glitch": {"bg1": (10, 10, 12), "bg2": (25, 25, 30), "main": (255, 255, 255), "glow": (0, 255, 230)},
    "dark":   {"bg1": (12, 12, 15), "bg2": (35, 35, 42), "main": (220, 225, 235), "glow": (100, 110, 130)}
}
t = themes.get(style, themes["cyber"])

img = Image.new("RGB", (W, H), t["bg1"])
draw = ImageDraw.Draw(img)

for y in range(H):
    r = int(t["bg1"][0] + (t["bg2"][0] - t["bg1"][0]) * (y / H))
    g = int(t["bg1"][1] + (t["bg2"][1] - t["bg1"][1]) * (y / H))
    b = int(t["bg1"][2] + (t["bg2"][2] - t["bg1"][2]) * (y / H))
    draw.line([(0, y), (W, y)], fill=(r, g, b))

for _ in range(45):
    x, y = random.randint(0, W), random.randint(0, H)
    rad = random.randint(1, 3)
    draw.ellipse((x-rad, y-rad, x+rad, y+rad), fill=t["glow"])

draw.rectangle([30, 30, W-30, H-30], outline=t["glow"], width=4)
draw.rectangle([42, 42, W-42, H-42], outline=t["main"], width=2)

font_paths = [
    "/system/fonts/Roboto-Bold.ttf",
    "/system/fonts/DroidSans-Bold.ttf",
    "/data/data/com.termux/files/usr/share/fonts/TTF/DejaVuSans-Bold.ttf"
]
font_path = next((p for p in font_paths if os.path.exists(p)), None)

font_size = 95
while font_size > 28:
    font = ImageFont.truetype(font_path, font_size) if font_path else ImageFont.load_default()
    bbox = draw.textbbox((0, 0), text, font=font)
    if (bbox[2] - bbox[0]) < W - 140:
        break
    font_size -= 5

bbox = draw.textbbox((0, 0), text, font=font)
tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
tx, ty = (W - tw) // 2, (H - th) // 2 - 10

glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gdraw = ImageDraw.Draw(glow_layer)
for off in range(10, 0, -2):
    gdraw.text((tx, ty), text, font=font, fill=(*t["glow"], 45))
glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(8))
img = Image.alpha_composite(img.convert("RGBA"), glow_layer)
draw = ImageDraw.Draw(img)

if style == "glitch":
    draw.text((tx - 6, ty), text, font=font, fill=(255, 0, 80, 220))
    draw.text((tx + 6, ty), text, font=font, fill=(0, 255, 240, 220))

draw.text((tx + 4, ty + 4), text, font=font, fill=(0, 0, 0, 200))
draw.text((tx, ty), text, font=font, fill=(*t["main"], 255))

img.convert("RGB").save(out_path, "PNG")
`;

    execFile("python3", ["-c", pyScript, styleKey, text, tempPath], async (err) => {
      if (err || !(await fs.pathExists(tempPath))) {
        return message.reply("❌ Erreur lors de la création du logo.");
      }
      try {
        await message.reply({
          body: `✅ Voici votre logo **${styleKey.toUpperCase()}** pour "${text}" :`,
          attachment: fs.createReadStream(tempPath)
        });
      } finally {
        await fs.remove(tempPath);
      }
    });
  }
};
