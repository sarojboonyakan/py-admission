/**
 * ระบบควบคุมหน้าแอดมินรับสมัครนักเรียน ปีการศึกษา 2570 - โรงเรียนภัทรญาณวิทยา
 */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzP17ytiivgnmxrmRcW0Yoc_IedwKfGGvWnBeRZl4JY7xJsKyxlvL2l_ENgs3GBU0kL-g/exec';

// ค่าคงที่สำรองเผื่อไฟล์ print-*.js เรียกใช้
const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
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
  editingRecord: null
};

function normalizePhoneStr(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

document.addEventListener('DOMContentLoaded', () => {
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
  sessionStorage.removeItem('py70_admin_token');
  showLoginView();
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

    if (json.status === 'UNAUTHORIZED') {
      adminLogout();
      alert(json.message);
      return;
    }

    if (json.status === 'SUCCESS') {
      state.config = json.config || {};
      adminState.allRecords = json.records || [];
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
  ['applicants', 'exam-assign', 'settings'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tabName);
    const btn = document.getElementById(`tab-btn-${t}`);
    if (t === tabName) {
      btn.className = 'tab-btn px-4 py-2 rounded-xl text-sm font-bold bg-pink-600 text-white cursor-pointer';
    } else {
      btn.className = 'tab-btn px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 cursor-pointer';
    }
  });
}

// ================= การ์ดสรุปยอด & ตารางผู้สมัคร =================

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
    <div class="p-3.5 rounded-2xl border ${it.color} shadow-2xs">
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
    return `<span class="px-2 py-0.5 rounded-full text-xs font-bold ${isSpec ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}">ม.4 ${r.subType || 'ทั่วไป'}</span>`;
  }
  const isSpec = r.subType === 'เงื่อนไขพิเศษ';
  return `<span class="px-2 py-0.5 rounded-full text-xs font-bold ${isSpec ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'}">ม.1 ${r.subType || 'ทั่วไป'}</span>`;
}

function applyApplicantFilters() {
  const q = (document.getElementById('filter-search').value || '').trim().toLowerCase();
  const roundFilter = document.getElementById('filter-round').value;
  const statusFilter = document.getElementById('filter-status').value;

  const filtered = adminState.allRecords.filter(r => {
    if (roundFilter !== 'ALL') {
      const [fRound, fSub] = roundFilter.split('|');
      if (r.round !== fRound) return false;
      if (fSub && (r.subType || 'ทั่วไป') !== fSub) return false;
    }

    if (statusFilter === 'HAS_OFFICIAL' && !r.officialNo) return false;
    if (statusFilter === 'NO_OFFICIAL' && r.officialNo) return false;
    const docPassed = String(r.docChecklist || '').includes('ผ่านการตรวจสอบครบถ้วน');
    if (statusFilter === 'DOC_PASSED' && !docPassed) return false;
    if (statusFilter === 'DOC_PENDING' && docPassed) return false;

    if (q) {
      const hay = [
        r.appNo, r.officialNo, r.examRoom, r.idNumber,
        r.prefix, r.firstName, r.lastName, r.nickName,
        r.oldSchool, r.plan1, r.phone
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
    const examInfo = r.officialNo
      ? `<div class="font-bold text-pink-800">${r.officialNo}</div><div class="text-xs text-slate-500">${r.examRoom || '-'} ${r.examSeatNo ? `(ที่นั่ง ${r.examSeatNo})` : ''}</div>`
      : `<span class="text-xs text-slate-400 italic">ยังไม่ออกเลขสอบ</span>`;

    return `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2.5 px-3 text-center font-bold text-slate-600">${r.appNo || '-'}</td>
        <td class="py-2.5 px-3">${examInfo}</td>
        <td class="py-2.5 px-3">
          <div class="font-bold text-slate-800">${fullName}</div>
          <div class="text-xs text-slate-500">เลขบัตร: ${r.idNumber || '-'} | โทร: ${r.phone || '-'}</div>
        </td>
        <td class="py-2.5 px-3">${getRoundBadgeHTML(r)}</td>
        <td class="py-2.5 px-3">
          <div class="text-xs font-semibold text-slate-700">${r.plan1 || '-'}</div>
          <div class="text-xs text-slate-500">${r.oldSchool || '-'}</div>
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
            <button type="button" onclick="adminPrintDoc(${idx}, 'enrollment')" class="px-2 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-semibold cursor-pointer" title="พิมพ์ชุดมอบตัว 3 แผ่น">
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
  setBatchPreviewButtonsVisible(true);
  openPrintPreview(docType);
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
  setBatchPreviewButtonsVisible(false);
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('print-wrapper').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= Modal แก้ไขข้อมูลผู้สมัคร & บันทึกเจ้าหน้าที่ =================

const EDIT_FIELDS = [
  'officialNo', 'examRoom', 'examSeatNo', 'docOther', 'staffRemark',
  'prefix', 'firstName', 'lastName', 'nickName', 'idNumber', 'birthDate', 'phone', 'bloodGroup',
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
  document.getElementById('edit-modal-title').textContent =
    `แก้ไขข้อมูล: ${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`;
  document.getElementById('edit-modal-subtitle').textContent =
    `รอบ: ${r.round} (${r.subType || 'ทั่วไป'}) | ลำดับออนไลน์ที่: ${r.appNo}`;

  EDIT_FIELDS.forEach(f => {
    const el = document.getElementById(`ed-${f}`);
    if (el) el.value = r[f] !== undefined && r[f] !== null ? r[f] : '';
  });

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
  updatedData.gender = (p === 'เด็กชาย' || p === 'นาย') ? 'ชาย' : 'หญิง';
  updatedData.docChecklist = Array.from(document.querySelectorAll('input[name="ed-doc"]:checked'))
    .map(c => c.value)
    .join(', ');

  showLoading(true, 'กำลังบันทึกการแก้ไขข้อมูล...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'adminUpdateApplicant',
        token: adminState.token,
        round: orig.round,
        data: updatedData
      })
    });
    const json = await res.json();
    showLoading(false);

    if (json.status === 'UNAUTHORIZED') {
      closeEditModal();
      adminLogout();
      alert(json.message);
      return;
    }

    if (json.status === 'SUCCESS') {
      closeEditModal();
      await loadDashboardData();
      alert('บันทึกข้อมูลเรียบร้อยแล้ว');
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

// ================= จัดเลขประจำตัวสอบ & ห้องสอบอัตโนมัติ =================

async function executeBulkAssignExam() {
  const round = document.getElementById('bulk-round').value;
  const subType = document.getElementById('bulk-subtype').value;
  const onlyUnassigned = document.getElementById('bulk-mode').value === 'UNASSIGNED';
  const officialPrefix = document.getElementById('bulk-official-prefix').value.trim();
  const startOfficialNo = parseInt(document.getElementById('bulk-official-start').value, 10) || 1;
  const officialDigits = parseInt(document.getElementById('bulk-official-digits').value, 10) || 4;
  const roomPrefix = document.getElementById('bulk-room-prefix').value;
  const startRoomNo = parseInt(document.getElementById('bulk-room-start').value, 10) || 1;
  const seatsPerRoom = parseInt(document.getElementById('bulk-seats-per-room').value, 10) || 30;

  const sampleNo = `${officialPrefix}${String(startOfficialNo).padStart(officialDigits, '0')}`;
  const sampleRoom = `${roomPrefix}${startRoomNo}`;

  if (!confirm(`ยืนยันการจัดเลขประจำตัวสอบ (เริ่มต้น ${sampleNo}) และห้องสอบ (เริ่มต้น ${sampleRoom} ห้องละ ${seatsPerRoom} คน) หรือไม่?`)) {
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
        seatsPerRoom: seatsPerRoom
      })
    });
    const json = await res.json();
    showLoading(false);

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

// ================= ตั้งค่าเปิด-ปิดรอบรับสมัคร & รหัสผ่าน =================

function renderConfigEditor() {
  const keys = ['M4_Quota', 'M4_General', 'M1_General'];
  const container = document.getElementById('config-editor-list');
  container.innerHTML = keys.map(k => {
    const c = state.config[k] || { title: k, status: 'CLOSED', periodText: '', examDate: '' };
    return `
      <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div class="md:col-span-4">
          <div class="text-xs font-bold text-pink-800">${k}</div>
          <div class="font-bold text-slate-800 text-sm">${c.title || k}</div>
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
          <input type="text" id="cfg-period-${k}" value="${c.periodText || ''}" />
        </div>
        <div class="md:col-span-2">
          <label class="field-label">วันสอบ (แสดงบนบัตรสอบ)</label>
          <input type="text" id="cfg-examdate-${k}" value="${c.examDate || ''}" />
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
    { key: 'staffRemark', label: 'หมายเหตุเจ้าหน้าที่' }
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
      let v = r[c.key];
      if (['idNumber', 'phone', 'guardianPhone', 'officialNo'].includes(c.key) && v) {
        return `"\t${v}"`;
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
  a.download = `รายชื่อผู้สมัคร_ภัทรญาณวิทยา_2570_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
