const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const watchDir = path.join(__dirname, "scripts", "cmds");
let timeout = null;

console.log("👁️ Surveillance automatique activée sur :", watchDir);

fs.watch(watchDir, { recursive: true }, (eventType, filename) => {
  if (!filename || !filename.endsWith(".js")) return;

  clearTimeout(timeout);
  timeout = setTimeout(() => {
    console.log(`🔄 Modification détectée (${filename}), envoi vers GitHub...`);
    const cmd = `git add scripts/cmds && git commit -m "Auto-sync: ${filename}" ; git pull --rebase origin main && git push origin main`;
    exec(cmd, { cwd: __dirname }, (err, stdout, stderr) => {
      if (err) {
        console.log("⚠️ Sync info :", stderr || err.message);
      } else {
        console.log("✅ Envoyé sur GitHub avec succès !");
      }
    });
  }, 5000);
});
