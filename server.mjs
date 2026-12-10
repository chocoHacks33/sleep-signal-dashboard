import { createReadStream } from "node:fs";
import { extname, resolve } from "node:path";
import { createServer } from "node:http";

const port = Number(process.env.PORT) || 4173;
const root = process.cwd();
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8"
};

createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  const filePath = resolve(root, relativePath);

  if (!filePath.startsWith(root) || !Object.hasOwn(contentTypes, extname(filePath))) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const stream = createReadStream(filePath);
  stream.on("open", () => response.writeHead(200, { "Content-Type": contentTypes[extname(filePath)] }));
  stream.on("error", () => {
    if (!response.headersSent) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    }
    response.end("Not found");
  });
  stream.pipe(response);
}).listen(port, () => {
  console.log(`Sleep Signal is available at http://localhost:${port}`);
});

