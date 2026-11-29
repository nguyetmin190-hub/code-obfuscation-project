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
  expand: {
    activeKey: null,
    triggerEl: null,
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
          text: `Mã nhóm mẫu ${s.family} — ${s.variant} (${s.split})`,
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
  const wrap = el('div', { cls: 'sample-meta-list' });
  for (const [k, v] of [
    ['Mã nhóm mẫu:', item.family],
    ['Nhãn mẫu (metadata):', `${item.variant} (${desc})`],
    ['Tập:', item.split],
  ]) {
    const span = el('span', { cls: 'sample-meta-item' });
    span.append(document.createTextNode(`${k} `), el('strong', { text: v }));
    wrap.append(span);
  }
  note.replaceChildren(wrap);
}

/* ============================================================
   TAB 1: ĐẦU VÀO VÀ PHÂN TÍCH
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
  reasonBox.textContent = result.reason && result.reason.length ? result.reason.join('\n') : 'Không có thông tin lý do.';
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
   BIỂU ĐỒ PHÂN BỐ BYTE VÀ ENTROPY
   ============================================================ */
function chartHistogram(values) {
  const svg = $('#histogram');
  const readout = $('#tooltip-histogram');
  svg.replaceChildren();

  if (!values || !values.length) {
    const msg = svgEl('text', { x: 320, y: 95, 'text-anchor': 'middle', fill: '#6b7280', 'font-size': 12 });
    msg.textContent = 'Không có dữ liệu phân bố byte.';
    svg.append(msg);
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
    withTitle(bar, `${hex} (dec ${i}): ${count.toLocaleString('vi-VN')} byte`);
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
    const msg = svgEl('text', { x: 320, y: 95, 'text-anchor': 'middle', fill: '#6b7280', 'font-size': 12 });
    msg.textContent = 'Không có dữ liệu cửa sổ entropy.';
    svg.append(msg);
    if (readout) readout.textContent = 'Không có dữ liệu.';
    return;
  }

  const W = 640, H = 190, PL = 34, PR = 10, PT = 12, PB = 18;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const toY = (ent) => PT + plotH * (1 - Math.min(Math.max(ent, 0), 8) / 8);
  const toX = (i) => PL + (i / Math.max(windows.length - 1, 1)) * plotW;

  // Vùng ngưỡng cao (> 7 bit/byte)
  svg.append(
    svgEl('rect', {
      x: PL,
      y: PT,
      width: plotW,
      height: toY(7) - PT,
      fill: '#fee2e2',
      opacity: '0.5',
    }),
  );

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
  const poly = svgEl('polyline', {
    points: pts,
    fill: 'none',
    stroke: '#0f62fe',
    'stroke-width': 2,
    class: 'entropy-polyline',
  });
  svg.append(poly);

  // Tính độ dài đường gấp khúc để chạy animation vẽ nhẹ 380ms
  const totalLen = typeof poly.getTotalLength === 'function' ? poly.getTotalLength() : 0;
  if (totalLen > 0) {
    poly.style.strokeDasharray = String(totalLen);
    poly.style.strokeDashoffset = String(totalLen);
  }

  windows.forEach((w, i) => {
    const dot = svgEl('circle', {
      cx: toX(i).toFixed(1),
      cy: toY(w.entropy).toFixed(1),
      r: 3,
      fill: w.entropy > 7 ? '#dc2626' : '#0f62fe',
      class: 'entropy-dot',
    });
    withTitle(dot, `Offset +${w.offset} B, cửa sổ ${w.size} B: entropy ${fmt(w.entropy, 3)} bit/byte`);
    dot.addEventListener('mouseenter', () => {
      if (readout) {
        readout.textContent = `Offset +${w.offset.toLocaleString('vi-VN')} B, cửa sổ ${w.size} B: entropy = ${fmt(w.entropy, 3)} bit/byte`;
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
   MỞ RỘNG TOÀN MÀN HÌNH / OVERLAY (KHÔNG NHÂN BẢN ID SVG)
   ============================================================ */
const EXPAND_CONFIG = {
  histogram: {
    title: 'Phân bố 256 giá trị byte',
    slotId: 'histogram-slot',
    contentId: 'histogram-content',
  },
  entropy: {
    title: 'Entropy theo cửa sổ',
    slotId: 'entropy-slot',
    contentId: 'entropy-content',
  },
  cfg: {
    title: 'Đồ thị luồng điều khiển (CFG)',
    slotId: 'cfg-slot',
    contentId: 'cfg-content',
  },
};

function getFocusableIn(container) {
  return [...container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((node) => !node.disabled && node.offsetParent !== null);
}

function openExpand(key, triggerBtn) {
  const cfg = EXPAND_CONFIG[key];
  if (!cfg) return;
  const content = $(`#${cfg.contentId}`);
  const overlay = $('#expand-overlay');
  const body = $('#expand-body');
  if (!content || !overlay || !body) return;

  // Nếu đang mở vùng khác thì trả lại chỗ cũ trước
  if (state.expand.activeKey) closeExpand(false);

  state.expand.activeKey = key;
  state.expand.triggerEl = triggerBtn || null;
  $('#expand-title').textContent = cfg.title;

  // Di chuyển trực tiếp node nội dung thật vào overlay để giữ nguyên id SVG và toàn bộ event
  body.appendChild(content);
  overlay.hidden = false;
  $('#expand-close').focus();
}

function closeExpand(restoreFocus = true) {
  const key = state.expand.activeKey;
  if (!key) return;
  const cfg = EXPAND_CONFIG[key];
  const slot = $(`#${cfg.slotId}`);
  const content = $(`#${cfg.contentId}`);
  if (slot && content) {
    slot.appendChild(content);
  }
  $('#expand-overlay').hidden = true;
  const trigger = state.expand.triggerEl;
  state.expand.activeKey = null;
  state.expand.triggerEl = null;
  if (restoreFocus && trigger && typeof trigger.focus === 'function') {
    trigger.focus();
  }
}

function initExpandOverlay() {
  $$('.btn-expand').forEach((btn) => {
    btn.addEventListener('click', () => {
      openExpand(btn.dataset.expand, btn);
    });
  });

  $('#expand-close')?.addEventListener('click', () => closeExpand(true));

  const overlay = $('#expand-overlay');
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeExpand(true);
  });

  // Đóng bằng Escape và giữ focus (focus trap) bên trong dialog khi đang mở
  document.addEventListener('keydown', (e) => {
    if (!state.expand.activeKey) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeExpand(true);
      return;
    }
    if (e.key === 'Tab') {
      const dialog = overlay.querySelector('.expand-dialog');
      const focusables = getFocusableIn(dialog);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ============================================================
   CFG (CONTROL-FLOW GRAPH) — XẾP TẦNG CÓ HƯỚNG BẰNG DAGRE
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

/**
 * Tìm tập các cạnh vòng lặp (back-edge) bằng DFS từ khối entry đầu tiên.
 */
function detectLoopEdges(blocks, edges) {
  const adj = new Map(blocks.map((b) => [b.id, []]));
  edges.forEach((edge, idx) => {
    if (adj.has(edge.from) && adj.has(edge.to)) {
      adj.get(edge.from).push({ to: edge.to, idx });
    }
  });

  const color = new Map(); // 0: chưa thăm, 1: đang trên stack DFS, 2: đã xong
  const loopEdgeIdx = new Set();

  function dfs(u) {
    color.set(u, 1);
    for (const item of adj.get(u) || []) {
      const c = color.get(item.to) || 0;
      if (c === 1) {
        loopEdgeIdx.add(item.idx);
      } else if (c === 0) {
        dfs(item.to);
      }
    }
    color.set(u, 2);
  }

  for (const b of blocks) {
    if ((color.get(b.id) || 0) === 0) dfs(b.id);
  }
  return loopEdgeIdx;
}

/**
 * Tạo đường cong SVG mượt đi qua chuỗi tọa độ từ dagre.
 */
function buildSmoothPath(points) {
  if (!points || points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}, ${xc.toFixed(1)} ${yc.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Bố trí CFG theo tầng bằng vendored dagre; fallback an toàn nếu thiếu dagre.
 */
function computeLayeredLayout(blocks, edges, loopEdgeIdx, boxW, boxH) {
  const layout = computeLayeredLayoutBase(blocks, edges, loopEdgeIdx, boxW, boxH);
  return window.LabCFGRoute.repair(layout, edges, boxW, boxH);
}

function computeLayeredLayoutBase(blocks, edges, loopEdgeIdx, boxW, boxH) {
  if (window.dagre && window.dagre.graphlib && typeof window.dagre.layout === 'function') {
    const g = new window.dagre.graphlib.Graph({ multigraph: true });
    g.setGraph({ rankdir: 'TB', nodesep: 34, ranksep: 48, marginx: 28, marginy: 28 });
    g.setDefaultEdgeLabel(() => ({}));

    blocks.forEach((b) => g.setNode(b.id, { width: boxW, height: boxH }));
    edges.forEach((e, idx) => {
      // Đảo chiều tạm cạnh vòng lặp trong dagre để giữ khối entry ở trên cùng và tránh xuyên node
      if (loopEdgeIdx.has(idx)) {
        g.setEdge(e.to, e.from, { idx, reversedLoop: true }, `e${idx}`);
      } else {
        g.setEdge(e.from, e.to, { idx, reversedLoop: false }, `e${idx}`);
      }
    });

    window.dagre.layout(g);

    const nodesPos = new Map();
    let maxRight = 0;
    let maxBottom = 0;
    blocks.forEach((b) => {
      const n = g.node(b.id);
      const x = n.x - boxW / 2;
      const y = n.y - boxH / 2;
      nodesPos.set(b.id, { x, y, cx: n.x, cy: n.y });
      maxRight = Math.max(maxRight, x + boxW);
      maxBottom = Math.max(maxBottom, y + boxH);
    });

    const edgePaths = new Map();
    let loopChannel = 0;
    edges.forEach((e, idx) => {
      const isLoop = loopEdgeIdx.has(idx);
      const src = nodesPos.get(e.from);
      const dst = nodesPos.get(e.to);

      if (isLoop && src && dst) {
        // Cạnh vòng lặp đi vòng ra biên phải ngoài các khối để không cắt ngang khối trung gian
        loopChannel += 1;
        const laneX = maxRight + 24 + (loopChannel - 1) * 18;
        const startX = src.x + boxW;
        const startY = src.y + boxH * 0.55;
        const endX = dst.x + boxW;
        const endY = dst.y + boxH * 0.45;
        edgePaths.set(
          idx,
          `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${laneX.toFixed(1)} ${startY.toFixed(1)}, ${laneX.toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        );
        maxRight = Math.max(maxRight, laneX + 16);
      } else {
        const edgeObj = g.edge(e.from, e.to, `e${idx}`);
        if (edgeObj && Array.isArray(edgeObj.points) && edgeObj.points.length >= 2) {
          edgePaths.set(idx, buildSmoothPath(edgeObj.points));
        } else if (src && dst) {
          edgePaths.set(
            idx,
            `M ${src.cx.toFixed(1)} ${(src.y + boxH).toFixed(1)} L ${dst.cx.toFixed(1)} ${dst.y.toFixed(1)}`,
          );
        }
      }
    });

    return {
      nodesPos,
      edgePaths,
      width: Math.max(640, Math.ceil(maxRight + 28)),
      height: Math.max(300, Math.ceil(maxBottom + 28)),
    };
  }

  // Fallback xếp tầng đơn giản theo BFS nếu dagre chưa nạp
  const depth = new Map([[blocks[0]?.id, 0]]);
  const q = blocks.length ? [blocks[0].id] : [];
  while (q.length) {
    const cur = q.shift();
    const d = depth.get(cur) || 0;
    edges.forEach((e) => {
      if (e.from === cur && !depth.has(e.to)) {
        depth.set(e.to, d + 1);
        q.push(e.to);
      }
    });
  }
  const layers = new Map();
  blocks.forEach((b) => {
    const d = depth.get(b.id) ?? 0;
    if (!layers.has(d)) layers.set(d, []);
    layers.get(d).push(b);
  });

  const nodesPos = new Map();
  let maxRight = 640;
  let maxBottom = 300;
  for (const [d, list] of layers.entries()) {
    list.forEach((b, col) => {
      const x = 28 + col * (boxW + 34);
      const y = 28 + d * (boxH + 48);
      nodesPos.set(b.id, { x, y, cx: x + boxW / 2, cy: y + boxH / 2 });
      maxRight = Math.max(maxRight, x + boxW + 28);
      maxBottom = Math.max(maxBottom, y + boxH + 28);
    });
  }
  const edgePaths = new Map();
  edges.forEach((e, idx) => {
    const a = nodesPos.get(e.from);
    const b = nodesPos.get(e.to);
    if (a && b) {
      edgePaths.set(idx, `M ${a.cx} ${a.y + boxH} L ${b.cx} ${b.y}`);
    }
  });
  return { nodesPos, edgePaths, width: maxRight, height: maxBottom };
}

function renderCFG(data) {
  const MAX_BLOCKS = 80;
  const blocks = data.blocks.slice(0, MAX_BLOCKS);
  const shownIds = new Set(blocks.map((b) => b.id));
  const visibleEdges = [];
  let hiddenEdges = 0;

  data.edges.forEach((edge) => {
    if (shownIds.has(edge.from) && shownIds.has(edge.to)) {
      visibleEdges.push(edge);
    } else {
      hiddenEdges += 1;
    }
  });

  const loopEdgeIdx = detectLoopEdges(blocks, visibleEdges);
  const BW = 228;
  const BH = 64;
  const layout = computeLayeredLayout(blocks, visibleEdges, loopEdgeIdx, BW, BH);

  const svg = $('#cfg');
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);
  svg.style.width = `${layout.width}px`;

  const defs = svgEl('defs');
  for (const [id, color] of [
    ['arrow-jump', '#0f62fe'],
    ['arrow-fall', '#6b7280'],
    ['arrow-loop', '#b45309'],
  ]) {
    const marker = svgEl('marker', {
      id,
      viewBox: '0 0 10 10',
      refX: 9,
      refY: 5,
      markerWidth: 6,
      markerHeight: 6,
      orient: 'auto-start-reverse',
    });
    marker.append(svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }));
    defs.append(marker);
  }
  svg.append(defs);

  const edgeNodes = [];
  visibleEdges.forEach((edge, idx) => {
    const d = layout.edgePaths.get(idx);
    if (!d) return;
    const isLoop = loopEdgeIdx.has(idx);
    const kindClass = isLoop ? 'loop' : edge.kind === 'jump' ? 'jump' : 'fallthrough';
    const markerId = isLoop ? 'arrow-loop' : edge.kind === 'jump' ? 'arrow-jump' : 'arrow-fall';
    const kindLabel = isLoop
      ? (edge.kind === 'jump' ? 'Nhảy (vòng lặp)' : 'Tiếp tục (vòng lặp)')
      : (edge.kind === 'jump' ? 'Nhảy' : 'Tiếp tục');

    const path = svgEl('path', {
      d,
      class: `cfg-edge ${kindClass}`,
      'marker-end': `url(#${markerId})`,
      'data-from': edge.from,
      'data-to': edge.to,
    });
    withTitle(path, `${edge.from} -> ${edge.to} (${kindLabel})`);
    edgeNodes.push(path);
    svg.append(path);
  });

  function highlightEdgesForBlock(blockId) {
    edgeNodes.forEach((path) => {
      const from = path.getAttribute('data-from');
      const to = path.getAttribute('data-to');
      path.classList.remove('edge-in', 'edge-out', 'edge-dim');
      if (from === blockId) path.classList.add('edge-out');
      else if (to === blockId) path.classList.add('edge-in');
      else path.classList.add('edge-dim');
    });
  }

  blocks.forEach((block, idx) => {
    const pos = layout.nodesPos.get(block.id);
    if (!pos) return;
    const g = svgEl('g', {
      class: 'cfg-node',
      tabindex: 0,
      role: 'button',
      'aria-label': `Khối ${block.address}, ${block.instructions.length} lệnh`,
    });
    g.append(svgEl('rect', { x: pos.x, y: pos.y, width: BW, height: BH, rx: 4 }));

    const addr = svgEl('text', { x: pos.x + 10, y: pos.y + 19, class: 'cfg-addr' });
    addr.textContent = block.address;

    const count = svgEl('text', { x: pos.x + BW - 10, y: pos.y + 19, 'text-anchor': 'end', class: 'cfg-count' });
    count.textContent = `${block.instructions.length} lệnh`;

    const firstInstr = block.instructions[0] || '';
    const lastInstr = block.instructions.at(-1) || '';
    const preview = firstInstr === lastInstr ? firstInstr : `${firstInstr} ... ${lastInstr}`;
    const instr = svgEl('text', { x: pos.x + 10, y: pos.y + 42, class: 'cfg-instr' });
    instr.textContent = preview.length > 29 ? `${preview.slice(0, 28)}…` : preview;

    g.append(addr, count, instr);

    const activate = () => {
      svg.querySelectorAll('.cfg-node.selected').forEach((n) => n.classList.remove('selected'));
      g.classList.add('selected');
      highlightEdgesForBlock(block.id);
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

  // Cập nhật thanh tóm tắt có cấu trúc, không dùng dấu chấm giữa
  const summaryBar = $('#cfg-summary');
  const items = [
    ['Khối', `${data.blocks.length}`],
    ['Cạnh trực tiếp', `${data.edges.length}`],
    ['Cạnh vòng lặp', `${loopEdgeIdx.size}`],
  ];
  summaryBar.replaceChildren(
    ...items.map(([k, v]) => {
      const span = el('span', { cls: 'cfg-stat-item' });
      span.append(document.createTextNode(`${k}: `), el('strong', { text: v }));
      return span;
    }),
  );

  if (data.unresolved_indirect_edges > 0) {
    summaryBar.append(
      el('span', {
        cls: 'cfg-stat-item cfg-stat-warn',
        text: `Nhảy gián tiếp chưa giải: ${data.unresolved_indirect_edges}`,
      }),
    );
  } else {
    summaryBar.append(
      el('span', { cls: 'cfg-stat-item', text: 'Nhảy gián tiếp chưa giải: 0' }),
    );
  }

  if (data.blocks.length > MAX_BLOCKS || hiddenEdges > 0) {
    summaryBar.append(
      el('span', {
        cls: 'cfg-stat-item cfg-stat-warn',
        text: `Giới hạn hiển thị: ${MAX_BLOCKS}/${data.blocks.length} khối (ẩn ${hiddenEdges} cạnh liên quan)`,
      }),
    );
  }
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
        setSideStatus(side, 'Lỗi: tệp vượt quá 16 MiB.', 'error');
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
      label: `Tệp tải lên: ${file.name} (${fmtBytes(file.size)})`,
      run: () => analyzeUploadedFile(file),
    };
  }

  const sel = $(`#compare-${side}`);
  const sampleId = sel?.value;
  if (!sampleId) throw new Error(`Bên ${side.toUpperCase()}: chưa chọn mẫu có sẵn.`);
  const text = sel.selectedOptions[0]?.textContent || sampleId;
  return {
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

  let inputA;
  let inputB;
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
      el('div', { cls: 'summary-kicker', text: `${tag}: Nhãn dự đoán` }),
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

  const head = el('div', { cls: 'panel-head' });
  head.append(
    el('h2', { cls: 'panel-title', text: 'Kết quả đối chiếu' }),
    el('span', { cls: 'panel-meta', text: `Luật ${a.rule_version || b.rule_version || '—'}` }),
  );

  out.replaceChildren(head, summaryGrid, wrap, note);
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
    if (e.key === 'Escape' && backdrop && !backdrop.hidden) backdrop.hidden = true;
  });
}

/* ============================================================
   KHỞI TẠO
   ============================================================ */
(async function init() {
  initTabs();
  initCompareSides();
  initExpandOverlay();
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
