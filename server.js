const http = require("http");
const fs = require("fs");
const path = require("path");

const cookies = process.env.FB_COOKIES || "[]";
for (const file of ["account.dev.txt", "account.txt"]) {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath) || process.env.FB_COOKIES) {
    fs.writeFileSync(filePath, cookies);
  }
}

const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hacker Bryan Bot is online!");
}).listen(port, () => console.log("Keep-alive server running on port " + port));
