import test from "node:test";
import assert from "node:assert/strict";
import { escapeText } from "./app.mjs";

test("escapes markup and attribute delimiters without changing clock text", () => {
  assert.equal(escapeText('A & <B> "C"'), "A &amp; &lt;B&gt; &quot;C&quot;");
  assert.equal(escapeText("23:45"), "23:45");
  assert.equal(escapeText(4), "4");
});
