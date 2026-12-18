import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const boot = fs.readFileSync("cab-detail-boot-20261210.js", "utf8");
const cabPages = fs
  .readdirSync("cabs", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => `cabs/${entry.name}/index.html`)
  .filter((page) => fs.existsSync(page))
  .filter((page) => fs.readFileSync(page, "utf8").includes("cab-detail-boot-20261210.js"));

test("cab boot leaves the approved page footer intact", () => {
  assert.doesNotMatch(boot, /siteFooter/);
  assert.doesNotMatch(boot, /footer\.(?:innerHTML|outerHTML|replaceChildren)/);
  assert.doesNotMatch(boot, /HIMALAYAN ODYSSEY EXPEDITION · NARKANDA/);
});

test("all boot-enabled cab pages retain crawlable, clickable contact links", () => {
  assert.equal(cabPages.length, 9);
  for (const page of cabPages) {
    const html = fs.readFileSync(page, "utf8");
    assert.match(html, /cab-detail-boot-20261210\.js\?v=footer-runtime-20261218-v1/);
    assert.match(html, /<footer[^>]+id="siteFooter"[^>]+hoe-footer-ui-v1/);
    assert.match(html, /href="tel:\+919816929669"/);
    assert.match(html, /href="https:\/\/wa\.me\/919816929669"/);
  }
});
