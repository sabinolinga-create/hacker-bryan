const axios = require('axios');
const fs = require('fs');
const path = require('path');

// URL DE TON BOT RENDER (remplace par l'URL réelle de ton web service Render)
const RENDER_URL = "https://ton-bot-sur-render.onrender.com"; 
const PING_INTERVAL = 300000; // 5 minutes en millisecondes (Render coupe après ~15 min d'inactivité)

const logFile = path.join(__dirname, 'keep_alive.log');

function log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(logMessage.trim());
    fs.appendFileSync(logFile, logMessage);
}

async function pingRender() {
    try {
        log(`🔄 Ping de ${RENDER_URL}...`);
        const response = await axios.get(RENDER_URL, { timeout: 10000 });
        log(`✅ Réponse: ${response.status} - ${response.statusText} - Bot réveillé.`);
    } catch (error) {
        log(`❌ Erreur de ping: ${error.message}`);
        if (error.response) {
            log(`Status: ${error.response.status}`);
        }
    }
}

log("🚀 Démarrage du Keep-Alive pour Render...");
pingRender(); // Premier ping immédiat

setInterval(pingRender, PING_INTERVAL);
