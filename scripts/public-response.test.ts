import { describe, expect, test } from "bun:test";
import { inlineScripts, pageWithScriptPolicy, scriptPolicy } from "../src/lib/public-response";

const hash = "'sha256-example'";
const policy = `<meta http-equiv="Content-Security-Policy" content="${scriptPolicy([hash], true)}">`;

describe("static page script policy", () => {
  test("inserts the policy immediately after the charset and before scripts", () => {
    const head = '<html><head><meta charset="utf-8">';
    const rest = "<script>window.ready = true;</script></head><body></body></html>";
    expect(pageWithScriptPolicy(head + rest, [hash], true)).toBe(head + policy + rest);
  });

  test("replaces an existing generated policy without duplicating it", () => {
    const head = '<html><head><meta charset="utf-8">';
    const previous = '<meta http-equiv="Content-Security-Policy" content="script-src \'self\'">';
    const rest = "</head><body></body></html>";
    const secured = pageWithScriptPolicy(head + previous + rest, [hash], true);
    expect(secured).toBe(head + policy + rest);
    expect(pageWithScriptPolicy(secured, [hash], true)).toBe(secured);
  });

  test("excludes external scripts and JSON-LD from the inline script list", () => {
    const html = `<script src="/main.js">window.ignored = true;</script>
<script type="application/ld+json">{"@type":"WebPage"}</script>
<script type="application/json">{"value":1}</script>
<script type="module">window.ready = true;</script>`;
    expect(inlineScripts(html)).toEqual(["window.ready = true;"]);
  });

  test("preserves inline script whitespace and normalizes browser line endings", () => {
    const html = "<script>\r\n  window.ready = true;\r\n  </script>";
    expect(inlineScripts(html)).toEqual(["\n  window.ready = true;\n  "]);
  });
});
