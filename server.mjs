import { createServer } from "node:http";
import { readFile, mkdir, appendFile } from "node:fs/promises";

const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  svg: "image/svg+xml",
  webp: "image/webp",
  woff2: "font/woff2",
};
const directory = process.env.DATA_DIR || "data";
await mkdir(directory, { recursive: true, mode: 0o700 });

createServer(async (req, res) => {
  function send(status, body = "", type = "text/plain") {
    res.writeHead(status, {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
    });
    res.end(body);
  }
  try {
    const path = req.url.split("?")[0];
    if (path === "/api/trial" && req.method === "POST") {
      if (req.headers["content-type"]?.split(";")[0] !== "application/json")
        return send(415);
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 2048) return send(413);
      }
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return send(400);
      }
      const { name, phone, experience } = data || {};
      if (
        typeof name !== "string" ||
        name.length > 100 ||
        !/^\p{L}[\p{L}\p{M}’'.-]*(?: \p{L}[\p{L}\p{M}’'.-]*)+$/u.test(name) ||
        typeof phone !== "string" ||
        !/^\+?\d{7,15}$/.test(phone) ||
        !["si", "no"].includes(experience)
      )
        return send(400);
      await appendFile(
        directory + "/requests.jsonl",
        JSON.stringify({ name, phone, experience, created: new Date() }) + "\n",
        { mode: 0o600 },
      );
      return send(201, '{"saved":true}', "application/json");
    }
    const file = path === "/" ? "index.html" : path.slice(1);
    if (
      !["GET", "HEAD"].includes(req.method) ||
      !/^(index\.html|style\.css|app\.js|assets\/[\w-]+\.(svg|webp|woff2))$/.test(
        file,
      )
    )
      return send(404);
    send(200, await readFile(file), types[file.split(".").pop()]);
  } catch (error) {
    send(error.code === "ENOENT" ? 404 : 500);
  }
}).listen(process.env.PORT || 3000, () =>
  console.log("Vetta listening on port", process.env.PORT || 3000),
);
