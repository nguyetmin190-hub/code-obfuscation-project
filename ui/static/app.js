/**
 * Obfuscation Lab — app.js
 * Gọi API thật của detector, không hardcode nhãn hay kết quả.
 */
'use strict';

const MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
const SVG_NS = 'http://www.w3.org/2000/svg';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const state = {
  latest: null,
  currentSample: null,
  rules: {},
  sampleList: [],
  cfgZoom: 1,
  compare: {
    a: { mode: 'sample' },
    b: { mode: 'sample' },
  },
};

function el(tag, props = {}) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'text') node.textContent = v;
    else if (k === 'cls') node.className = v;
    else if (v !== undefined && v !== null) node.setAttribute(k, v);
  }
  return node;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  return node;
}

function withTitle(node, text) {
  const title = svgEl('title');
  title.textContent = text;
  node.prepend(title);
  return node;
}

function fmt(val, digits = 3) {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Có' : 'Không';
  if (typeof val === 'number') {
    return val.toLocaleString('vi-VN', { maximumFractionDigits: digits });
  }
  return String(val);
}

function fmtBytes(bytes) {
  if (bytes === null || bytes === undefined) return '—';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${bytes} B`;
}

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({ error: `Lỗi phản hồi HTTP ${res.status}` }));
  if (!res.ok) {
    throw new Error(data.error || `Lỗi HTTP ${res.status}`);
  }
  return data;
}

function analyzeSampleById(sampleId) {
  return api('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sample_id: sampleId }),
  });
}

function analyzeUploadedFile(file) {
  if (!file) throw new Error('Chưa chọn tệp ELF.');
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`Tệp "${file.name}" vượt giới hạn 16 MiB.`);
  }
  const form = new FormData();
  form.append('file', file);
  return api('/api/analyze', { method: 'POST', body: form });
}

/* ============================================================
   ĐIỀU HƯỚNG 2 TAB (PHÂN TÍCH / ĐỐI CHIẾU)
   ============================================================ */
function initTabs() {
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.view;
      $$('.view').forEach((v) => {
        v.hidden = v.id !== target;
      });
      $$('.tab-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
    });
  });
}

/* ============================================================
   DANH SÁCH MẪU
   ============================================================ */
const VARIANT_DESC = {
  Clean: 'Bản gốc không làm rối',
  UPX: 'Nén / đóng gói bằng UPX',
  Strings: 'Che chuỗi bằng phép XOR',
  Flat: 'Làm phẳng luồng điều khiển',
};

const LABEL_INFO = {
  Clean: { cls: 'lbl-clean', explain: 'Không thấy dấu hiệu làm rối theo các luật hiện tại.' },
  UPX: { cls: 'lbl-upx', explain: 'Có chữ ký UPX! và entropy vùng thực thi đạt ngưỡng.' },
  Strings: { cls: 'lbl-strings', explain: 'Vùng .rodata có nhiều byte cao và mã có lệnh XOR.' },
  Flat: { cls: 'lbl-flat', explain: 'Nhiều nhảy gián tiếp hoặc nhiều giá trị so sánh trong hàm.' },
  UNKNOWN: { cls: 'lbl-unknown', explain: 'Chưa đủ bằng chứng để kết luận một lớp.' },
};

function labelClass(label) {
  return (LABEL_INFO[label] || { cls: 'lbl-error' }).cls;
}

function populateSampleSelects(samples) {
  for (const selector of ['#sample', '#compare-a', '#compare-b']) {
    const sel = $(selector);
    if (!sel) continue;
    if (!samples.length) {
      sel.replaceChildren(el('option', { value: '', text: 'Chưa có mẫu trong bộ dữ liệu' }));
      continue;
    }
    sel.replaceChildren(
      ...samples.map((s) =>
        el('option', {
          value: s.sample_id,
          text: `Mã nhóm mẫu ${s.family} · ${s.variant} (${s.split})`,
        }),
      ),
    );
  }

  if (samples.length) {
    const defA = samples.find((s) => s.sample_id === 'family04-clean') || samples[0];
    const defB =
      samples.find((s) => s.sample_id === 'family04-strings') ||
      samples.find((s) => s.sample_id !== defA.sample_id) ||
      defA;

    $('#sample').value = defA.sample_id;
    updateSampleMeta(defA.sample_id);
    $('#compare-a').value = defA.sample_id;
    $('#compare-b').value = defB.sample_id;
  }
}

function updateSampleMeta(sampleId) {
  const note = $('#sample-meta');
  if (!note) return;
  const item = state.sampleList.find((s) => s.sample_id === sampleId);
  if (!item) {
    note.textContent = 'Chưa chọn mẫu có sẵn.';
    return;
  }
  const desc = VARIANT_DESC[item.variant] || item.variant;
  note.textContent = `Mã nhóm mẫu: ${item.family} · Nhãn mẫu (metadata): ${item.variant} (${desc}) · Tập: ${item.split}`;
}

/* ============================================================
   TAB 1: ĐẦU VÀO & PHÂN TÍCH
   ============================================================ */
function setStatus(text, type = '', loading = false) {
  const bar = $('#input-message');
  if (!bar) return;
  bar.className = 'status-bar' + (type ? ` ${type}` : '');
  if (loading) {
    bar.replaceChildren(el('span', { cls: 'spinner', 'aria-hidden': 'true' }), document.createTextNode(` ${text}`));
  } else {
    bar.textContent = text;
  }
}

$('#sample')?.addEventListener('change', () => {
  const upload = $('#upload');
  if (upload) upload.value = '';
  $('#upload-label').textContent = 'Chưa chọn tệp';
  $('#upload-btn').textContent = 'Chọn tệp…';
  $('#upload-clear').hidden = true;
  updateSampleMeta($('#sample').value);
  setStatus('Đã chọn mẫu trong bộ dữ liệu. Nhấn "Phân tích" để chạy detector.');
});

$('#upload')?.addEventListener('change', () => {
  const file = $('#upload').files[0];
  if (file) {
    $('#upload-label').textContent = `${file.name} (${fmtBytes(file.size)})`;
    $('#upload-btn').textContent = 'Thay tệp…';
    $('#upload-clear').hidden = false;
    setStatus(`Đã chọn tệp tải lên: ${file.name}. Tệp chỉ được đọc tĩnh, không thực thi.`);
  } else {
    $('#upload-label').textContent = 'Chưa chọn tệp';
    $('#upload-btn').textContent = 'Chọn tệp…';
    $('#upload-clear').hidden = true;
  }
});

$('#upload-clear')?.addEventListener('click', () => {
  $('#upload').value = '';
  $('#upload-label').textContent = 'Chưa chọn tệp';
  $('#upload-btn').textContent = 'Chọn tệp…';
  $('#upload-clear').hidden = true;
  setStatus('Đã bỏ tệp tải lên. Có thể chọn mẫu có sẵn hoặc tải tệp khác.');
});

$('#analyze-button')?.addEventListener('click', async () => {
  const btn = $('#analyze-button');
  btn.disabled = true;
  btn.textContent = 'Đang phân tích…';
  setStatus('Đang trích xuất đặc trưng và áp luật phân loại…', 'loading', true);

  try {
    const file = $('#upload').files[0];
    let result;

    if (file) {
      result = await analyzeUploadedFile(file);
      state.currentSample = null;
      clearCFG('Tệp tải lên: CFG chỉ hỗ trợ với mẫu trong bộ dữ liệu.');
    } else {
      const sampleId = $('#sample').value;
      if (!sampleId) throw new Error('Chưa có mẫu để phân tích. Hãy chọn mẫu hoặc tải tệp ELF.');
      state.currentSample = sampleId;
      result = await analyzeSampleById(sampleId);
    }

    showResult(result);
    if (result.status === 'OK') {
      setStatus('Phân tích hoàn tất bằng API thật của detector.', 'success');
    } else {
      setStatus(`Detector trả trạng thái ${result.status}. Xem chi tiết lý do bên dưới.`, 'error');
    }

    if (state.currentSample) {
      await loadCFG('main').catch((err) => {
        $('#cfg-summary').textContent = `CFG: ${err.message}`;
      });
    }
  } catch (err) {
    setStatus(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Phân tích';
  }
});

/* ============================================================
   HIỂN THỊ KẾT QUẢ TAB 1
   ============================================================ */
function showResult(result) {
  state.latest = result;
  $('#result').hidden = false;

  const verdict = result.status === 'OK' ? result.predicted_label : result.status;
  const labelNode = $('#result-label');
  labelNode.textContent = verdict || '—';
  labelNode.className = `verdict ${labelClass(verdict)}`;

  const info = LABEL_INFO[verdict];
  $('#label-explain').textContent = info ? info.explain : `Trạng thái xử lý: ${result.status}`;

  const reasonBox = $('#reasons');
  reasonBox.textContent = (result.reason && result.reason.length) ? result.reason.join('\n') : 'Không có thông tin lý do.';
  reasonBox.className =
    result.status !== 'OK'
      ? 'reason-banner error'
      : verdict === 'UNKNOWN'
        ? 'reason-banner warn'
        : 'reason-banner';

  $('#hash').textContent = result.sha256 || 'Không tính được';
  $('#rule-version').textContent = result.rule_version || '—';

  const f = result.features || {};
  $('#metric-grid').replaceChildren(
    kpiCard('Entropy toàn tệp', fmt(f.entropy, 3), 'bit / byte (miền 0–8)'),
    kpiCard('Kích thước tệp', fmtBytes(f.file_size), f.file_size != null ? `${fmt(f.file_size, 0)} byte` : 'Không có dữ liệu'),
    kpiCard('Lệnh giải mã (.text)', fmt(f.instruction_count, 0), f.decoded_ratio != null ? `Tỷ lệ giải mã ${(f.decoded_ratio * 100).toFixed(1)}%` : 'Không có dữ liệu'),
    kpiCard(
      'Byte cao trong .rodata',
      f.rodata_high_byte_ratio != null ? `${(f.rodata_high_byte_ratio * 100).toFixed(1)}%` : '—',
      'Tỷ lệ byte ≥ 0x80',
    ),
  );

  chartHistogram(f.byte_histogram);
  chartEntropy(f.entropy_windows);
  buildFeatureSummary(f);
  buildRulesAndTable(f, result);
}

function kpiCard(label, value, unit) {
  const card = el('div', { cls: 'kpi-card' });
  card.append(
    el('div', { cls: 'kpi-label', text: label }),
    el('div', { cls: 'kpi-value', text: value }),
    el('div', { cls: 'kpi-unit', text: unit }),
  );
  return card;
}

function buildFeatureSummary(f) {
  const r = state.rules;
  const pills = [
    { text: `upx_magic: ${f.upx_magic ? 'Có' : 'Không'}`, hit: !!f.upx_magic },
    { text: `xor_count: ${fmt(f.xor_count, 0)}`, hit: (f.xor_count ?? 0) >= (r.strings_min_xor_count ?? 1) },
    { text: `indirect_jump_count: ${fmt(f.indirect_jump_count, 0)}`, hit: (f.indirect_jump_count ?? 0) >= (r.flat_min_indirect_jumps ?? 3) },
    { text: `max_immediate_compare_values: ${fmt(f.max_immediate_compare_values, 0)}`, hit: (f.max_immediate_compare_values ?? 0) >= (r.flat_min_compare_values ?? 5) },
    { text: `ascii_strings_ge4: ${fmt(f.ascii_strings_ge4, 0)}`, hit: false },
    { text: `code_feature_status: ${f.code_feature_status ?? '—'}`, hit: false },
  ];

  $('#feature-summary').replaceChildren(
    ...pills.map((p) => el('span', { cls: `feature-pill${p.hit ? ' triggered' : ''}`, text: p.text })),
  );
}

function buildRulesAndTable(f, result) {
  const r = state.rules;
  const rulesFlow = $('#rules-flow');
  const ruleChecks = [
    {
      name: 'Luật UPX',
      matched: !!f.upx_magic && (f.executable_segment_entropy_max ?? 0) >= (r.upx_min_segment_entropy ?? 5.5),
      text: `upx_magic = ${f.upx_magic ? 'Có' : 'Không'} và executable_segment_entropy_max = ${fmt(f.executable_segment_entropy_max)} (ngưỡng ≥ ${fmt(r.upx_min_segment_entropy)})`,
    },
    {
      name: 'Luật Strings',
      matched:
        (f.rodata_high_byte_ratio ?? -1) >= (r.strings_min_high_byte_ratio ?? 0.3) &&
        (f.xor_count ?? 0) >= (r.strings_min_xor_count ?? 1),
      text: `rodata_high_byte_ratio = ${fmt(f.rodata_high_byte_ratio)} (ngưỡng ≥ ${fmt(r.strings_min_high_byte_ratio)}) và xor_count = ${fmt(f.xor_count, 0)} (ngưỡng ≥ ${fmt(r.strings_min_xor_count, 0)})`,
    },
    {
      name: 'Luật Flat',
      matched:
        (f.indirect_jump_count ?? 0) >= (r.flat_min_indirect_jumps ?? 3) ||
        (f.max_immediate_compare_values ?? -1) >= (r.flat_min_compare_values ?? 5),
      text: `indirect_jump_count = ${fmt(f.indirect_jump_count, 0)} (ngưỡng ≥ ${fmt(r.flat_min_indirect_jumps, 0)}) hoặc max_immediate_compare_values = ${fmt(f.max_immediate_compare_values, 0)} (ngưỡng ≥ ${fmt(r.flat_min_compare_values, 0)})`,
    },
  ];

  rulesFlow.replaceChildren(
    ...ruleChecks.map((rc) => {
      const row = el('div', { cls: `rule-row${rc.matched ? ' matched' : ''}` });
      row.append(el('div', { cls: 'rule-name', text: rc.name }), el('div', { text: rc.text }));
      return row;
    }),
  );

  const rows = Object.entries(f)
    .filter(([, v]) => !Array.isArray(v) && typeof v !== 'object')
    .map(([k, v]) => [k, fmt(v)]);

  for (const [k, v] of Object.entries(r)) {
    if (typeof v === 'number') rows.push([`[ngưỡng] ${k}`, fmt(v)]);
  }
  rows.push(['config_sha256', result.config_sha256 || '—']);

  const table = el('table');
  const thead = el('thead');
  const htr = el('tr');
  htr.append(el('th', { text: 'Đặc trưng / tham số' }), el('th', { text: 'Giá trị' }));
  thead.append(htr);
  const tbody = el('tbody');
  rows.forEach(([k, v]) => {
    const tr = el('tr');
    const tdKey = el('td');
    tdKey.append(el('code', { text: k }));
    tr.append(tdKey, el('td', { cls: 'td-num', text: v }));
    tbody.append(tr);
  });
  table.append(thead, tbody);
  $('#features-table-wrap').replaceChildren(table);
}

$('#toggle-details')?.addEventListener('click', () => {
  const details = $('#details');
  const btn = $('#toggle-details');
  const open = details.hidden;
  details.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  btn.textContent = open ? 'Thu gọn bảng' : 'Xem bảng đầy đủ';
});

/* ============================================================
   BIỂU ĐỒ BYTE & ENTROPY
   ============================================================ */
function chartHistogram(values) {
  const svg = $('#histogram');
  const readout = $('#tooltip-histogram');
  svg.replaceChildren();

  if (!values || !values.length) {
    svg.append(svgEl('text', { x: 320, y: 95, 'text-anchor': 'middle', fill: '#6b7280', 'font-size': 12 }));
    svg.lastChild.textContent = 'Không có dữ liệu phân bố byte.';
    if (readout) readout.textContent = 'Không có dữ liệu.';
    return;
  }

  const W = 640, H = 190, PL = 42, PR = 10, PT = 12, PB = 18;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const max = Math.max(...values, 1);
  const barW = plotW / 256;

  for (let i = 0; i <= 4; i++) {
    const y = PT + plotH * (1 - i / 4);
    svg.append(svgEl('line', { x1: PL, y1: y, x2: W - PR, y2: y, stroke: '#e5e7eb', 'stroke-dasharray': '3 3' }));
    const lbl = svgEl('text', { x: PL - 6, y: y + 3, fill: '#6b7280', 'font-size': 10, 'text-anchor': 'end' });
    lbl.textContent = Math.round((max * i) / 4).toLocaleString('vi-VN');
    svg.append(lbl);
  }

  values.forEach((count, i) => {
    const h = (count / max) * plotH;
    const bar = svgEl('rect', {
      x: (PL + i * barW).toFixed(2),
      y: (PT + plotH - h).toFixed(2),
      width: Math.max(barW - 0.3, 0.7).toFixed(2),
      height: h.toFixed(2),
      class: 'chart-bar',
    });
    const hex = `0x${i.toString(16).padStart(2, '0').toUpperCase()}`;
    withTitle(bar, `${hex} (${i}): ${count.toLocaleString('vi-VN')} byte`);
    bar.addEventListener('mouseenter', () => {
      if (readout) readout.textContent = `Byte ${hex} (dec ${i}): ${count.toLocaleString('vi-VN')} lần xuất hiện`;
    });
    svg.append(bar);
  });
}

function chartEntropy(windows) {
  const svg = $('#entropy-chart');
  const readout = $('#tooltip-entropy');
  svg.replaceChildren();

  if (!windows || !windows.length) {
    svg.append(svgEl('text', { x: 320, y: 95, 'text-anchor': 'middle', fill: '#6b7280', 'font-size': 12 }));
    svg.lastChild.textContent = 'Không có dữ liệu cửa sổ entropy.';
    if (readout) readout.textContent = 'Không có dữ liệu.';
    return;
  }

  const W = 640, H = 190, PL = 34, PR = 10, PT = 12, PB = 18;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const toY = (ent) => PT + plotH * (1 - Math.min(Math.max(ent, 0), 8) / 8);
  const toX = (i) => PL + (i / Math.max(windows.length - 1, 1)) * plotW;

  // Vùng > 7 bit/byte
  const highRect = svgEl('rect', {
    x: PL,
    y: PT,
    width: plotW,
    height: toY(7) - PT,
    fill: '#fee2e2',
    opacity: '0.5',
  });
  svg.append(highRect);

  for (const level of [0, 2, 4, 6, 7, 8]) {
    const y = toY(level);
    svg.append(
      svgEl('line', {
        x1: PL,
        y1: y,
        x2: W - PR,
        y2: y,
        stroke: level === 7 ? '#ef4444' : '#e5e7eb',
        'stroke-dasharray': level === 7 ? '4 3' : '3 3',
      }),
    );
    const lbl = svgEl('text', { x: PL - 6, y: y + 3, fill: '#6b7280', 'font-size': 10, 'text-anchor': 'end' });
    lbl.textContent = level;
    svg.append(lbl);
  }

  const pts = windows.map((w, i) => `${toX(i).toFixed(1)},${toY(w.entropy).toFixed(1)}`).join(' ');
  svg.append(svgEl('polyline', { points: pts, fill: 'none', stroke: '#0f62fe', 'stroke-width': 2 }));

  windows.forEach((w, i) => {
    const dot = svgEl('circle', {
      cx: toX(i).toFixed(1),
      cy: toY(w.entropy).toFixed(1),
      r: 3,
      fill: w.entropy > 7 ? '#dc2626' : '#0f62fe',
    });
    withTitle(dot, `Offset +${w.offset} B · kích thước ${w.size} B · entropy ${fmt(w.entropy, 3)} bit/byte`);
    dot.addEventListener('mouseenter', () => {
      if (readout) {
        readout.textContent = `Offset +${w.offset.toLocaleString('vi-VN')} B · cửa sổ ${w.size} B · entropy = ${fmt(w.entropy, 3)} bit/byte`;
      }
    });
    svg.append(dot);
  });
}

/* ============================================================
   TẢI JSON / CSV KẾT QUẢ PHÂN TÍCH HIỆN TẠI
   ============================================================ */
function download(data, filename, mime) {
  const link = el('a');
  link.href = URL.createObjectURL(new Blob([data], { type: mime }));
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
}

$('#download-json')?.addEventListener('click', () => {
  if (!state.latest) return;
  download(JSON.stringify(state.latest, null, 2), 'analysis.json', 'application/json');
});

$('#download-csv')?.addEventListener('click', () => {
  if (!state.latest) return;
  const { status, sha256, predicted_label, reason, rule_version, config_sha256, features } = state.latest;
  const flat = {
    status,
    sha256,
    predicted_label,
    reason: (reason || []).join(' | '),
    rule_version,
    config_sha256,
    ...Object.fromEntries(
      Object.entries(features || {}).filter(([, v]) => !Array.isArray(v) && typeof v !== 'object'),
    ),
  };
  const q = (v) => '"' + String(v ?? '').replaceAll('"', '""') + '"';
  const csv = Object.keys(flat).map(q).join(',') + '\n' + Object.values(flat).map(q).join(',') + '\n';
  download(csv, 'analysis.csv', 'text/csv');
});

/* ============================================================
   CFG (CONTROL-FLOW GRAPH)
   ============================================================ */
function clearCFG(msg) {
  const svg = $('#cfg');
  svg.replaceChildren();
  const t = svgEl('text', { x: 450, y: 180, 'text-anchor': 'middle', fill: '#6b7280', 'font-size': 13 });
  t.textContent = msg || 'Chưa có dữ liệu CFG.';
  svg.append(t);
  $('#assembly').textContent = msg || 'Chọn một khối trên đồ thị để xem hợp ngữ.';
  $('#assembly-title').textContent = '—';
}

async function loadCFG(funcName) {
  if (!state.currentSample) {
    clearCFG('Chọn và phân tích một mẫu có sẵn để nạp CFG.');
    return;
  }

  $('#cfg-summary').textContent = 'Đang dựng CFG…';
  const data = await api(
    `/api/cfg?sample_id=${encodeURIComponent(state.currentSample)}&function=${encodeURIComponent(funcName)}`,
  );

  const fnSelect = $('#function');
  if (data.functions && data.functions.length) {
    fnSelect.replaceChildren(...data.functions.map((fn) => el('option', { value: fn, text: fn })));
    fnSelect.value = data.functions.includes(funcName) ? funcName : data.functions[0];
  }

  if (data.status !== 'OK') {
    $('#cfg-summary').textContent = data.reason || 'CFG không khả dụng.';
    clearCFG(data.reason || 'CFG không khả dụng.');
    return;
  }

  renderCFG(data);
}

function renderCFG(data) {
  const MAX_BLOCKS = 40;
  const blocks = data.blocks.slice(0, MAX_BLOCKS);
  const shownIds = new Set(blocks.map((b) => b.id));
  const COLS = 3, BW = 220, BH = 54, GX = 64, GY = 40;

  const pos = new Map(
    blocks.map((b, i) => [
      b.id,
      {
        x: 24 + (i % COLS) * (BW + GX),
        y: 24 + Math.floor(i / COLS) * (BH + GY),
      },
    ]),
  );

  const svgW = COLS * (BW + GX) + 24;
  const svgH = Math.max(280, Math.ceil(blocks.length / COLS) * (BH + GY) + 40);
  const svg = $('#cfg');
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);

  const defs = svgEl('defs');
  for (const [id, color] of [
    ['arrow-jump', '#0f62fe'],
    ['arrow-fall', '#9ca3af'],
  ]) {
    const m = svgEl('marker', {
      id,
      viewBox: '0 0 10 10',
      refX: 9,
      refY: 5,
      markerWidth: 5,
      markerHeight: 5,
      orient: 'auto-start-reverse',
    });
    m.append(svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }));
    defs.append(m);
  }
  svg.append(defs);

  let hiddenEdges = 0;
  data.edges.forEach((edge) => {
    if (!shownIds.has(edge.from) || !shownIds.has(edge.to)) {
      hiddenEdges += 1;
      return;
    }
    const a = pos.get(edge.from);
    const b = pos.get(edge.to);
    const isJump = edge.kind === 'jump';
    const x1 = a.x + BW / 2;
    const y1 = a.y + BH;
    const x2 = b.x + BW / 2;
    const y2 = b.y;
    const dy = Math.max(Math.abs(y2 - y1) * 0.45, 24);
    const path = svgEl('path', {
      d: `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`,
      class: `cfg-edge ${isJump ? 'jump' : 'fallthrough'}`,
      'marker-end': isJump ? 'url(#arrow-jump)' : 'url(#arrow-fall)',
    });
    withTitle(path, `${edge.from} → ${edge.to} (${edge.kind})`);
    svg.append(path);
  });

  blocks.forEach((block, idx) => {
    const p = pos.get(block.id);
    const g = svgEl('g', {
      class: 'cfg-node',
      tabindex: 0,
      role: 'button',
      'aria-label': `Khối ${block.address}, ${block.instructions.length} lệnh`,
    });
    g.append(svgEl('rect', { x: p.x, y: p.y, width: BW, height: BH, rx: 4 }));

    const addr = svgEl('text', { x: p.x + 10, y: p.y + 20, class: 'cfg-addr' });
    addr.textContent = block.address;
    const instr = svgEl('text', { x: p.x + 10, y: p.y + 38, class: 'cfg-instr' });
    instr.textContent = `${block.instructions.length} lệnh · ${(block.instructions.at(-1) || '').slice(0, 24)}`;
    g.append(addr, instr);

    const activate = () => {
      svg.querySelectorAll('.selected').forEach((n) => n.classList.remove('selected'));
      g.classList.add('selected');
      $('#assembly').textContent = `${data.function} / ${block.address}\n\n${block.instructions.join('\n')}`;
      $('#assembly-title').textContent = block.address;
    };

    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
    svg.append(g);
    if (idx === 0) activate();
  });

  const parts = [`${data.blocks.length} khối`, `${data.edges.length} cạnh trực tiếp`];
  if (data.unresolved_indirect_edges > 0) {
    parts.push(`${data.unresolved_indirect_edges} nhảy gián tiếp chưa giải`);
  }
  if (data.blocks.length > MAX_BLOCKS) {
    parts.push(`đang hiện ${MAX_BLOCKS}/${data.blocks.length} khối đầu (${hiddenEdges} cạnh chưa hiện)`);
  }
  $('#cfg-summary').textContent = parts.join(' · ');
}

$('#cfg-button')?.addEventListener('click', () => {
  loadCFG($('#function').value).catch((err) => {
    $('#cfg-summary').textContent = err.message;
  });
});

(function initCFGZoom() {
  const applyZoom = () => {
    const svg = $('#cfg');
    if (!svg) return;
    svg.style.transform = `scale(${state.cfgZoom})`;
    svg.style.transformOrigin = 'top left';
  };
  $('#cfg-zoom-in')?.addEventListener('click', () => {
    state.cfgZoom = Math.min(state.cfgZoom + 0.25, 3);
    applyZoom();
  });
  $('#cfg-zoom-out')?.addEventListener('click', () => {
    state.cfgZoom = Math.max(state.cfgZoom - 0.25, 0.5);
    applyZoom();
  });
  $('#cfg-zoom-reset')?.addEventListener('click', () => {
    state.cfgZoom = 1;
    applyZoom();
  });
})();

/* ============================================================
   TAB 2: ĐỐI CHIẾU ĐỘC LẬP A VÀ B (MẪU SẴN HOẶC UPLOAD ELF)
   ============================================================ */
function setSideStatus(side, text, type = '') {
  const node = $(`#compare-status-${side}`);
  if (!node) return;
  node.className = 'side-status' + (type ? ` ${type}` : '');
  node.textContent = text;
}

function setCompareMode(side, mode) {
  state.compare[side].mode = mode;
  $$(`.mode-btn[data-side="${side}"]`).forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  $(`#compare-${side}-sample-box`).hidden = mode !== 'sample';
  $(`#compare-${side}-upload-box`).hidden = mode !== 'upload';

  if (mode === 'sample') {
    const sel = $(`#compare-${side}`);
    setSideStatus(side, sel?.value ? 'Sẵn sàng (mẫu có sẵn)' : 'Chưa chọn mẫu.');
  } else {
    const file = $(`#compare-file-${side}`)?.files[0];
    setSideStatus(side, file ? `Đã chọn: ${file.name} (${fmtBytes(file.size)})` : 'Chưa chọn tệp ELF.');
  }
}

function initCompareSides() {
  $$('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setCompareMode(btn.dataset.side, btn.dataset.mode);
    });
  });

  for (const side of ['a', 'b']) {
    const fileInput = $(`#compare-file-${side}`);
    const fileBtn = $(`#compare-file-btn-${side}`);
    const fileName = $(`#compare-file-name-${side}`);
    const selectEl = $(`#compare-${side}`);

    selectEl?.addEventListener('change', () => {
      if (state.compare[side].mode === 'sample') {
        setSideStatus(side, selectEl.value ? 'Sẵn sàng (mẫu có sẵn)' : 'Chưa chọn mẫu.');
      }
    });

    fileInput?.addEventListener('change', () => {
      const f = fileInput.files[0];
      if (!f) {
        fileName.textContent = 'Chưa chọn tệp';
        fileBtn.textContent = 'Chọn tệp…';
        setSideStatus(side, 'Chưa chọn tệp ELF.');
        return;
      }
      fileName.textContent = `${f.name} (${fmtBytes(f.size)})`;
      fileBtn.textContent = 'Thay tệp…';
      if (f.size > MAX_UPLOAD_BYTES) {
        setSideStatus(side, `Lỗi: tệp vượt quá 16 MiB.`, 'error');
      } else {
        setSideStatus(side, `Sẵn sàng tải lên: ${f.name}`, '');
      }
    });
  }
}

function readSideInput(side) {
  const mode = state.compare[side].mode;
  if (mode === 'upload') {
    const file = $(`#compare-file-${side}`).files[0];
    if (!file) throw new Error(`Bên ${side.toUpperCase()}: chưa chọn tệp ELF.`);
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(`Bên ${side.toUpperCase()}: tệp "${file.name}" vượt giới hạn 16 MiB.`);
    }
    return {
      mode: 'upload',
      label: `Tệp tải lên: ${file.name} (${fmtBytes(file.size)})`,
      run: () => analyzeUploadedFile(file),
    };
  }

  const sel = $(`#compare-${side}`);
  const sampleId = sel?.value;
  if (!sampleId) throw new Error(`Bên ${side.toUpperCase()}: chưa chọn mẫu có sẵn.`);
  const text = sel.selectedOptions[0]?.textContent || sampleId;
  return {
    mode: 'sample',
    label: text,
    run: () => analyzeSampleById(sampleId),
  };
}

$('#compare-button')?.addEventListener('click', async () => {
  const btn = $('#compare-button');
  const msg = $('#compare-message');
  const out = $('#comparison');
  msg.className = 'status-inline';
  msg.textContent = '';

  let inputA, inputB;
  let valid = true;

  try {
    inputA = readSideInput('a');
    setSideStatus('a', 'Đang gọi /api/analyze…', 'loading');
  } catch (err) {
    setSideStatus('a', err.message, 'error');
    valid = false;
  }

  try {
    inputB = readSideInput('b');
    setSideStatus('b', 'Đang gọi /api/analyze…', 'loading');
  } catch (err) {
    setSideStatus('b', err.message, 'error');
    valid = false;
  }

  if (!valid) {
    msg.className = 'status-inline error';
    msg.textContent = 'Vui lòng kiểm tra lỗi đầu vào ở từng bên trước khi đối chiếu.';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Đang đối chiếu…';
  out.hidden = true;

  const [settledA, settledB] = await Promise.allSettled([inputA.run(), inputB.run()]);

  let ok = true;
  if (settledA.status === 'fulfilled') {
    const r = settledA.value;
    if (r.status === 'OK') {
      setSideStatus('a', `Hoàn tất: ${r.predicted_label}`, 'ok');
    } else {
      setSideStatus('a', `${r.status}: ${(r.reason || []).join(' ')}`, 'error');
    }
  } else {
    setSideStatus('a', settledA.reason.message, 'error');
    ok = false;
  }

  if (settledB.status === 'fulfilled') {
    const r = settledB.value;
    if (r.status === 'OK') {
      setSideStatus('b', `Hoàn tất: ${r.predicted_label}`, 'ok');
    } else {
      setSideStatus('b', `${r.status}: ${(r.reason || []).join(' ')}`, 'error');
    }
  } else {
    setSideStatus('b', settledB.reason.message, 'error');
    ok = false;
  }

  btn.disabled = false;
  btn.textContent = 'Đối chiếu A và B';

  if (!ok) {
    msg.className = 'status-inline error';
    msg.textContent = 'Một hoặc cả hai bên gặp lỗi khi gọi /api/analyze.';
    return;
  }

  renderComparison(
    { label: inputA.label, result: settledA.value },
    { label: inputB.label, result: settledB.value },
  );
  msg.textContent = 'Đã đối chiếu xong hai kết quả từ /api/analyze.';
});

function renderComparison(sideA, sideB) {
  const out = $('#comparison');
  const a = sideA.result;
  const b = sideB.result;
  const fa = a.features || {};
  const fb = b.features || {};

  const summaryGrid = el('div', { cls: 'compare-summary-grid' });
  for (const [tag, item] of [
    ['Bên A', sideA],
    ['Bên B', sideB],
  ]) {
    const res = item.result;
    const verdict = res.status === 'OK' ? res.predicted_label : res.status;
    const box = el('div', { cls: 'compare-verdict-box' });
    box.append(
      el('div', { cls: 'summary-kicker', text: `${tag} · Nhãn dự đoán` }),
      el('div', { cls: `verdict ${labelClass(verdict)}`, text: verdict || '—' }),
      el('div', { cls: 'compare-verdict-source', text: item.label }),
      el('div', { cls: 'compare-verdict-reason', text: (res.reason || []).join(' ') || '—' }),
    );
    summaryGrid.append(box);
  }

  const metrics = [
    { key: 'file_size', label: 'Kích thước tệp', format: (v) => fmtBytes(v) },
    { key: 'entropy', label: 'Entropy toàn tệp (bit/byte)', format: (v) => fmt(v, 3) },
    { key: 'executable_segment_entropy_max', label: 'Entropy segment thực thi max', format: (v) => fmt(v, 3) },
    { key: 'ascii_strings_ge4', label: 'Chuỗi ASCII (≥ 4 ký tự)', format: (v) => fmt(v, 0) },
    { key: 'rodata_high_byte_ratio', label: 'Tỷ lệ byte cao .rodata', format: (v) => (v != null ? `${(v * 100).toFixed(1)}%` : '—') },
    { key: 'instruction_count', label: 'Số lệnh giải mã (.text)', format: (v) => fmt(v, 0) },
    { key: 'decoded_ratio', label: 'Tỷ lệ giải mã .text', format: (v) => (v != null ? `${(v * 100).toFixed(1)}%` : '—') },
    { key: 'conditional_jump_count', label: 'Nhảy có điều kiện', format: (v) => fmt(v, 0) },
    { key: 'indirect_jump_count', label: 'Nhảy gián tiếp', format: (v) => fmt(v, 0) },
    { key: 'max_immediate_compare_values', label: 'Max giá trị CMP / hàm', format: (v) => fmt(v, 0) },
    { key: 'xor_count', label: 'Số lệnh XOR', format: (v) => fmt(v, 0) },
    { key: 'upx_magic', label: 'Chữ ký byte UPX!', format: (v) => fmt(v) },
  ];

  const table = el('table', { cls: 'compare-table' });
  const thead = el('thead');
  const hrow = el('tr');
  hrow.append(
    el('th', { text: 'Đặc trưng đo được' }),
    el('th', { text: 'Bên A' }),
    el('th', { text: 'Bên B' }),
    el('th', { text: 'Chênh lệch (B − A)' }),
  );
  thead.append(hrow);

  const tbody = el('tbody');
  const hashRow = el('tr');
  hashRow.append(
    el('td', { text: 'SHA-256' }),
    el('td', { cls: 'td-num', text: a.sha256 ? `${a.sha256.slice(0, 16)}…` : '—' }),
    el('td', { cls: 'td-num', text: b.sha256 ? `${b.sha256.slice(0, 16)}…` : '—' }),
    el('td', { cls: 'delta-tag', text: a.sha256 && b.sha256 ? (a.sha256 === b.sha256 ? 'Trùng khớp' : 'Khác nhau') : 'Thiếu dữ liệu' }),
  );
  tbody.append(hashRow);

  for (const m of metrics) {
    const va = fa[m.key];
    const vb = fb[m.key];
    const tr = el('tr');
    const tdA = el('td', { cls: 'td-num', text: m.format(va) });
    const tdB = el('td', { cls: 'td-num', text: m.format(vb) });
    let deltaText = '—';

    if (typeof va === 'number' && typeof vb === 'number') {
      const diff = vb - va;
      if (Math.abs(diff) < 1e-9) {
        deltaText = '0';
      } else {
        const sign = diff > 0 ? '+' : '';
        deltaText = m.key.includes('ratio')
          ? `${sign}${(diff * 100).toFixed(1)}%`
          : `${sign}${fmt(diff, Number.isInteger(va) && Number.isInteger(vb) ? 0 : 3)}`;
        tdB.classList.add('diff-changed');
      }
    } else if (va !== vb) {
      deltaText = 'Khác';
      tdB.classList.add('diff-changed');
    }

    tr.append(el('td', { text: m.label }), tdA, tdB, el('td', { cls: 'delta-tag', text: deltaText }));
    tbody.append(tr);
  }
  table.append(thead, tbody);

  const wrap = el('div', { cls: 'table-wrap' });
  wrap.append(table);

  const note = el('p', {
    cls: 'field-note',
    text: 'Lưu ý: Giá trị "—" biểu thị đặc trưng không trích xuất được (ví dụ thiếu .text, .rodata hoặc bảng ký hiệu).',
  });
  note.style.marginTop = '10px';

  out.replaceChildren(
    el('div', { cls: 'panel-head' }),
    summaryGrid,
    wrap,
    note,
  );
  out.firstChild.append(
    el('h2', { cls: 'panel-title', text: 'Kết quả đối chiếu' }),
    el('span', { cls: 'panel-meta', text: `Luật ${a.rule_version || b.rule_version || '—'}` }),
  );
  out.hidden = false;
}

/* ============================================================
   MODAL GIẢI THÍCH BIỂU ĐỒ
   ============================================================ */
const HELP_CONTENT = {
  'help-histogram': {
    title: 'Giải thích biểu đồ phân bố 256 byte',
    body: `
      <p>Biểu đồ đếm số lần xuất hiện của từng giá trị byte từ <code>0x00</code> đến <code>0xFF</code> trong toàn bộ tệp.</p>
      <ul>
        <li><strong>Chương trình Clean:</strong> phân bố lệch rõ rệt (nhiều <code>0x00</code>, mã lệnh phổ biến và vùng ASCII <code>0x41–0x7E</code>).</li>
        <li><strong>Packed (UPX):</strong> phân bố gần phẳng vì dữ liệu đã nén có tính ngẫu nhiên cao.</li>
        <li><strong>Strings XOR:</strong> tỷ lệ byte cao (<code>≥ 0x80</code>) trong <code>.rodata</code> tăng lên so với chuỗi ASCII gốc.</li>
      </ul>
    `,
  },
  'help-entropy': {
    title: 'Giải thích biểu đồ entropy theo cửa sổ',
    body: `
      <p>Entropy Shannon đo độ bất định của byte trong từng đoạn tệp (từ <code>0</code> đến <code>8</code> bit/byte).</p>
      <ul>
        <li><strong>0 – 2:</strong> vùng đệm, nhiều byte lặp (ví dụ padding <code>0x00</code>).</li>
        <li><strong>4 – 6.5:</strong> mã máy x86-64 bình thường.</li>
        <li><strong>&gt; 7:</strong> dữ liệu bị nén hoặc mã hóa (ví dụ segment thực thi của UPX).</li>
      </ul>
    `,
  },
};

function initModals() {
  const backdrop = $('#modal-backdrop');
  const closeBtn = $('#modal-close');

  for (const [id, info] of Object.entries(HELP_CONTENT)) {
    $(`#${id}`)?.addEventListener('click', () => {
      $('#modal-title').textContent = info.title;
      $('#modal-body').innerHTML = info.body;
      backdrop.hidden = false;
      closeBtn.focus();
    });
  }

  closeBtn?.addEventListener('click', () => {
    backdrop.hidden = true;
  });
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) backdrop.hidden = true;
  });
}

/* ============================================================
   KHỞI TẠO
   ============================================================ */
(async function init() {
  initTabs();
  initCompareSides();
  initModals();

  try {
    const [samples, rules] = await Promise.all([api('/api/samples'), api('/api/rules')]);
    state.sampleList = samples;
    state.rules = rules;
    populateSampleSelects(samples);

    if (!samples.length) {
      setStatus('Chưa có mẫu trong bộ dữ liệu. Có thể tải tệp ELF hoặc chạy bước build dữ liệu.', 'error');
    }
  } catch (err) {
    setStatus(`Không tải được danh sách mẫu: ${err.message}`, 'error');
  }
})();
