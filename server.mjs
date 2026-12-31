import { createReadStream } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";

const port = Number(process.env.PORT) || 4173;
const root = fileURLToPath(new URL(".", import.meta.url));
const publicFiles = new Set(["index.html", "styles.css", "app.mjs"]);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8"
};

createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  if (!publicFiles.has(relativePath)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const filePath = join(root, relativePath);
  const stream = createReadStream(filePath);
  stream.on("open", () => response.writeHead(200, { "Content-Type": contentTypes[extname(filePath)] }));
  stream.on("error", () => {
    if (!response.headersSent) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    }
    response.end("Not found");
  });
  stream.pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`Sleep Signal is available at http://127.0.0.1:${port}`);
});

