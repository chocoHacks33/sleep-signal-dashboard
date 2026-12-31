import test from "node:test";
import assert from "node:assert/strict";

import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";

test("preview only serves dashboard assets", { timeout: 8000 }, async (t) => {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, [fileURLToPath(new URL("./server.mjs", import.meta.url))], {
    cwd: "..", env: { ...process.env, PORT: String(port) }
  });
  t.after(() => child.kill());
  await once(child.stdout, "data");
  for (const path of ["/", "/styles.css", "/app.mjs", "/server.mjs", "/app.test.mjs"]) {
    const response = await fetch("http://127.0.0.1:" + port + path);
    assert.equal(response.status, path.includes("test") || path.includes("server") ? 404 : 200);
    await response.text();
  }
});
