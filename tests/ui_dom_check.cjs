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
w.structuredClone = structuredClone;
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
  w.eval(fs.readFileSync(root + "/ui/static/vendor/dagre/dagre.min.js", "utf8") + "\nwindow.dagre = dagre;");
  w.eval(fs.readFileSync(root + "/ui/static/cfg-routing.js", "utf8"));
  w.eval(fs.readFileSync(root + "/ui/static/app.js", "utf8") + "\nwindow.__testCFG = renderCFG;");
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
  for (const key of ["histogram", "entropy", "cfg"]) {
    const btn = d.querySelector(`[data-expand="${key}"]`);
    const id = key === "entropy" ? "entropy-chart" : key;
    const original = d.getElementById(id);
    btn.click();
    assert.equal(d.querySelector("#expand-overlay").hidden, false);
    assert(d.querySelector("#expand-body").contains(original));
    assert.equal(d.querySelectorAll(`#${id}`).length, 1);
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    assert.equal(d.querySelector("#expand-overlay").hidden, true);
    assert.equal(d.activeElement, btn);
    assert.equal(d.getElementById(id), original);
  }
  for (const variant of ["clean", "flat"]) {
    const graph = f.cfgs[`family04-${variant}:sort_sides`];
    w.__testCFG(graph);
    assert.equal(d.querySelectorAll("#cfg .cfg-node").length, graph.blocks.length);
    const edges = [...d.querySelectorAll("#cfg .cfg-edge")];
    assert.equal(edges.length, graph.edges.length);
    for (const e of graph.edges) assert(edges.some(p => p.dataset.from === e.from && p.dataset.to === e.to));
    const rects = [...d.querySelectorAll("#cfg .cfg-node rect")].map(n => Object.fromEntries(["x", "y", "width", "height"].map(k=>[k, +n.getAttribute(k)])));
    rects.forEach((a,i)=>rects.slice(i+1).forEach(b=>assert(!(a.x < b.x+b.width && b.x < a.x+a.width && a.y < b.y+b.height && b.y < a.y+a.height))));
    assert(d.querySelectorAll("#cfg .loop").length > 0);
    const last = d.querySelectorAll("#cfg .cfg-node")[graph.blocks.length - 1];
    last.dispatchEvent(new w.KeyboardEvent("keydown", {key:"Enter",bubbles:true}));
    assert(last.classList.contains("selected"));
  }
  assert(!d.body.textContent.includes("·"));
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
  console.log("PASS: analyze, histogram, CFG, details, sample comparison, two uploads, replacement, missing-file validation, two tabs, expand/Escape/focus, full CFG edge parity and non-overlapping nodes");
  dom.window.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
