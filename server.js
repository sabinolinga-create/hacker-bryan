const http = require("http");
const fs = require("fs");
const path = require("path");

if (process.env.FB_COOKIES) {
  fs.writeFileSync(path.join(__dirname, "account.dev.txt"), process.env.FB_COOKIES);
  fs.writeFileSync(path.join(__dirname, "account.txt"), process.env.FB_COOKIES);
}

const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hacker Bryan Bot is online!");
}).listen(port, () => console.log("Keep-alive server running on port " + port));
