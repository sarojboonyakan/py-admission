/**
 * ระบบควบคุมหน้าแอดมินรับสมัครนักเรียน ปีการศึกษา 2570 - โรงเรียนภัทรญาณวิทยา
 * อัปเดต:
 * - รองรับรูปถ่ายผู้สมัคร (แสดง/อัปโหลด/เปลี่ยน/ลบรูป และป้ายสถานะในตาราง)
 * - รองรับผังห้องสอบจริง (#bulk-room-list) เช่น "1 (ห้อง 312)"
 * - เพิ่มช่อง houseCode (รหัสประจำบ้าน 11 หลัก) และ createdAt ใน Modal แก้ไข และ CSV
 * - ย่อพรีวิวกระดาษ A4 พอดีจอมือถือ/แท็บเล็ต พร้อมปุ่มสลับซูม 100%
 */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzP17ytiivgnmxrmRcW0Yoc_IedwKfGGvWnBeRZl4JY7xJsKyxlvL2l_ENgs3GBU0kL-g/exec';

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const THAI_SHORT_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

// ตัวแปร state กลางเพื่อให้ไฟล์ print-*.js ทั้ง 5 ไฟล์ทำงานร่วมกันได้ทันที
let state = {
  config: {},
  selectedMenu: null,
  existingRecord: null,
  currentRecordForPrint: null
};

let adminState = {
  token: sessionStorage.getItem('py70_admin_token') || '',
  allRecords: [],
  filteredRecords: [],
  editingRecord: null,
  pendingPhotoBase64: '',
  removePhoto: false
};

let adminPrintZoom100 = false;

function normalizePhoneStr(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function normalizeAdminPhotoUrl(r) {
  if (!r) return '';
  const rawUrl = String(r.photoUrl || '').trim();
  const rawId = String(r.photoFileId || '').trim();

  if (/^data:image\//i.test(rawUrl)) return rawUrl;

  if (rawUrl) {
    const driveMatch = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
                       rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
      return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w400`;
    }
    return rawUrl;
  }

  if (rawId) {
    return `https://drive.google.com/thumbnail?id=${rawId}&sz=w400`;
  }
  return '';
}

// คืนค่าวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD ตามเวลาประเทศไทย (Asia/Bangkok)
function getBangkokTodayYMD() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  } catch (e) {
    return new Date().toISOString().slice(0, 10);
  }
}

// ดึงเฉพาะ YYYY-MM-DD จากฟิลด์ createdAt
function extractRecordYMD(createdAt) {
  const s = String(createdAt || '').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return '';
}

// แปลง YYYY-MM-DD เป็นรูปแบบวันที่ไทย พ.ศ.
function formatThaiDateLabel(ymd, shortMonth = false) {
  if (!ymd) return '-';
  const parts = ymd.split('-');
  if (parts.length !== 3) return ymd;
  const yearBE = parseInt(parts[0], 10) + 543;
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = shortMonth ? THAI_SHORT_MONTHS[monthIdx] : THAI_MONTHS[monthIdx];
  return `${day} ${monthName || ''} ${yearBE}`;
}

function escapeHTML(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  const dateInput = document.getElementById('dash-date-input');
  if (dateInput) {
    dateInput.value = getBangkokTodayYMD();
  }

  // เชื่อมตัวห่อย่อพรีวิว A4 ให้ทำงานอัตโนมัติเมื่อกดสลับเอกสารในแถบพรีวิว
  if (typeof window.openPrintPreview === 'function' && !window._pyOpenPrintPreviewWrapped) {
    const origOpenPrintPreview = window.openPrintPreview;
    window.openPrintPreview = function (docType) {
      adminPrintZoom100 = false;
      const res = origOpenPrintPreview.call(this, docType);
      wrapAndScaleA4Sheets();
      return res;
    };
    window._pyOpenPrintPreviewWrapped = true;
  }

  // รีคำนวณขนาดพรีวิว A4 เมื่อหมุนจอมือถือ/แท็บเล็ตหรือเปลี่ยนขนาดหน้าต่าง
  window.addEventListener('resize', () => {
    const wrapper = document.getElementById('print-wrapper');
    if (wrapper && !wrapper.classList.contains('hidden')) {
      applyA4ScaleOnly();
    }
  });

  if (adminState.token) {
    showDashboardView();
    loadDashboardData();
  } else {
    showLoginView();
  }
});

function showLoading(show, text = 'กำลังเชื่อมต่อฐานข้อมูล...') {
  const el = document.getElementById('loading-overlay');
  document.getElementById('loading-text').textContent = text;
  if (show) {
    el.classList.remove('hidden');
    el.classList.add('flex');
  } else {
    el.classList.add('hidden');
    el.classList.remove('flex');
  }
}

function showLoginView() {
  document.getElementById('view-login').classList.remove('hidden');
  document.getElementById('view-dashboard').classList.add('hidden');
  document.getElementById('btn-logout').classList.add('hidden');
}

function showDashboardView() {
  document.getElementById('view-login').classList.add('hidden');
  document.getElementById('view-dashboard').classList.remove('hidden');
  document.getElementById('btn-logout').classList.remove('hidden');
}

// ================= การย่อ/ขยายพรีวิว A4 พอดีจอมือถือและแท็บเล็ต =================

function wrapAndScaleA4Sheets() {
  const target = document.getElementById('a4-render-target');
  if (!target) return;

  const sheets = target.querySelectorAll('.a4-sheet');
  sheets.forEach(sheet => {
    if (!sheet.parentElement || !sheet.parentElement.classList.contains('a4-scale-inner')) {
      const outer = document.createElement('div');
      outer.className = 'a4-scale-outer';
      const inner = document.createElement('div');
      inner.className = 'a4-scale-inner';
      sheet.parentNode.insertBefore(outer, sheet);
      outer.appendChild(inner);
      inner.appendChild(sheet);
    }
  });

  applyA4ScaleOnly();
}

function applyA4ScaleOnly() {
  const target = document.getElementById('a4-render-target');
  const zoomBtn = document.getElementById('btn-toggle-print-zoom');
  if (!target) return;

  const outers = target.querySelectorAll('.a4-scale-outer');
  if (!outers.length) return;

  const style = window.getComputedStyle(target);
  const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
  const availWidth = Math.max(240, target.clientWidth - padX - 4);
  const baseWidth = 794; // ~210mm ที่ 96 DPI
  const needsScale = availWidth < baseWidth;

  if (zoomBtn) {
    if (needsScale) {
      zoomBtn.classList.remove('hidden');
      zoomBtn.textContent = adminPrintZoom100 ? '📱 ย่อพอดีจอ' : '🔍 ขยาย 100%';
    } else {
      zoomBtn.classList.add('hidden');
      adminPrintZoom100 = false;
    }
  }

  const scale = (needsScale && !adminPrintZoom100) ? (availWidth / baseWidth) : 1;

  outers.forEach(outer => {
    const inner = outer.querySelector('.a4-scale-inner');
    const sheet = outer.querySelector('.a4-sheet');
    if (!inner || !sheet) return;

    const sheetW = sheet.offsetWidth || baseWidth;
    inner.style.width = `${sheetW}px`;
    inner.style.transform = scale < 1 ? `scale(${scale})` : 'none';

    const sheetH = sheet.scrollHeight || Math.round(sheetW * 297 / 210);
    outer.style.width = `${scale < 1 ? Math.floor(sheetW * scale) : sheetW}px`;
    outer.style.height = `${scale < 1 ? Math.ceil(sheetH * scale) : sheetH}px`;
  });
}

function togglePrintPreviewZoom() {
  adminPrintZoom100 = !adminPrintZoom100;
  applyA4ScaleOnly();
}

// ================= การเข้าสู่ระบบ / ออกจากระบบ =================

async function handleAdminLogin(e) {
  e.preventDefault();
  const password = document.getElementById('admin-password-input').value.trim();
  if (!password) return;

  showLoading(true, 'กำลังตรวจสอบรหัสผ่าน...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'adminLogin', password: password })
    });
    const json = await res.json();
    showLoading(false);

    if (json.status === 'SUCCESS' && json.token) {
      adminState.token = json.token;
      sessionStorage.setItem('py70_admin_token', json.token);
      document.getElementById('admin-password-input').value = '';
      showDashboardView();
      loadDashboardData();
    } else {
      alert(json.message || 'รหัสผ่านไม่ถูกต้อง');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการเชื่อมต่อ: ' + err.message);
  }
}

function adminLogout() {
  adminState.token = '';
  adminState.allRecords = [];
  adminState.filteredRecords = [];
  adminState.editingRecord = null;
  adminState.pendingPhotoBase64 = '';
  adminState.removePhoto = false;
  sessionStorage.removeItem('py70_admin_token');
  showLoginView();
}

function handleUnauthorizedResponse(json) {
  if (json && json.status === 'UNAUTHORIZED') {
    closeEditModal();
    adminLogout();
    alert(json.message || 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
    return true;
  }
  return false;
}

// ================= โหลดข้อมูลภาพรวมทั้งหมด =================

async function loadDashboardData() {
  showLoading(true, 'กำลังโหลดข้อมูลผู้สมัครทั้งหมด...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'adminGetDashboard', token: adminState.token })
    });
    const json = await res.json();
    showLoading(false);

    if (handleUnauthorizedResponse(json)) return;

    if (json.status === 'SUCCESS') {
      state.config = json.config || {};
      adminState.allRecords = json.records || [];
      populateDateFilterOptions();
      renderAnalyticsDashboard();
      renderSummaryCards();
      applyApplicantFilters();
      renderConfigEditor();
    } else {
      alert(json.message || 'ไม่สามารถโหลดข้อมูลได้');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการโหลดข้อมูล: ' + err.message);
  }
}

function switchAdminTab(tabName) {
  ['dashboard', 'applicants', 'exam-assign', 'settings'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tabName);
    const btn = document.getElementById(`tab-btn-${t}`);
    if (t === tabName) {
      btn.className = 'tab-btn px-4 py-2 rounded-xl text-sm font-bold bg-pink-600 text-white cursor-pointer';
    } else {
      btn.className = 'tab-btn px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 cursor-pointer';
    }
  });
}

// ================= TAB 1: แดชบอร์ดสรุปยอด (รายวัน & สะสม) =================

function onDashDateModeChange() {
  const mode = document.getElementById('dash-date-mode').value;
  const pickerWrap = document.getElementById('dash-date-picker-wrap');
  pickerWrap.classList.toggle('hidden', mode !== 'CUSTOM');
  if (mode === 'CUSTOM' && !document.getElementById('dash-date-input').value) {
    document.getElementById('dash-date-input').value = getBangkokTodayYMD();
  }
  renderAnalyticsDashboard();
}

function getDashboardTargetDateYMD() {
  const mode = document.getElementById('dash-date-mode').value;
  if (mode === 'TODAY') return getBangkokTodayYMD();
  if (mode === 'CUSTOM') return document.getElementById('dash-date-input').value || getBangkokTodayYMD();
  return 'ALL';
}

function filterRecordsByRoundKey(records, roundFilter) {
  if (!roundFilter || roundFilter === 'ALL') return records;
  const [fRound, fSub] = roundFilter.split('|');
  return records.filter(r => {
    if (r.round !== fRound) return false;
    if (fSub && (r.subType || 'ทั่วไป') !== fSub) return false;
    return true;
  });
}

function renderAnalyticsDashboard() {
  const all = adminState.allRecords;
  const mode = document.getElementById('dash-date-mode').value;
  const targetYMD = getDashboardTargetDateYMD();
  const roundFilter = document.getElementById('dash-round-filter').value;

  const dateScopedAllRounds = (targetYMD === 'ALL')
    ? all
    : all.filter(r => extractRecordYMD(r.createdAt) === targetYMD);

  const scopedRecords = filterRecordsByRoundKey(dateScopedAllRounds, roundFilter);
  const cumulativeRoundRecords = filterRecordsByRoundKey(all, roundFilter);

  const banner = document.getElementById('dash-period-banner');
  let periodTitle = '';
  if (mode === 'TODAY') {
    periodTitle = `📅 สรุปข้อมูลประจำวันนี้ (${formatThaiDateLabel(targetYMD)})`;
  } else if (mode === 'CUSTOM') {
    periodTitle = `🗓️ สรุปข้อมูลประจำวันที่ ${formatThaiDateLabel(targetYMD)}`;
  } else {
    periodTitle = `📊 สรุปยอดสะสมทั้งหมดตั้งแต่เปิดรับสมัคร`;
  }
  banner.innerHTML = `
    <div class="font-bold">${periodTitle}</div>
    <div class="text-xs text-pink-800">
      พบผู้สมัครตามเงื่อนไขนี้ <strong>${scopedRecords.length.toLocaleString()}</strong> คน
      ${targetYMD !== 'ALL' ? `(จากยอดสะสมทั้งหมด ${cumulativeRoundRecords.length.toLocaleString()} คน)` : ''}
    </div>
  `;

  const countByType = (arr) => ({
    total: arr.length,
    m4Quota: arr.filter(r => r.round === 'M4_Quota').length,
    m4Gen: arr.filter(r => r.round === 'M4_General' && r.subType !== 'เงื่อนไขพิเศษ').length,
    m4Spec: arr.filter(r => r.round === 'M4_General' && r.subType === 'เงื่อนไขพิเศษ').length,
    m1Gen: arr.filter(r => r.round === 'M1_General' && r.subType !== 'เงื่อนไขพิเศษ').length,
    m1Spec: arr.filter(r => r.round === 'M1_General' && r.subType === 'เงื่อนไขพิเศษ').length
  });

  const periodCounts = countByType(dateScopedAllRounds);
  const totalCounts = countByType(all);

  const cardSpecs = [
    { key: 'total', label: 'รวมทุกประเภท', color: 'border-pink-300 bg-pink-50 text-pink-950' },
    { key: 'm4Quota', label: 'ม.4 โควตา (ม.3 เดิม)', color: 'border-indigo-200 bg-indigo-50 text-indigo-950' },
    { key: 'm4Gen', label: 'ม.4 ประเภททั่วไป', color: 'border-sky-200 bg-sky-50 text-sky-950' },
    { key: 'm4Spec', label: 'ม.4 เงื่อนไขพิเศษ', color: 'border-amber-200 bg-amber-50 text-amber-950' },
    { key: 'm1Gen', label: 'ม.1 ประเภททั่วไป', color: 'border-emerald-200 bg-emerald-50 text-emerald-950' },
    { key: 'm1Spec', label: 'ม.1 เงื่อนไขพิเศษ', color: 'border-purple-200 bg-purple-50 text-purple-950' }
  ];

  document.getElementById('dash-summary-cards').innerHTML = cardSpecs.map(c => {
    const pVal = periodCounts[c.key];
    const tVal = totalCounts[c.key];
    const subLine = (targetYMD === 'ALL')
      ? `<div class="text-[11px] opacity-75 mt-1">ยอดสะสมทั้งหมด</div>`
      : `<div class="text-[11px] opacity-80 mt-1">สะสมรวม: <strong>${tVal.toLocaleString()}</strong> คน</div>`;
    return `
      <div class="p-3.5 rounded-2xl border ${c.color} shadow-sm">
        <div class="text-xs font-semibold opacity-85">${c.label}</div>
        <div class="text-2xl font-bold mt-1">${pVal.toLocaleString()} <span class="text-xs font-normal">คน</span></div>
        ${subLine}
      </div>
    `;
  }).join('');

  const docPassed = scopedRecords.filter(r => String(r.docChecklist || '').includes('ผ่านการตรวจสอบครบถ้วน')).length;
  const docPending = scopedRecords.length - docPassed;
  const hasOfficial = scopedRecords.filter(r => String(r.officialNo || '').trim() !== '').length;
  const noOfficial = scopedRecords.length - hasOfficial;

  document.getElementById('dash-status-cards').innerHTML = `
    <div class="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
      <div>
        <div class="text-xs text-slate-500 font-semibold">ตรวจเอกสารผ่านแล้ว</div>
        <div class="text-lg font-bold text-emerald-700">${docPassed.toLocaleString()} คน</div>
      </div>
      <span class="text-xl">✅</span>
    </div>
    <div class="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
      <div>
        <div class="text-xs text-slate-500 font-semibold">รอตรวจเอกสารหลักฐาน</div>
        <div class="text-lg font-bold text-amber-600">${docPending.toLocaleString()} คน</div>
      </div>
      <span class="text-xl">⏳</span>
    </div>
    <div class="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
      <div>
        <div class="text-xs text-slate-500 font-semibold">ออกเลขประจำตัวสอบแล้ว</div>
        <div class="text-lg font-bold text-sky-700">${hasOfficial.toLocaleString()} คน</div>
      </div>
      <span class="text-xl">🎫</span>
    </div>
    <div class="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
      <div>
        <div class="text-xs text-slate-500 font-semibold">ยังไม่ออกเลขสอบ</div>
        <div class="text-lg font-bold text-slate-600">${noOfficial.toLocaleString()} คน</div>
      </div>
      <span class="text-xl">📝</span>
    </div>
  `;

  renderDashboardPlans(scopedRecords);
  renderDashboardSchools(scopedRecords, cumulativeRoundRecords);
  renderDashboardDailyTable(targetYMD);
}

function renderDashboardPlans(scopedRecords) {
  const container = document.getElementById('dash-plans-container');
  const areaBox = document.getElementById('dash-service-area-box');

  if (!scopedRecords.length) {
    container.innerHTML = `<div class="py-8 text-center text-sm text-slate-400">ไม่มีข้อมูลผู้สมัครในช่วงเวลาหรือรอบที่เลือก</div>`;
    areaBox.classList.add('hidden');
    return;
  }

  const planMap = {};
  scopedRecords.forEach(r => {
    const levelLabel = r.round === 'M1_General' ? '[ม.1]' : '[ม.4]';
    const rawPlan = String(r.plan1 || 'ไม่ระบุแผนการเรียน').trim();
    const key = `${levelLabel} ${rawPlan}`;
    planMap[key] = (planMap[key] || 0) + 1;
  });

  const sortedPlans = Object.entries(planMap).sort((a, b) => b[1] - a[1]);
  const total = scopedRecords.length;

  container.innerHTML = sortedPlans.map(([planName, count]) => {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return `
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-700">${escapeHTML(planName)}</span>
          <span class="font-bold text-pink-800">${count.toLocaleString()} คน <span class="text-slate-400 font-normal">(${pct}%)</span></span>
        </div>
        <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-pink-600 to-sky-600 rounded-full" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const m1Records = scopedRecords.filter(r => r.round === 'M1_General');
  if (m1Records.length > 0) {
    const inArea = m1Records.filter(r => r.serviceArea === 'IN_AREA').length;
    const outArea = m1Records.filter(r => r.serviceArea === 'OUT_AREA').length;
    areaBox.classList.remove('hidden');
    areaBox.innerHTML = `
      <div class="text-xs font-bold text-slate-700 mb-2">📍 สัดส่วนเขตพื้นที่บริการ (เฉพาะผู้สมัครชั้น ม.1 จำนวน ${m1Records.length} คน)</div>
      <div class="grid grid-cols-2 gap-2 text-xs">
        <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
          <span class="text-emerald-900 font-semibold">ในเขตพื้นที่บริการ</span>
          <strong class="text-emerald-800 text-sm">${inArea} คน</strong>
        </div>
        <div class="p-2.5 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between">
          <span class="text-sky-900 font-semibold">นอกเขตพื้นที่บริการ</span>
          <strong class="text-sky-800 text-sm">${outArea} คน</strong>
        </div>
      </div>
    `;
  } else {
    areaBox.classList.add('hidden');
  }
}

function renderDashboardSchools(scopedRecords, cumulativeRoundRecords) {
  const tbody = document.getElementById('dash-schools-tbody');
  const badge = document.getElementById('dash-school-count-badge');

  const cumMap = {};
  cumulativeRoundRecords.forEach(r => {
    const name = String(r.oldSchool || 'ไม่ระบุโรงเรียนเดิม').trim();
    cumMap[name] = (cumMap[name] || 0) + 1;
  });

  const scopedMap = {};
  const provMap = {};
  scopedRecords.forEach(r => {
    const name = String(r.oldSchool || 'ไม่ระบุโรงเรียนเดิม').trim();
    scopedMap[name] = (scopedMap[name] || 0) + 1;
    if (r.oldSchoolProvince && !provMap[name]) {
      provMap[name] = String(r.oldSchoolProvince).trim();
    }
  });

  const sortedSchools = Object.entries(scopedMap).sort((a, b) => b[1] - a[1]);
  badge.textContent = `${sortedSchools.length.toLocaleString()} โรงเรียน`;

  if (!sortedSchools.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="py-8 text-center text-slate-400 text-xs">ไม่มีข้อมูลโรงเรียนเดิมในช่วงเวลาที่เลือก</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = sortedSchools.map(([schoolName, count], idx) => {
    const prov = provMap[schoolName] ? `<span class="text-[11px] text-slate-400 ml-1">(${escapeHTML(provMap[schoolName])})</span>` : '';
    const cumCount = cumMap[schoolName] || count;
    return `
      <tr class="hover:bg-pink-50/60 transition cursor-pointer" data-school="${escapeHTML(schoolName)}" onclick="jumpToSchoolApplicants(this.getAttribute('data-school'))">
        <td class="py-2 px-3 text-center text-xs font-bold text-slate-500">${idx + 1}</td>
        <td class="py-2 px-3 text-xs font-semibold text-slate-800 hover:text-pink-700">
          ${escapeHTML(schoolName)}${prov}
        </td>
        <td class="py-2 px-3 text-right text-xs font-bold text-pink-700">${count.toLocaleString()} คน</td>
        <td class="py-2 px-3 text-right text-xs text-slate-600">${cumCount.toLocaleString()} คน</td>
      </tr>
    `;
  }).join('');
}

function renderDashboardDailyTable(selectedYMD) {
  const tbody = document.getElementById('dash-daily-tbody');
  const all = adminState.allRecords;

  if (!all.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400 text-xs">ยังไม่มีข้อมูลการสมัครในระบบ</td></tr>`;
    return;
  }

  const dailyMap = {};
  all.forEach(r => {
    const ymd = extractRecordYMD(r.createdAt) || 'ไม่ระบุวันที่';
    if (!dailyMap[ymd]) {
      dailyMap[ymd] = { m4Quota: 0, m4Gen: 0, m4Spec: 0, m1Gen: 0, m1Spec: 0, total: 0 };
    }
    if (r.round === 'M4_Quota') dailyMap[ymd].m4Quota++;
    else if (r.round === 'M4_General' && r.subType !== 'เงื่อนไขพิเศษ') dailyMap[ymd].m4Gen++;
    else if (r.round === 'M4_General' && r.subType === 'เงื่อนไขพิเศษ') dailyMap[ymd].m4Spec++;
    else if (r.round === 'M1_General' && r.subType !== 'เงื่อนไขพิเศษ') dailyMap[ymd].m1Gen++;
    else if (r.round === 'M1_General' && r.subType === 'เงื่อนไขพิเศษ') dailyMap[ymd].m1Spec++;
    dailyMap[ymd].total++;
  });

  const ascDates = Object.keys(dailyMap).sort();
  let runningTotal = 0;
  const rowsWithCum = ascDates.map(ymd => {
    runningTotal += dailyMap[ymd].total;
    return { ymd, ...dailyMap[ymd], cumulative: runningTotal };
  }).reverse();

  const todayYMD = getBangkokTodayYMD();

  tbody.innerHTML = rowsWithCum.map(row => {
    const isSelected = row.ymd === selectedYMD;
    const isToday = row.ymd === todayYMD;
    const dateText = row.ymd === 'ไม่ระบุวันที่' ? row.ymd : formatThaiDateLabel(row.ymd, false);
    return `
      <tr onclick="selectDashboardDate('${row.ymd}')" class="cursor-pointer transition ${isSelected ? 'bg-pink-50 font-semibold' : 'hover:bg-slate-50'}">
        <td class="py-2.5 px-3 text-xs text-slate-800">
          ${dateText}
          ${isToday ? '<span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-600 text-white">วันนี้</span>' : ''}
        </td>
        <td class="py-2.5 px-3 text-right text-xs text-slate-700">${row.m4Quota.toLocaleString()}</td>
        <td class="py-2.5 px-3 text-right text-xs text-slate-700">${row.m4Gen.toLocaleString()}</td>
        <td class="py-2.5 px-3 text-right text-xs text-slate-700">${row.m4Spec.toLocaleString()}</td>
        <td class="py-2.5 px-3 text-right text-xs text-slate-700">${row.m1Gen.toLocaleString()}</td>
        <td class="py-2.5 px-3 text-right text-xs text-slate-700">${row.m1Spec.toLocaleString()}</td>
        <td class="py-2.5 px-3 text-right text-xs font-bold text-pink-700">+${row.total.toLocaleString()}</td>
        <td class="py-2.5 px-3 text-right text-xs font-bold text-slate-900">${row.cumulative.toLocaleString()}</td>
      </tr>
    `;
  }).join('');
}

function selectDashboardDate(ymd) {
  if (!ymd || ymd === 'ไม่ระบุวันที่') return;
  const todayYMD = getBangkokTodayYMD();
  if (ymd === todayYMD) {
    document.getElementById('dash-date-mode').value = 'TODAY';
    document.getElementById('dash-date-picker-wrap').classList.add('hidden');
  } else {
    document.getElementById('dash-date-mode').value = 'CUSTOM';
    document.getElementById('dash-date-picker-wrap').classList.remove('hidden');
    document.getElementById('dash-date-input').value = ymd;
  }
  renderAnalyticsDashboard();
}

function jumpToSchoolApplicants(schoolName) {
  switchAdminTab('applicants');
  document.getElementById('filter-search').value = schoolName || '';
  const targetYMD = getDashboardTargetDateYMD();
  const dateSelect = document.getElementById('filter-date');
  if (targetYMD !== 'ALL' && Array.from(dateSelect.options).some(o => o.value === targetYMD)) {
    dateSelect.value = targetYMD;
  } else {
    dateSelect.value = 'ALL';
  }
  applyApplicantFilters();
}

async function copyLineSummaryReport() {
  const all = adminState.allRecords;
  const mode = document.getElementById('dash-date-mode').value;
  const targetYMD = getDashboardTargetDateYMD();
  const dateScoped = (targetYMD === 'ALL')
    ? all
    : all.filter(r => extractRecordYMD(r.createdAt) === targetYMD);

  const countSet = (arr) => ({
    total: arr.length,
    m4Quota: arr.filter(r => r.round === 'M4_Quota').length,
    m4Gen: arr.filter(r => r.round === 'M4_General' && r.subType !== 'เงื่อนไขพิเศษ').length,
    m4Spec: arr.filter(r => r.round === 'M4_General' && r.subType === 'เงื่อนไขพิเศษ').length,
    m1Gen: arr.filter(r => r.round === 'M1_General' && r.subType !== 'เงื่อนไขพิเศษ').length,
    m1Spec: arr.filter(r => r.round === 'M1_General' && r.subType === 'เงื่อนไขพิเศษ').length
  });

  const p = countSet(dateScoped);
  const t = countSet(all);
  const docPassed = all.filter(r => String(r.docChecklist || '').includes('ผ่านการตรวจสอบครบถ้วน')).length;

  const schoolMap = {};
  dateScoped.forEach(r => {
    const s = String(r.oldSchool || 'ไม่ระบุโรงเรียนเดิม').trim();
    schoolMap[s] = (schoolMap[s] || 0) + 1;
  });
  const topSchools = Object.entries(schoolMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, cnt], idx) => `  ${idx + 1}. ${name} (${cnt} คน)`)
    .join('\n');

  const headerDateText = (targetYMD === 'ALL')
    ? `ยอดสะสมถึงวันที่ ${formatThaiDateLabel(getBangkokTodayYMD())}`
    : `ประจำวันที่ ${formatThaiDateLabel(targetYMD)}${mode === 'TODAY' ? ' (วันนี้)' : ''}`;

  const lines = [
    `📊 รายงานสรุปยอดรับสมัครนักเรียน ปีการศึกษา 2570`,
    `โรงเรียนภัทรญาณวิทยา`,
    `📅 ${headerDateText}`,
    `--------------------------------`,
    targetYMD !== 'ALL'
      ? `🔹 ยอดสมัครเพิ่มในวันนี้: ${p.total} คน\n  • ม.4 โควตา (ม.3 เดิม): ${p.m4Quota} คน\n  • ม.4 ประเภททั่วไป: ${p.m4Gen} คน\n  • ม.4 เงื่อนไขพิเศษ: ${p.m4Spec} คน\n  • ม.1 ประเภททั่วไป: ${p.m1Gen} คน\n  • ม.1 เงื่อนไขพิเศษ: ${p.m1Spec} คน\n--------------------------------`
      : null,
    `📌 ยอดสมัครสะสมรวมทั้งหมด: ${t.total} คน`,
    `  • ม.4 โควตา (ม.3 เดิม): ${t.m4Quota} คน`,
    `  • ม.4 ประเภททั่วไป: ${t.m4Gen} คน`,
    `  • ม.4 เงื่อนไขพิเศษ: ${t.m4Spec} คน`,
    `  • ม.1 ประเภททั่วไป: ${t.m1Gen} คน`,
    `  • ม.1 เงื่อนไขพิเศษ: ${t.m1Spec} คน`,
    `✅ ตรวจหลักฐานผ่านแล้ว: ${docPassed} / ${t.total} คน`,
    topSchools ? `--------------------------------\n🏫 โรงเรียนเดิมที่สมัครเข้ามา (${targetYMD === 'ALL' ? 'สูงสุด 5 อันดับ' : 'วันนี้'}):\n${topSchools}` : null
  ].filter(Boolean);

  const text = lines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    const btn = document.getElementById('btn-copy-line-summary');
    const orig = btn.innerHTML;
    btn.innerHTML = '✅ คัดลอกข้อความเรียบร้อยแล้ว!';
    setTimeout(() => { btn.innerHTML = orig; }, 2200);
  } catch (err) {
    prompt('คัดลอกข้อความสรุปยอดด้านล่างนี้เพื่อส่งใน LINE:', text);
  }
}

// ================= การ์ดสรุปยอด & ตารางผู้สมัคร (TAB 2) =================

function populateDateFilterOptions() {
  const dateSelect = document.getElementById('filter-date');
  if (!dateSelect) return;
  const currentVal = dateSelect.value;
  const uniqueDates = Array.from(new Set(
    adminState.allRecords.map(r => extractRecordYMD(r.createdAt)).filter(Boolean)
  )).sort().reverse();

  const todayYMD = getBangkokTodayYMD();
  dateSelect.innerHTML = `<option value="ALL">ทุกวันที่ (${uniqueDates.length} วัน)</option>` +
    uniqueDates.map(ymd => {
      const tag = ymd === todayYMD ? ' [วันนี้]' : '';
      return `<option value="${ymd}">${formatThaiDateLabel(ymd, true)}${tag}</option>`;
    }).join('');

  if (Array.from(dateSelect.options).some(o => o.value === currentVal)) {
    dateSelect.value = currentVal;
  }
}

function resetApplicantFilters() {
  document.getElementById('filter-search').value = '';
  document.getElementById('filter-round').value = 'ALL';
  document.getElementById('filter-date').value = 'ALL';
  document.getElementById('filter-status').value = 'ALL';
  applyApplicantFilters();
}

function renderSummaryCards() {
  const recs = adminState.allRecords;
  const counts = {
    total: recs.length,
    m4Quota: recs.filter(r => r.round === 'M4_Quota').length,
    m4Gen: recs.filter(r => r.round === 'M4_General' && r.subType !== 'เงื่อนไขพิเศษ').length,
    m4Spec: recs.filter(r => r.round === 'M4_General' && r.subType === 'เงื่อนไขพิเศษ').length,
    m1Gen: recs.filter(r => r.round === 'M1_General' && r.subType !== 'เงื่อนไขพิเศษ').length,
    m1Spec: recs.filter(r => r.round === 'M1_General' && r.subType === 'เงื่อนไขพิเศษ').length
  };

  const items = [
    { label: 'ยอดสมัครรวมทั้งหมด', val: counts.total, color: 'border-pink-300 bg-pink-50 text-pink-900' },
    { label: 'ม.4 โควตา (ม.3 เดิม)', val: counts.m4Quota, color: 'border-indigo-200 bg-indigo-50 text-indigo-900' },
    { label: 'ม.4 ประเภททั่วไป', val: counts.m4Gen, color: 'border-sky-200 bg-sky-50 text-sky-900' },
    { label: 'ม.4 เงื่อนไขพิเศษ', val: counts.m4Spec, color: 'border-amber-200 bg-amber-50 text-amber-900' },
    { label: 'ม.1 ประเภททั่วไป', val: counts.m1Gen, color: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
    { label: 'ม.1 เงื่อนไขพิเศษ', val: counts.m1Spec, color: 'border-purple-200 bg-purple-50 text-purple-900' }
  ];

  const container = document.getElementById('summary-cards');
  container.innerHTML = items.map(it => `
    <div class="p-3.5 rounded-2xl border ${it.color} shadow-sm">
      <div class="text-xs font-semibold opacity-80">${it.label}</div>
      <div class="text-2xl font-bold mt-1">${it.val.toLocaleString()} <span class="text-xs font-normal">คน</span></div>
    </div>
  `).join('');
}

function getRoundBadgeHTML(r) {
  if (r.round === 'M4_Quota') {
    return '<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">ม.4 โควตา</span>';
  }
  if (r.round === 'M4_General') {
    const isSpec = r.subType === 'เงื่อนไขพิเศษ';
    return `<span class="px-2 py-0.5 rounded-full text-xs font-bold ${isSpec ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}">ม.4 ${escapeHTML(r.subType || 'ทั่วไป')}</span>`;
  }
  const isSpec = r.subType === 'เงื่อนไขพิเศษ';
  return `<span class="px-2 py-0.5 rounded-full text-xs font-bold ${isSpec ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'}">ม.1 ${escapeHTML(r.subType || 'ทั่วไป')}</span>`;
}

function applyApplicantFilters() {
  const q = (document.getElementById('filter-search').value || '').trim().toLowerCase();
  const roundFilter = document.getElementById('filter-round').value;
  const dateFilter = document.getElementById('filter-date').value;
  const statusFilter = document.getElementById('filter-status').value;

  const filtered = adminState.allRecords.filter(r => {
    if (roundFilter !== 'ALL') {
      const [fRound, fSub] = roundFilter.split('|');
      if (r.round !== fRound) return false;
      if (fSub && (r.subType || 'ทั่วไป') !== fSub) return false;
    }

    if (dateFilter !== 'ALL') {
      if (extractRecordYMD(r.createdAt) !== dateFilter) return false;
    }

    if (statusFilter === 'HAS_OFFICIAL' && !r.officialNo) return false;
    if (statusFilter === 'NO_OFFICIAL' && r.officialNo) return false;
    const docPassed = String(r.docChecklist || '').includes('ผ่านการตรวจสอบครบถ้วน');
    if (statusFilter === 'DOC_PASSED' && !docPassed) return false;
    if (statusFilter === 'DOC_PENDING' && docPassed) return false;

    if (q) {
      const fullWithPrefix = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`;
      const fullNoPrefix = `${r.firstName || ''} ${r.lastName || ''}`;
      const guardianFull = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`;
      const hay = [
        r.appNo, r.officialNo, r.examRoom, r.idNumber, r.oldStudentId, r.houseCode,
        fullWithPrefix, fullNoPrefix, r.nickName,
        r.oldSchool, r.oldSchoolProvince,
        r.plan1, r.plan2, r.plan3, r.plan4, r.plan5,
        r.phone, guardianFull, r.guardianPhone, r.createdAt
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  adminState.filteredRecords = filtered;
  document.getElementById('filtered-count').textContent = filtered.length.toLocaleString();
  document.getElementById('total-count').textContent = adminState.allRecords.length.toLocaleString();
  renderApplicantsTable(filtered);
}

function renderApplicantsTable(list) {
  const tbody = document.getElementById('applicants-tbody');
  if (!list.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-10 text-center text-slate-400">ไม่พบข้อมูลผู้สมัครตามเงื่อนไขที่ค้นหา</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = list.map((r, idx) => {
    const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
    const docPassed = String(r.docChecklist || '').includes('ผ่านการตรวจสอบครบถ้วน');
    const createdYMD = extractRecordYMD(r.createdAt);
    const createdBadge = createdYMD ? `<span class="text-[11px] text-slate-400 ml-1">• สมัคร ${formatThaiDateLabel(createdYMD, true)}</span>` : '';
    const hasPhoto = Boolean(normalizeAdminPhotoUrl(r));
    const photoBadge = hasPhoto
      ? `<span class="ml-1.5 inline-block px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-semibold">📷 มีรูป</span>`
      : '';
    const examInfo = r.officialNo
      ? `<div class="font-bold text-pink-800">${escapeHTML(r.officialNo)}</div><div class="text-xs text-slate-500">${escapeHTML(r.examRoom || '-')} ${r.examSeatNo ? `(ที่นั่ง ${escapeHTML(r.examSeatNo)})` : ''}</div>`
      : `<span class="text-xs text-slate-400 italic">ยังไม่ออกเลขสอบ</span>`;

    return `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2.5 px-3 text-center font-bold text-slate-600">${escapeHTML(r.appNo || '-')}</td>
        <td class="py-2.5 px-3">${examInfo}</td>
        <td class="py-2.5 px-3">
          <div class="font-bold text-slate-800">${escapeHTML(fullName)}${photoBadge}</div>
          <div class="text-xs text-slate-500">เลขบัตร: ${escapeHTML(r.idNumber || '-')} | โทร: ${escapeHTML(r.phone || '-')}${createdBadge}</div>
        </td>
        <td class="py-2.5 px-3">${getRoundBadgeHTML(r)}</td>
        <td class="py-2.5 px-3">
          <div class="text-xs font-semibold text-slate-700">${escapeHTML(r.plan1 || '-')}</div>
          <div class="text-xs text-slate-500">${escapeHTML(r.oldSchool || '-')}</div>
        </td>
        <td class="py-2.5 px-3 text-center">
          ${docPassed
            ? '<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">✓ ตรวจแล้ว</span>'
            : '<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">รอตรวจ</span>'}
        </td>
        <td class="py-2.5 px-3">
          <div class="flex flex-wrap items-center justify-center gap-1">
            <button type="button" onclick="openEditModalByIndex(${idx})" class="px-2.5 py-1 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold cursor-pointer" title="แก้ไขข้อมูล / ออกเลขสอบ">
              ✏️ แก้ไข
            </button>
            <button type="button" onclick="adminPrintDoc(${idx}, 'application')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer" title="พิมพ์ใบสมัคร">
              ใบสมัคร
            </button>
            <button type="button" onclick="adminPrintDoc(${idx}, 'examCard')" class="px-2 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-semibold cursor-pointer" title="พิมพ์บัตรประจำตัวสอบ">
              บัตรสอบ
            </button>
            <button type="button" onclick="adminPrintDoc(${idx}, 'enrollment')" class="px-2 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-semibold cursor-pointer" title="พิมพ์ชุดมอบตัว 4 แผ่น">
              มอบตัว
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// ================= สั่งพิมพ์เอกสาร (รายคน & ยกห้อง) =================

function setBatchPreviewButtonsVisible(visible) {
  ['btn-preview-app', 'btn-preview-card', 'btn-preview-enroll'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !visible);
  });
}

function adminPrintDoc(filteredIndex, docType) {
  const rec = adminState.filteredRecords[filteredIndex];
  if (!rec) return;
  state.currentRecordForPrint = rec;
  state.existingRecord = rec;
  state.selectedMenu = { key: rec.round, subType: rec.subType || 'ทั่วไป' };
  adminPrintZoom100 = false;
  setBatchPreviewButtonsVisible(true);
  openPrintPreview(docType);
  // กันกรณี print.js เดิมยังไม่เรียก wrapAndScaleA4Sheets()
  wrapAndScaleA4Sheets();
}

function printBatchExamCardsFiltered() {
  const list = adminState.filteredRecords;
  if (!list.length) {
    alert('ไม่มีรายชื่อผู้สมัครสำหรับสั่งพิมพ์');
    return;
  }
  if (list.length > 60 && !confirm(`คุณกำลังจะสั่งพิมพ์บัตรสอบจำนวน ${list.length} คนพร้อมกัน ต้องการดำเนินการต่อหรือไม่?`)) {
    return;
  }
  const target = document.getElementById('a4-render-target');
  target.innerHTML = list.map(r => {
    state.selectedMenu = { key: r.round, subType: r.subType || 'ทั่วไป' };
    return renderExamCardHTML(r);
  }).join('');
  adminPrintZoom100 = false;
  setBatchPreviewButtonsVisible(false);
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('print-wrapper').classList.remove('hidden');
  wrapAndScaleA4Sheets();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= จัดการรูปถ่ายผู้สมัครใน Modal แก้ไข =================

function updateAdminPhotoUI(previewSrc, statusText, showRemoveBtn) {
  const img = document.getElementById('ed-photo-preview');
  const placeholder = document.getElementById('ed-photo-placeholder');
  const removeBtn = document.getElementById('ed-btn-remove-photo');
  const statusEl = document.getElementById('ed-photo-status');

  if (statusEl) statusEl.textContent = statusText || '';

  if (img && placeholder) {
    if (previewSrc) {
      img.onerror = () => {
        img.classList.add('hidden');
        placeholder.classList.remove('hidden');
        if (statusEl) statusEl.textContent = 'โหลดรูปไม่สำเร็จ';
      };
      img.src = previewSrc;
      img.classList.remove('hidden');
      placeholder.classList.add('hidden');
    } else {
      img.onerror = null;
      img.src = '';
      img.classList.add('hidden');
      placeholder.classList.remove('hidden');
    }
  }

  if (removeBtn) {
    removeBtn.classList.toggle('hidden', !showRemoveBtn);
  }
}

function compressPhotoFileToJpeg(file, maxWidth = 600, maxHeight = 800, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์นี้ไม่ใช่รูปภาพที่ใช้งานได้'));
      img.onload = () => {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        const ratio = Math.min(maxWidth / w, maxHeight / h, 1);
        const tw = Math.max(1, Math.round(w * ratio));
        const th = Math.max(1, Math.round(h * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tw, th);
        ctx.drawImage(img, 0, 0, tw, th);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleAdminPhotoSelect(event) {
  const input = event.target;
  const file = input && input.files && input.files[0];
  if (!file) return;

  if (!file.type || !file.type.startsWith('image/')) {
    alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WebP)');
    input.value = '';
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    alert('ขนาดไฟล์รูปภาพใหญ่เกินไป (กรุณาไม่เกิน 15 MB)');
    input.value = '';
    return;
  }

  try {
    const compressedDataUrl = await compressPhotoFileToJpeg(file, 600, 800, 0.82);
    adminState.pendingPhotoBase64 = compressedDataUrl;
    adminState.removePhoto = false;
    updateAdminPhotoUI(compressedDataUrl, 'รูปใหม่พร้อมบันทึก', true);
  } catch (err) {
    alert(err.message || 'ไม่สามารถย่อขนาดรูปภาพได้');
  } finally {
    input.value = '';
  }
}

function markAdminRemovePhoto() {
  const orig = adminState.editingRecord;
  const hadExistingPhoto = Boolean(normalizeAdminPhotoUrl(orig));

  adminState.pendingPhotoBase64 = '';
  if (hadExistingPhoto) {
    adminState.removePhoto = true;
    updateAdminPhotoUI('', 'จะลบรูปเดิมเมื่อกดบันทึก', false);
  } else {
    adminState.removePhoto = false;
    updateAdminPhotoUI('', 'ยังไม่แนบรูป', false);
  }
}

// ================= Modal แก้ไขข้อมูลผู้สมัคร & บันทึกเจ้าหน้าที่ =================

const EDIT_FIELDS = [
  'officialNo', 'examRoom', 'examSeatNo', 'createdAt', 'docOther', 'staffRemark',
  'prefix', 'firstName', 'lastName', 'nickName', 'idNumber', 'birthDate', 'phone', 'bloodGroup', 'houseCode',
  'oldSchool', 'oldSchoolProvince', 'serviceArea', 'gpa5', 'gpaSci', 'gpaMath', 'gpaEng',
  'plan1', 'plan2', 'plan3', 'plan4', 'plan5', 'creditBank',
  'fatherPrefix', 'fatherFirstName', 'fatherLastName', 'fatherPhone',
  'motherPrefix', 'motherFirstName', 'motherLastName', 'motherPhone',
  'guardianPrefix', 'guardianFirstName', 'guardianLastName', 'guardianPhone'
];

function openEditModalByIndex(filteredIndex) {
  const r = adminState.filteredRecords[filteredIndex];
  if (!r) return;

  adminState.editingRecord = r;
  adminState.pendingPhotoBase64 = '';
  adminState.removePhoto = false;

  const photoFileInput = document.getElementById('ed-photo-file');
  if (photoFileInput) photoFileInput.value = '';

  document.getElementById('edit-modal-title').textContent =
    `แก้ไขข้อมูล: ${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`;
  document.getElementById('edit-modal-subtitle').textContent =
    `รอบ: ${r.round} (${r.subType || 'ทั่วไป'}) | ลำดับออนไลน์ที่: ${r.appNo}`;

  EDIT_FIELDS.forEach(f => {
    const el = document.getElementById(`ed-${f}`);
    if (el) el.value = r[f] !== undefined && r[f] !== null ? r[f] : '';
  });

  const existingPhotoUrl = normalizeAdminPhotoUrl(r);
  updateAdminPhotoUI(existingPhotoUrl, existingPhotoUrl ? 'มีรูปถ่ายแล้ว' : 'ยังไม่แนบรูป', Boolean(existingPhotoUrl));

  const checkedDocs = String(r.docChecklist || '').split(',').map(s => s.trim());
  document.querySelectorAll('input[name="ed-doc"]').forEach(cb => {
    cb.checked = checkedDocs.includes(cb.value);
  });

  const modal = document.getElementById('edit-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditModal() {
  const modal = document.getElementById('edit-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  adminState.editingRecord = null;
  adminState.pendingPhotoBase64 = '';
  adminState.removePhoto = false;
}

async function saveEditedApplicant(e) {
  e.preventDefault();
  const orig = adminState.editingRecord;
  if (!orig) return;

  const updatedData = {
    appNo: orig.appNo,
    originalIdNumber: orig.idNumber
  };

  EDIT_FIELDS.forEach(f => {
    const el = document.getElementById(`ed-${f}`);
    if (el) updatedData[f] = el.value.trim();
  });

  const p = updatedData.prefix;
  if (p === 'เด็กชาย' || p === 'ด.ช.' || p === 'นาย') {
    updatedData.gender = 'ชาย';
  } else if (p === 'เด็กหญิง' || p === 'ด.ญ.' || p === 'นางสาว') {
    updatedData.gender = 'หญิง';
  } else {
    updatedData.gender = orig.gender || '';
  }

  updatedData.docChecklist = Array.from(document.querySelectorAll('input[name="ed-doc"]:checked'))
    .map(c => c.value)
    .join(', ');

  const reqPayload = {
    action: 'adminUpdateApplicant',
    token: adminState.token,
    round: orig.round,
    data: updatedData
  };
  if (adminState.removePhoto) {
    reqPayload.removePhoto = true;
  } else if (adminState.pendingPhotoBase64) {
    reqPayload.photoBase64 = adminState.pendingPhotoBase64;
  }

  showLoading(true, adminState.pendingPhotoBase64 ? 'กำลังอัปโหลดรูปและบันทึกข้อมูล...' : 'กำลังบันทึกการแก้ไขข้อมูล...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(reqPayload)
    });
    const json = await res.json();
    showLoading(false);

    if (handleUnauthorizedResponse(json)) return;

    if (json.status === 'SUCCESS') {
      closeEditModal();
      await loadDashboardData();
      alert(json.photoWarning || 'บันทึกข้อมูลเรียบร้อยแล้ว');
    } else {
      alert(json.message || 'บันทึกข้อมูลไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการบันทึก: ' + err.message);
  }
}

async function deleteCurrentEditingApplicant() {
  const orig = adminState.editingRecord;
  if (!orig) return;
  const fullName = `${orig.prefix || ''}${orig.firstName || ''} ${orig.lastName || ''}`.trim();
  if (!confirm(`ยืนยันการลบข้อมูลผู้สมัคร "${fullName}" (ลำดับที่ ${orig.appNo}) ออกจากระบบถาวรหรือไม่?`)) {
    return;
  }

  showLoading(true, 'กำลังลบรายการสมัคร...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'adminDeleteApplicant',
        token: adminState.token,
        round: orig.round,
        idNumber: orig.idNumber,
        appNo: orig.appNo
      })
    });
    const json = await res.json();
    showLoading(false);

    if (handleUnauthorizedResponse(json)) return;

    if (json.status === 'SUCCESS') {
      closeEditModal();
      await loadDashboardData();
      alert(json.message);
    } else {
      alert(json.message || 'ลบรายการไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาด: ' + err.message);
  }
}

// ================= จัดเลขประจำตัวสอบ & ห้องสอบอัตโนมัติ (TAB 3) =================

async function executeBulkAssignExam() {
  const round = document.getElementById('bulk-round').value;
  const subType = document.getElementById('bulk-subtype').value;
  const onlyUnassigned = document.getElementById('bulk-mode').value === 'UNASSIGNED';
  const officialPrefix = document.getElementById('bulk-official-prefix').value.trim();
  const startOfficialNo = parseInt(document.getElementById('bulk-official-start').value, 10) || 1;
  const officialDigits = parseInt(document.getElementById('bulk-official-digits').value, 10) || 4;
  const roomPrefix = document.getElementById('bulk-room-prefix').value;
  const startRoomNo = parseInt(document.getElementById('bulk-room-start').value, 10) || 1;
  const seatsPerRoom = Math.max(1, parseInt(document.getElementById('bulk-seats-per-room').value, 10) || 30);

  const rawRoomListEl = document.getElementById('bulk-room-list');
  const roomList = rawRoomListEl
    ? rawRoomListEl.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
    : [];

  const sampleNo = `${officialPrefix}${String(startOfficialNo).padStart(officialDigits, '0')}`;
  let confirmMsg = '';
  if (roomList.length > 0) {
    const firstRoom = roomList[0].replace(/\s*\|\s*\d+\s*$/, '').trim();
    confirmMsg = `ยืนยันการจัดเลขประจำตัวสอบ (เริ่มต้น ${sampleNo}) ตามผังห้องสอบจริงจำนวน ${roomList.length} ห้อง (เริ่มที่ "${firstRoom}") หรือไม่?`;
  } else {
    const sampleRoom = `${roomPrefix}${startRoomNo}`;
    confirmMsg = `ยืนยันการจัดเลขประจำตัวสอบ (เริ่มต้น ${sampleNo}) และห้องสอบ (เริ่มต้น "${sampleRoom}" ห้องละ ${seatsPerRoom} คน) หรือไม่?`;
  }

  if (!confirm(confirmMsg)) {
    return;
  }

  showLoading(true, 'กำลังจัดเลขประจำตัวสอบและห้องสอบ...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'adminBulkAssignExam',
        token: adminState.token,
        round: round,
        subType: subType,
        onlyUnassigned: onlyUnassigned,
        officialPrefix: officialPrefix,
        startOfficialNo: startOfficialNo,
        officialDigits: officialDigits,
        roomPrefix: roomPrefix,
        startRoomNo: startRoomNo,
        seatsPerRoom: seatsPerRoom,
        roomList: roomList
      })
    });
    const json = await res.json();
    showLoading(false);

    if (handleUnauthorizedResponse(json)) return;

    if (json.status === 'SUCCESS') {
      await loadDashboardData();
      alert(json.message);
      switchAdminTab('applicants');
    } else {
      alert(json.message || 'จัดเลขสอบไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาด: ' + err.message);
  }
}

// ================= ตั้งค่าเปิด-ปิดรอบรับสมัคร & รหัสผ่าน (TAB 4) =================

function renderConfigEditor() {
  const keys = ['M4_Quota', 'M4_General', 'M1_General'];
  const container = document.getElementById('config-editor-list');
  container.innerHTML = keys.map(k => {
    const c = state.config[k] || { title: k, status: 'CLOSED', periodText: '', examDate: '' };
    return `
      <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div class="md:col-span-4">
          <div class="text-xs font-bold text-pink-800">${k}</div>
          <div class="font-bold text-slate-800 text-sm">${escapeHTML(c.title || k)}</div>
        </div>
        <div class="md:col-span-2">
          <label class="field-label">สถานะหน้าเว็บ</label>
          <select id="cfg-status-${k}">
            <option value="OPEN" ${c.status === 'OPEN' ? 'selected' : ''}>OPEN (เปิดรับสมัคร)</option>
            <option value="CLOSED" ${c.status !== 'OPEN' ? 'selected' : ''}>CLOSED (ปิดรับสมัคร)</option>
          </select>
        </div>
        <div class="md:col-span-4">
          <label class="field-label">ข้อความช่วงเวลาที่แสดงหน้าเว็บ</label>
          <input type="text" id="cfg-period-${k}" value="${escapeHTML(c.periodText || '')}" />
        </div>
        <div class="md:col-span-2">
          <label class="field-label">วันสอบ (แสดงบนบัตรสอบ)</label>
          <input type="text" id="cfg-examdate-${k}" value="${escapeHTML(c.examDate || '')}" />
        </div>
      </div>
    `;
  }).join('');
}

async function saveAdminConfigChanges() {
  const newConfig = {};
  ['M4_Quota', 'M4_General', 'M1_General'].forEach(k => {
    newConfig[k] = {
      status: document.getElementById(`cfg-status-${k}`).value,
      periodText: document.getElementById(`cfg-period-${k}`).value.trim(),
      examDate: document.getElementById(`cfg-examdate-${k}`).value.trim()
    };
  });

  showLoading(true, 'กำลังบันทึกการตั้งค่า...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'adminSaveConfig',
        token: adminState.token,
        config: newConfig
      })
    });
    const json = await res.json();
    showLoading(false);

    if (handleUnauthorizedResponse(json)) return;

    if (json.status === 'SUCCESS') {
      state.config = json.config;
      alert(json.message);
    } else {
      alert(json.message || 'บันทึกการตั้งค่าไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาด: ' + err.message);
  }
}

async function handleChangeAdminPassword() {
  const oldPassword = document.getElementById('cfg-old-pass').value.trim();
  const newPassword = document.getElementById('cfg-new-pass').value.trim();
  if (!oldPassword || !newPassword) {
    alert('กรุณากรอกรหัสผ่านเดิมและรหัสผ่านใหม่ให้ครบ');
    return;
  }

  showLoading(true, 'กำลังเปลี่ยนรหัสผ่าน...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'adminChangePassword',
        token: adminState.token,
        oldPassword: oldPassword,
        newPassword: newPassword
      })
    });
    const json = await res.json();
    showLoading(false);

    if (handleUnauthorizedResponse(json)) return;

    if (json.status === 'SUCCESS') {
      document.getElementById('cfg-old-pass').value = '';
      document.getElementById('cfg-new-pass').value = '';
      alert(json.message);
    } else {
      alert(json.message || 'เปลี่ยนรหัสผ่านไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาด: ' + err.message);
  }
}

// ================= ส่งออกไฟล์ Excel (CSV UTF-8 BOM) =================

function exportFilteredToCSV() {
  const list = adminState.filteredRecords;
  if (!list.length) {
    alert('ไม่มีข้อมูลสำหรับส่งออก');
    return;
  }

  const cols = [
    { key: 'appNo', label: 'ลำดับออนไลน์' },
    { key: 'createdAt', label: 'วันเวลาที่สมัคร' },
    { key: 'officialNo', label: 'เลขประจำตัวสอบ' },
    { key: 'examRoom', label: 'ห้องสอบ' },
    { key: 'examSeatNo', label: 'เลขที่นั่งสอบ' },
    { key: 'round', label: 'รอบ' },
    { key: 'subType', label: 'ประเภท' },
    { key: 'idNumber', label: 'เลขประจำตัวประชาชน' },
    { key: 'prefix', label: 'คำนำหน้า' },
    { key: 'firstName', label: 'ชื่อ' },
    { key: 'lastName', label: 'นามสกุล' },
    { key: 'birthDate', label: 'วันเกิด' },
    { key: 'phone', label: 'เบอร์โทรนักเรียน' },
    { key: 'houseCode', label: 'รหัสประจำบ้าน' },
    { key: 'oldSchool', label: 'โรงเรียนเดิม' },
    { key: 'oldSchoolProvince', label: 'จังหวัดโรงเรียนเดิม' },
    { key: 'serviceArea', label: 'เขตพื้นที่บริการ' },
    { key: 'gpa5', label: 'GPAX_5เทอม' },
    { key: 'gpaSci', label: 'เกรดวิทย์' },
    { key: 'gpaMath', label: 'เกรดคณิต' },
    { key: 'gpaEng', label: 'เกรดอังกฤษ' },
    { key: 'plan1', label: 'แผนอันดับ1' },
    { key: 'plan2', label: 'แผนอันดับ2' },
    { key: 'plan3', label: 'แผนอันดับ3' },
    { key: 'plan4', label: 'แผนอันดับ4' },
    { key: 'plan5', label: 'แผนอันดับ5' },
    { key: 'guardianPrefix', label: 'คำนำหน้าผู้ปกครอง' },
    { key: 'guardianFirstName', label: 'ชื่อผู้ปกครอง' },
    { key: 'guardianLastName', label: 'นามสกุลผู้ปกครอง' },
    { key: 'guardianPhone', label: 'เบอร์โทรผู้ปกครอง' },
    { key: 'docChecklist', label: 'สถานะตรวจเอกสาร' },
    { key: 'staffRemark', label: 'หมายเหตุเจ้าหน้าที่' },
    { key: 'photoUrl', label: 'ลิงก์รูปถ่าย' }
  ];

  const escapeCsv = (val) => {
    const s = String(val === undefined || val === null ? '' : val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [cols.map(c => escapeCsv(c.label)).join(',')];
  list.forEach(r => {
    const row = cols.map(c => {
      const v = r[c.key];
      if (['idNumber', 'phone', 'guardianPhone', 'officialNo', 'houseCode'].includes(c.key) && v) {
        return `"\t${String(v).replace(/"/g, '""')}"`;
      }
      return escapeCsv(v);
    });
    lines.push(row.join(','));
  });

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `รายชื่อผู้สมัคร_ภัทรญาณวิทยา_2570_${getBangkokTodayYMD()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
