const { execFile } = require("child_process");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "logo",
    aliases: ["style", "textpro", "ephoto", "banner"],
    version: "3.0",
    author: "Custom",
    countDown: 3,
    role: 0,
    shortDescription: "Générer des millions de styles de logos",
    category: "image",
    guide: "{pn} [style ou couleur] [texte]\nExemples : .style cyber Bryan | .style dragon 237 | .style #ff0055 Lynda"
  },
  onStart: async function ({ args, message }) {
    if (args.length < 2) {
      return message.reply(
        `🎨 **Utilisation :** .style [style] [texte]\n` +
        `📌 **Styles populaires :** neon, cyber, gold, fire, glitch, dark, blood, matrix, galaxy, emerald, royal, toxic, ice, sunset\n` +
        `♾️ **Mode illimité :** Écris n'importe quel mot ou code couleur (#ff0055) comme style !\n` +
        `💡 **Exemple :** .style dragon bryan 237`
      );
    }

    const styleKey = args[0].toLowerCase();
    const text = args.slice(1).join(" ");

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);
    const tempPath = path.join(cacheDir, `logo_${Date.now()}.png`);

    const pyScript = `
import sys, random, os, hashlib, colorsys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

style = sys.argv[1]
text = sys.argv[2].upper()
out_path = sys.argv[3]

W, H = 1024, 512
presets = {
    "neon":    {"bg1": (10, 5, 30),  "bg2": (30, 0, 60),  "main": (0, 255, 255),   "glow": (255, 0, 200)},
    "cyber":   {"bg1": (5, 15, 35),  "bg2": (0, 45, 80),  "main": (0, 230, 255),   "glow": (140, 0, 255)},
    "gold":    {"bg1": (15, 12, 8),  "bg2": (45, 32, 10), "main": (255, 215, 0),   "glow": (218, 130, 10)},
    "fire":    {"bg1": (25, 5, 0),   "bg2": (70, 15, 0),  "main": (255, 200, 0),   "glow": (255, 40, 0)},
    "glitch":  {"bg1": (10, 10, 12), "bg2": (25, 25, 30), "main": (255, 255, 255), "glow": (0, 255, 230)},
    "dark":    {"bg1": (12, 12, 15), "bg2": (35, 35, 42), "main": (220, 225, 235), "glow": (100, 110, 130)},
    "blood":   {"bg1": (20, 0, 0),   "bg2": (60, 0, 5),   "main": (255, 40, 40),   "glow": (180, 0, 0)},
    "matrix":  {"bg1": (0, 15, 5),   "bg2": (0, 45, 15),  "main": (0, 255, 70),    "glow": (0, 180, 40)},
    "galaxy":  {"bg1": (12, 5, 35),  "bg2": (45, 10, 85), "main": (220, 180, 255), "glow": (130, 50, 255)},
    "emerald": {"bg1": (5, 25, 18),  "bg2": (10, 65, 45), "main": (80, 255, 180),  "glow": (0, 200, 120)},
    "royal":   {"bg1": (10, 15, 45), "bg2": (25, 40, 110),"main": (255, 215, 80),  "glow": (60, 120, 255)},
    "toxic":   {"bg1": (15, 20, 5),  "bg2": (35, 50, 10), "main": (180, 255, 0),   "glow": (120, 220, 0)},
    "ice":     {"bg1": (5, 20, 35),  "bg2": (15, 55, 85), "main": (200, 245, 255), "glow": (0, 190, 255)},
    "sunset":  {"bg1": (35, 10, 25), "bg2": (90, 25, 35), "main": (255, 180, 60),  "glow": (255, 60, 110)}
}

def hsv_to_rgb(h, s, v):
    r, g, b = colorsys.hsv_to_rgb(h, s, v)
    return (int(r * 255), int(g * 255), int(b * 255))

if style in presets:
    t = presets[style]
elif style.startswith("#") and len(style) == 7:
    c = tuple(int(style[i:i+2], 16) for i in (1, 3, 5))
    t = {
        "bg1": (c[0]//8, c[1]//8, c[2]//8),
        "bg2": (c[0]//3, c[1]//3, c[2]//3),
        "main": (255, 255, 255),
        "glow": c
    }
else:
    seed = int(hashlib.sha256(style.encode()).hexdigest(), 16)
    h1 = (seed % 360) / 360.0
    h2 = ((seed // 360) % 360) / 360.0
    t = {
        "bg1": hsv_to_rgb(h1, 0.85, 0.12),
        "bg2": hsv_to_rgb(h2, 0.80, 0.28),
        "main": hsv_to_rgb(h1, 0.25, 1.0),
        "glow": hsv_to_rgb(h2, 0.95, 1.0)
    }

img = Image.new("RGB", (W, H), t["bg1"])
draw = ImageDraw.Draw(img)

for y in range(H):
    r = int(t["bg1"][0] + (t["bg2"][0] - t["bg1"][0]) * (y / H))
    g = int(t["bg1"][1] + (t["bg2"][1] - t["bg1"][1]) * (y / H))
    b = int(t["bg1"][2] + (t["bg2"][2] - t["bg1"][2]) * (y / H))
    draw.line([(0, y), (W, y)], fill=(r, g, b))

random.seed(style)
for _ in range(60):
    x, y = random.randint(0, W), random.randint(0, H)
    rad = random.randint(1, 4)
    draw.ellipse((x-rad, y-rad, x+rad, y+rad), fill=t["glow"])

draw.rectangle([28, 28, W-28, H-28], outline=t["glow"], width=4)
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
for off in range(12, 0, -2):
    gdraw.text((tx, ty), text, font=font, fill=(*t["glow"], 45))
glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(9))
img = Image.alpha_composite(img.convert("RGBA"), glow_layer)
draw = ImageDraw.Draw(img)

if style == "glitch":
    draw.text((tx - 6, ty), text, font=font, fill=(255, 0, 80, 220))
    draw.text((tx + 6, ty), text, font=font, fill=(0, 255, 240, 220))

draw.text((tx + 4, ty + 4), text, font=font, fill=(0, 0, 0, 210))
draw.text((tx, ty), text, font=font, fill=(*t["main"], 255))

img.convert("RGB").save(out_path, "PNG")
`;

    execFile("python3", ["-c", pyScript, styleKey, text, tempPath], async (err) => {
      if (err || !(await fs.pathExists(tempPath))) {
        return message.reply("❌ Erreur lors de la création du logo. Vérifiez que python-pillow est installé.");
      }
      try {
        await message.reply({
          body: `✅ Logo **${styleKey.toUpperCase()}** généré pour "${text}" :`,
          attachment: fs.createReadStream(tempPath)
        });
      } finally {
        await fs.remove(tempPath);
      }
    });
  }
};
