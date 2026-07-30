import http from "node:http";
const port = process.env.PORT || 4010;
http
  .createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end('{"ok":true}');
    }
    if (req.url === "/infer" && req.method === "POST") {
      let b = "";
      req.on("data", (c) => (b += c));
      req.on("end", () => {
        const x = JSON.parse(b || "{}");
        const occupied = Number(x.occupiedCount ?? 7);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            modelVersion: "cv-mock-1.0.0",
            occupiedCount: occupied,
            modelConfidence: 0.91,
            vehicleCounts: { CAR: occupied },
          }),
        );
      });
      return;
    }
    res.writeHead(404);
    res.end();
  })
  .listen(port, "0.0.0.0");
