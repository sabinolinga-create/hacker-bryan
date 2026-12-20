const http = require("http");
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hacker Bryan Bot is online!");
}).listen(port, () => console.log("Keep-alive server running on port " + port));
