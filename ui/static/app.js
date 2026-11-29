const $ = (s) => document.querySelector(s);
const ns = "http://www.w3.org/2000/svg";
let latest = null,
  currentSample = null,
  rules = {},
  sampleList = [];
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function svg(tag, attrs = {}) {
  const e = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}
function fmt(value, digits = 3) {
  return value === null || value === undefined
    ? "Không có dữ liệu"
    : typeof value === "number"
      ? value.toLocaleString("vi-VN", { maximumFractionDigits: digits })
      : String(value);
}
async function api(url, options) {
  const r = await fetch(url, options);
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Không đọc được kết quả.");
  return data;
}
function postSample(id) {
  return api("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sample_id: id }),
  });
}
function message(txt, error = false) {
  $("#input-message").textContent = txt;
  $("#input-message").classList.toggle("error-text", error);
}
function clearSVG(selector) {
  const e = $(selector);
  e.replaceChildren();
  return e;
}
function metric(label, value, unit) {
  const item = el("div", undefined, "metric");
  item.append(el("small", label), el("strong", fmt(value)), el("span", unit));
  return item;
}
function chartHistogram(values) {
  const root = clearSVG("#histogram");
  if (!values) return;
  const max = Math.max(...values, 1);
  values.forEach((count, i) => {
    const h = (count / max) * 160;
    const bar = svg("rect", {
      x: 8 + i * 2.43,
      y: 168 - h,
      width: 1.65,
      height: h,
      class: "chart-bar",
    });
    const title = svg("title");
    title.textContent = `0x${i.toString(16).padStart(2, "0")}: ${count} byte`;
    bar.append(title);
    root.append(bar);
  });
}
function chartEntropy(windows) {
  const root = clearSVG("#entropy-chart");
  if (!windows?.length) return;
  for (const level of [0, 2, 4, 6, 8]) {
    const y = 168 - (level / 8) * 150;
    root.append(
      svg("line", {
        x1: 22,
        y1: y,
        x2: 630,
        y2: y,
        stroke: "#e2ebe5",
        "stroke-dasharray": "3 4",
      }),
    );
    const label = svg("text", {
      x: 2,
      y: y + 3,
      fill: "#82958a",
      "font-size": 9,
    });
    label.textContent = level;
    root.append(label);
  }
  const points = windows
    .map(
      (w, i) =>
        `${24 + (i / Math.max(windows.length - 1, 1)) * 600},${168 - (w.entropy / 8) * 150}`,
    )
    .join(" ");
  root.append(
    svg("polyline", {
      points,
      fill: "none",
      stroke: "#078469",
      "stroke-width": 2.5,
    }),
  );
  windows.forEach((w, i) => {
    const dot = svg("circle", {
      cx: 24 + (i / Math.max(windows.length - 1, 1)) * 600,
      cy: 168 - (w.entropy / 8) * 150,
      r: 3,
      fill: "#078469",
    });
    const title = svg("title");
    title.textContent = `Offset ${w.offset}, ${w.size} byte: ${fmt(w.entropy)} bit/byte`;
    dot.append(title);
    root.append(dot);
  });
}
function simpleTable(headers, rows, cls = "") {
  const table = el("table", undefined, cls),
    head = el("thead"),
    tr = el("tr");
  headers.forEach((h) => tr.append(el("th", h)));
  head.append(tr);
  table.append(head);
  const body = el("tbody");
  rows.forEach((row) => {
    const t = el("tr");
    row.forEach((v) => t.append(el("td", fmt(v))));
    body.append(t);
  });
  table.append(body);
  return table;
}
function showResult(result) {
  latest = result;
  $("#result").hidden = false;
  $("#result-label").textContent =
    result.status === "OK" ? result.predicted_label : result.status;
  $("#reasons").textContent = result.reason.join(" ");
  $("#reasons").classList.toggle(
    "error",
    result.status !== "OK" || result.predicted_label === "UNKNOWN",
  );
  $("#hash").textContent = result.sha256 || "Không tính được";
  const f = result.features;
  $("#metric-grid").replaceChildren(
    metric("ENTROPY TOÀN TỆP", f.entropy, "bit / byte · miền 0–8"),
    metric("KÍCH THƯỚC", f.file_size, "byte trên đĩa"),
    metric("LỆNH GIẢI MÃ", f.instruction_count, "lệnh trong vùng .text"),
    metric(
      "BYTE CAO TRONG .RODATA",
      f.rodata_high_byte_ratio === null ||
        f.rodata_high_byte_ratio === undefined
        ? null
        : f.rodata_high_byte_ratio * 100,
      "% byte có giá trị ≥ 128",
    ),
  );
  chartHistogram(f.byte_histogram);
  chartEntropy(f.entropy_windows);
  const rows = Object.entries(f)
    .filter(([k, v]) => !Array.isArray(v) && typeof v !== "object")
    .map(([k, v]) => [k, v]);
  for (const [k, v] of Object.entries(rules))
    if (typeof v === "number") rows.push([`Ngưỡng: ${k}`, v]);
  $("#details").replaceChildren(
    simpleTable(["Đặc trưng / tham số", "Giá trị"], rows),
    el(
      "p",
      `Phiên bản luật: ${result.rule_version}. SHA-256 cấu hình: ${result.config_sha256}`,
      "hint",
    ),
  );
}
function download(data, name, type) {
  const a = el("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#download-json").addEventListener(
  "click",
  () =>
    latest &&
    download(
      JSON.stringify(latest, null, 2),
      "analysis.json",
      "application/json",
    ),
);
$("#download-csv").addEventListener("click", () => {
  if (!latest) return;
  const fields = {
    status: latest.status,
    sha256: latest.sha256,
    predicted_label: latest.predicted_label,
    reason: latest.reason.join(" | "),
    rule_version: latest.rule_version,
    config_sha256: latest.config_sha256,
    ...Object.fromEntries(
      Object.entries(latest.features).filter(([k, v]) => !Array.isArray(v)),
    ),
  };
  const quote = (v) => '"' + String(v ?? "").replaceAll('"', '""') + '"';
  download(
    Object.keys(fields).map(quote).join(",") +
      "\n" +
      Object.values(fields).map(quote).join(",") +
      "\n",
    "analysis.csv",
    "text/csv",
  );
});
$("#toggle-details").addEventListener("click", () => {
  const open = $("#details").hidden;
  $("#details").hidden = !open;
  $("#toggle-details").setAttribute("aria-expanded", open);
  $("#toggle-details").textContent = open ? "Thu gọn ↑" : "Xem chi tiết ↓";
});
$("#upload").addEventListener("change", () => {
  $("#upload-label").textContent =
    $("#upload").files[0]?.name || "Tải binary của bạn";
  message("Tệp tải lên chỉ được đọc để phân tích tĩnh.");
});
$("#sample").addEventListener("change", () => {
  $("#upload").value = "";
  $("#upload-label").textContent = "Tải binary của bạn";
});
$("#analyze-button").addEventListener("click", async () => {
  const button = $("#analyze-button");
  button.disabled = true;
  button.textContent = "Đang phân tích…";
  try {
    const file = $("#upload").files[0];
    let result;
    if (file) {
      if (file.size > 16 * 1024 * 1024)
        throw Error("Chọn tệp nhỏ hơn hoặc bằng 16 MiB.");
      const form = new FormData();
      form.append("file", file);
      result = await api("/api/analyze", { method: "POST", body: form });
      currentSample = null;
      clearSVG("#cfg");
      $("#assembly").textContent =
        "CFG chỉ khả dụng với mẫu nhóm đã kiểm chứng.";
      $("#cfg-summary").textContent = "Tệp tải lên: chỉ phân tích đặc trưng.";
    } else {
      currentSample = $("#sample").value;
      if (!currentSample)
        throw Error("Chưa có mẫu. Chạy scripts/build_dataset.py trước.");
      result = await postSample(currentSample);
    }
    showResult(result);
    message("Đã phân tích xong bằng bộ luật hiện tại.");
    if (currentSample) await loadCFG("main");
  } catch (e) {
    message(e.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "Phân tích tệp ↗";
  }
});
async function loadCFG(name) {
  if (!currentSample) {
    $("#cfg-summary").textContent = "Phân tích một mẫu trong bộ dữ liệu trước.";
    return;
  }
  const result = await api(
    `/api/cfg?sample_id=${encodeURIComponent(currentSample)}&function=${encodeURIComponent(name)}`,
  );
  const select = $("#function");
  select.replaceChildren(
    ...(result.functions || []).map((f) => {
      const o = el("option", f);
      o.value = f;
      return o;
    }),
  );
  select.value = name;
  const root = clearSVG("#cfg");
  if (result.status !== "OK") {
    $("#cfg-summary").textContent = result.reason;
    $("#assembly").textContent = result.reason;
    return;
  }
  const max = 30,
    blocks = result.blocks.slice(0, max),
    positions = new Map(
      blocks.map((b, i) => [
        b.id,
        { x: 30 + (i % 3) * 285, y: 30 + Math.floor(i / 3) * 95 },
      ]),
    );
  root.setAttribute(
    "viewBox",
    `0 0 900 ${Math.max(260, Math.ceil(blocks.length / 3) * 95 + 40)}`,
  );
  const defs = svg("defs"),
    marker = svg("marker", {
      id: "arrow",
      viewBox: "0 0 10 10",
      refX: 9,
      refY: 5,
      markerWidth: 5,
      markerHeight: 5,
      orient: "auto-start-reverse",
    });
  marker.append(svg("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#8faea0" }));
  defs.append(marker);
  root.append(defs);
  result.edges.forEach((edge) => {
    const a = positions.get(edge.from),
      b = positions.get(edge.to);
    if (!a || !b) return;
    const path = svg("path", {
      d: `M ${a.x + 105} ${a.y + 48} C ${a.x + 105} ${a.y + 82}, ${b.x + 105} ${b.y - 25}, ${b.x + 105} ${b.y}`,
      class: "cfg-edge",
      "marker-end": "url(#arrow)",
      stroke: edge.kind === "jump" ? "#589b82" : "#bccbc2",
    });
    root.append(path);
  });
  blocks.forEach((block, i) => {
    const p = positions.get(block.id),
      g = svg("g", {
        class: "cfg-node",
        tabindex: 0,
        role: "button",
        "aria-label": `Khối ${block.id}, ${block.instructions.length} lệnh`,
      });
    g.append(svg("rect", { x: p.x, y: p.y, width: 210, height: 48, rx: 7 }));
    const title = svg("text", { x: p.x + 12, y: p.y + 20 });
    title.textContent = block.address;
    const sub = svg("text", { x: p.x + 12, y: p.y + 37, "font-size": 9 });
    sub.textContent = `${block.instructions.length} lệnh · ${block.instructions.at(-1).slice(0, 22)}`;
    g.append(title, sub);
    const activate = () => {
      root
        .querySelectorAll(".selected")
        .forEach((n) => n.classList.remove("selected"));
      g.classList.add("selected");
      $("#assembly").textContent =
        `${result.function} / ${block.address}\n\n` +
        block.instructions.join("\n");
    };
    g.addEventListener("click", activate);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
    root.append(g);
    if (i === 0) activate();
  });
  $("#cfg-summary").textContent =
    `${result.blocks.length} khối · ${result.edges.length} cạnh trực tiếp · ${result.unresolved_indirect_edges} nhảy gián tiếp chưa giải${result.blocks.length > max ? " · Hiển thị 30 khối đầu" : ""}`;
}
$("#cfg-button").addEventListener("click", () =>
  loadCFG($("#function").value).catch((e) => {
    $("#cfg-summary").textContent = e.message;
  }),
);
$("#compare-button").addEventListener("click", async () => {
  const b = $("#compare-button");
  b.disabled = true;
  try {
    const [a, c] = await Promise.all([
      postSample($("#compare-a").value),
      postSample($("#compare-b").value),
    ]);
    const keys = [
      "file_size",
      "entropy",
      "ascii_strings_ge4",
      "rodata_high_byte_ratio",
      "instruction_count",
      "conditional_jump_count",
      "indirect_jump_count",
      "max_immediate_compare_values",
    ];
    $("#comparison").replaceChildren(
      simpleTable(
        [
          "Số đo",
          $("#compare-a").selectedOptions[0].textContent,
          $("#compare-b").selectedOptions[0].textContent,
        ],
        [
          ["Dự đoán", a.predicted_label, c.predicted_label],
          ...keys.map((k) => [k, a.features[k], c.features[k]]),
        ],
        "compare-table",
      ),
      el(
        "p",
        "Nhãn dự đoán do detector tính từ nội dung. Nhãn trong danh sách chọn là metadata của bộ mẫu.",
        "hint",
      ),
    );
  } catch (e) {
    $("#comparison").textContent = e.message;
  } finally {
    b.disabled = false;
  }
});
async function evaluation() {
  const data = await api("/api/metrics");
  const container = $("#evaluation-content");
  container.replaceChildren();
  if (!Object.keys(data).length) {
    container.append(el("p", "Chưa có kết quả. Chạy pipeline đánh giá trước."));
    return;
  }
  for (const [split, r] of Object.entries(data)) {
    const panel = el("article", undefined, "panel");
    panel.append(
      el(
        "h2",
        split === "test"
          ? "Test — đánh giá sau khi chốt luật"
          : "Development — chọn và kiểm tra luật",
      ),
    );
    const stats = el("div", undefined, "evaluation-stats");
    for (const [label, value] of [
      ["MẪU", r.samples],
      ["ACCURACY", fmt(r.accuracy * 100, 1) + "%"],
      ["MACRO-F1", fmt(r.macro_f1)],
      ["CÓ PHÂN TÍCH", fmt(r.analysis_coverage * 100, 1) + "%"],
      ["UNKNOWN", r.unknown_count],
    ]) {
      const m = el("div");
      m.append(el("strong", value), el("span", label));
      stats.append(m);
    }
    panel.append(stats);
    const columns = Object.keys(r.confusion_matrix.Clean);
    const rows = Object.entries(r.confusion_matrix).map(([actual, values]) => [
      actual,
      ...columns.map((c) => values[c]),
    ]);
    const table = simpleTable(
      ["Thật ↓ / Dự đoán →", ...columns],
      rows,
      "matrix",
    );
    table.querySelectorAll("td").forEach((td) => {
      if (Number(td.textContent) > 0) td.classList.add("high");
    });
    const wrap = el("div", undefined, "matrix-wrap");
    wrap.append(table);
    panel.append(
      wrap,
      el(
        "p",
        "UNKNOWN vẫn nằm trong mẫu số đánh giá. Các mẫu chưa build được được báo riêng, không được tính như dự đoán đúng.",
        "hint",
      ),
    );
    container.append(panel);
  }
}
document.querySelectorAll(".nav").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".view")
      .forEach((v) => (v.hidden = v.id !== button.dataset.view));
    document
      .querySelectorAll(".nav")
      .forEach((b) => b.classList.toggle("active", b === button));
    if (button.dataset.view === "evaluation")
      evaluation().catch((e) => {
        $("#evaluation-content").textContent = e.message;
      });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }),
);
(async () => {
  try {
    [sampleList, rules] = await Promise.all([
      api("/api/samples"),
      api("/api/rules"),
    ]);
    for (const id of ["#sample", "#compare-a", "#compare-b"]) {
      $(id).replaceChildren(
        ...sampleList.map((s) => {
          const o = el("option", `${s.family} / ${s.variant} · ${s.split}`);
          o.value = s.sample_id;
          return o;
        }),
      );
    }
    $("#sample").value = "family04-clean";
    $("#compare-a").value = "family04-clean";
    $("#compare-b").value = "family04-strings";
    if (!sampleList.length)
      message(
        "Chưa có mẫu. Chạy scripts/build_dataset.py để tạo dữ liệu.",
        true,
      );
  } catch (e) {
    message(e.message, true);
  }
})();
