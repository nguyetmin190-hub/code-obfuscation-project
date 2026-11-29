const { JSDOM } = require("jsdom");
const fs = require("fs"),
  assert = require("assert");
const root = require("path").resolve(__dirname, "..");
const f = JSON.parse(fs.readFileSync(root + "/evidence/ui-fixtures.json"));
const dom = new JSDOM(
  fs.readFileSync(root + "/evidence/ui-test-page.html", "utf8"),
  { runScripts: "outside-only", url: "https://lab.test/" },
);
const w = dom.window;
w.scrollTo = () => {};
w.fetch = async (url, opt = {}) => {
  let body;
  if (url === "/api/analyze") {
    const id = typeof opt.body === "string" ? JSON.parse(opt.body).sample_id : opt.body.get("file").name;
    body = f.analyses[id];
  }
  else if (url.startsWith("/api/cfg?")) {
    const u = new URL(url, "https://lab.test");
    body =
      f.cfgs[
        u.searchParams.get("sample_id") + ":" + u.searchParams.get("function")
      ];
  } else body = f[url];
  return { ok: !!body, json: async () => body || { error: "missing fixture" } };
};
const flush = async () => {
  for (let i = 0; i < 12; i++)
    await new Promise((resolve) => setImmediate(resolve));
};
(async () => {
  w.eval(fs.readFileSync(root + "/ui/static/app.js", "utf8"));
  await flush();
  const d = w.document;
  assert.equal(d.querySelectorAll("#sample option").length, 20);
  d.querySelector("#analyze-button").click();
  await flush();
  assert.equal(d.querySelector("#result-label").textContent, "Clean");
  assert.equal(d.querySelectorAll("#histogram rect").length, 256);
  assert(d.querySelectorAll("#cfg .cfg-node").length > 0);
  d.querySelector("#sample").value = "family04-flat";
  d.querySelector("#analyze-button").click();
  await flush();
  assert.equal(d.querySelector("#result-label").textContent, "Flat");
  d.querySelector("#toggle-details").click();
  assert.equal(d.querySelector("#details").hidden, false);
  d.querySelector('[data-view="compare"]').click();
  d.querySelector("#compare-button").click();
  await flush();
  assert(d.querySelector("#comparison").textContent.includes("Strings"));
  assert.equal(d.querySelectorAll(".tab-btn").length, 2);
  assert.equal(d.querySelector('[data-view="evaluation"]'), null);
  for (const [side, id] of [["a", "family04-clean"], ["b", "family04-flat"]]) {
    d.querySelector(`[data-side="${side}"][data-mode="upload"]`).click();
    const input = d.querySelector(`#compare-file-${side}`);
    Object.defineProperty(input, "files", { configurable: true, value: [new w.File(["test bytes"], id)] });
    input.dispatchEvent(new w.Event("change"));
    assert(d.querySelector(`#compare-file-btn-${side}`).textContent.includes("Thay tệp"));
  }
  d.querySelector("#compare-button").click();
  await flush();
  assert(d.querySelector("#comparison").textContent.includes("Flat"));
  // Khi thay tệp, kết quả của bên đó phải được tính lại qua yêu cầu tải tệp multipart.
  const inputB = d.querySelector("#compare-file-b");
  Object.defineProperty(inputB, "files", { configurable: true, value: [new w.File(["replacement"], "family04-strings")] });
  inputB.dispatchEvent(new w.Event("change"));
  d.querySelector("#compare-button").click();
  await flush();
  assert(d.querySelector("#comparison").textContent.includes("Strings"));
  Object.defineProperty(inputB, "files", { configurable: true, value: [] });
  d.querySelector("#compare-button").click();
  await flush();
  assert(d.querySelector("#compare-status-b").textContent.includes("chưa chọn"));
  console.log("PASS: analyze, histogram, CFG, details, sample comparison, two uploads, replacement, missing-file validation, two tabs");
  dom.window.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
