/**
 * ระบบรับสมัครนักเรียน Online ปีการศึกษา 2570 - โรงเรียนภัทรญาณวิทยา
 * ไฟล์ควบคุมตรรกะฟอร์ม การตรวจสอบเลขบัตรประชาชน และการเชื่อมต่อ Google Apps Script
 */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzP17ytiivgnmxrmRcW0Yoc_IedwKfGGvWnBeRZl4JY7xJsKyxlvL2l_ENgs3GBU0kL-g/exec';

// รายการเมนูทั้ง 5 ประเภทการรับสมัคร
const ADMISSION_MENUS = [
  {
    key: 'M4_Quota',
    subType: 'โควตา',
    title: 'มัธยมศึกษาปีที่ 4 (รอบโควตา นักเรียน ม.3 เดิม) ประจำปีการศึกษา 2570',
    defaultPeriod: 'เปิดรับสมัครวันที่ 14 - 20 มกราคม 2570',
    defaultStatus: 'OPEN'
  },
  {
    key: 'M1_General',
    subType: 'ทั่วไป',
    title: 'มัธยมศึกษาปีที่ 1 (ประเภททั่วไป) ประจำปีการศึกษา 2570',
    defaultPeriod: 'ยื่นความจำนงออนไลน์วันที่ 8 กุมภาพันธ์ - 16 มีนาคม 2570',
    defaultStatus: 'CLOSED'
  },
  {
    key: 'M4_General',
    subType: 'ทั่วไป',
    title: 'มัธยมศึกษาปีที่ 4 (ประเภททั่วไป) ประจำปีการศึกษา 2570',
    defaultPeriod: 'ยื่นความจำนงออนไลน์วันที่ 8 กุมภาพันธ์ - 13 มีนาคม 2570',
    defaultStatus: 'CLOSED'
  },
  {
    key: 'M1_General',
    subType: 'เงื่อนไขพิเศษ',
    title: 'มัธยมศึกษาปีที่ 1 (ประเภทเงื่อนไขพิเศษ) ประจำปีการศึกษา 2570',
    defaultPeriod: 'ยื่นความจำนงออนไลน์วันที่ 8 กุมภาพันธ์ - 16 มีนาคม 2570',
    defaultStatus: 'CLOSED'
  },
  {
    key: 'M4_General',
    subType: 'เงื่อนไขพิเศษ',
    title: 'มัธยมศึกษาปีที่ 4 (ประเภทเงื่อนไขพิเศษ) ประจำปีการศึกษา 2570',
    defaultPeriod: 'ยื่นความจำนงออนไลน์วันที่ 8 กุมภาพันธ์ - 13 มีนาคม 2570',
    defaultStatus: 'CLOSED'
  }
];

// เกณฑ์แผนการเรียน ม.4
const M4_STUDY_PLANS = [
  { name: '(ห้องเพชรภัทร) วิทยาศาสตร์และคณิตศาสตร์', minGpa: 3.00, minSci: 3.00, minMath: 3.00, minEng: 0 },
  { name: 'วิทยาศาสตร์ - คณิตศาสตร์', minGpa: 2.50, minSci: 2.50, minMath: 2.50, minEng: 0 },
  { name: 'สถาปัตย์และนวัตกรรมเทคโนโลยี', minGpa: 2.00, minSci: 2.50, minMath: 0, minEng: 0 },
  { name: 'ภาษาและสังคมศาสตร์', minGpa: 2.00, minSci: 0, minMath: 0, minEng: 2.50 },
  { name: 'พหุศักยภาพ (อาหาร ดนตรี กีฬา ศิลปะ)', minGpa: 2.00, minSci: 0, minMath: 0, minEng: 0 }
];

const M1_STUDY_PLANS = ['ห้องเพชรภัทร', 'ทั่วไป'];

// ตำบลและโรงเรียนในเขตพื้นที่บริการ อ.นครชัยศรี จ.นครปฐม
const SERVICE_SUBDISTRICTS = [
  'นครชัยศรี', 'ศีรษะทอง', 'สัมปทวน', 'วัดสำโรง', 'ดอนแฝก',
  'ห้วยพลู', 'บางกระเบา', 'บางพระ', 'บางแก้วฟ้า', 'ลานตากฟ้า', 'วัดแค'
];

const SERVICE_SCHOOLS = [
  'โรงเรียนวัดบางพระ',
  'โรงเรียนวัดกลาง (พุฒราษฎร์อนุเคราะห์)',
  'โรงเรียนบ้านห้วยพลู',
  'โรงเรียนบ้านคลองบางกระจัน',
  'โรงเรียนวัดสำโรง',
  'โรงเรียนเทศบาลวัดห้วยพลู (โชติประชานุเคราะห์)',
  'โรงเรียนวัดกลางครูเวียง',
  'โรงเรียนวัดกกตาล',
  'โรงเรียนวัดสัมปทวน',
  'โรงเรียนวัดตุ๊กตา (ภิทัยธารามประสิทธิ์)',
  'โรงเรียนวัดกลางบางแก้ว',
  'โรงเรียนวัดศีรษะทอง (น้อยชมประชานุกูล)',
  'โรงเรียนวัดเสถียรรัตนาราม',
  'โรงเรียนเม่งฮั่วกงฮัก',
  'โรงเรียนเดชอนุสรณ์',
  'โรงเรียนแสงทองวิทยา',
  'โรงเรียนสาธิตวิทยา'
];

// ฐานข้อมูลโรงพยาบาลในนครปฐมและใกล้เคียง
const BIRTH_HOSPITALS = [
  { label: 'โรงพยาบาลนครชัยศรี (อ.นครชัยศรี จ.นครปฐม)', name: 'โรงพยาบาลนครชัยศรี', sub: 'ท่ากระชับ', dist: 'นครชัยศรี', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลห้วยพลู (อ.นครชัยศรี จ.นครปฐม)', name: 'โรงพยาบาลห้วยพลู', sub: 'ห้วยพลู', dist: 'นครชัยศรี', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลหลวงพ่อเปิ่น (อ.นครชัยศรี จ.นครปฐม)', name: 'โรงพยาบาลหลวงพ่อเปิ่น', sub: 'บางแก้วฟ้า', dist: 'นครชัยศรี', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลนครปฐม (อ.เมืองนครปฐม จ.นครปฐม)', name: 'โรงพยาบาลนครปฐม', sub: 'พระปฐมเจดีย์', dist: 'เมืองนครปฐม', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลกรุงเทพสนามจันทร์ (อ.เมืองนครปฐม จ.นครปฐม)', name: 'โรงพยาบาลกรุงเทพสนามจันทร์', sub: 'สนามจันทร์', dist: 'เมืองนครปฐม', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลเทพากร (อ.เมืองนครปฐม จ.นครปฐม)', name: 'โรงพยาบาลเทพากร', sub: 'พระปฐมเจดีย์', dist: 'เมืองนครปฐม', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลสามพราน (อ.สามพราน จ.นครปฐม)', name: 'โรงพยาบาลสามพราน', sub: 'ยายชา', dist: 'สามพราน', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลเมตตาประชารักษ์ (วัดไร่ขิง) (อ.สามพราน จ.นครปฐม)', name: 'โรงพยาบาลเมตตาประชารักษ์ (วัดไร่ขิง)', sub: 'ไร่ขิง', dist: 'สามพราน', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลพุทธมณฑล (อ.พุทธมณฑล จ.นครปฐม)', name: 'โรงพยาบาลพุทธมณฑล', sub: 'ศาลายา', dist: 'พุทธมณฑล', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลศูนย์การแพทย์กาญจนาภิเษก (อ.พุทธมณฑล จ.นครปฐม)', name: 'โรงพยาบาลศูนย์การแพทย์กาญจนาภิเษก', sub: 'ศาลายา', dist: 'พุทธมณฑล', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลดอนตูม (อ.ดอนตูม จ.นครปฐม)', name: 'โรงพยาบาลดอนตูม', sub: 'สามง่าม', dist: 'ดอนตูม', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลบางเลน (อ.บางเลน จ.นครปฐม)', name: 'โรงพยาบาลบางเลน', sub: 'บางเลน', dist: 'บางเลน', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลกำแพงแสน (อ.กำแพงแสน จ.นครปฐม)', name: 'โรงพยาบาลกำแพงแสน', sub: 'ทุ่งกระพังโหม', dist: 'กำแพงแสน', prov: 'นครปฐม' },
  { label: 'โรงพยาบาลวิชัยเวช อินเตอร์เนชั่นแนล อ้อมน้อย (จ.สมุทรสาคร)', name: 'โรงพยาบาลวิชัยเวช อินเตอร์เนชั่นแนล อ้อมน้อย', sub: 'อ้อมน้อย', dist: 'กระทุ่มแบน', prov: 'สมุทรสาคร' },
  { label: 'โรงพยาบาลมหาชัย (จ.สมุทรสาคร)', name: 'โรงพยาบาลมหาชัย', sub: 'มหาชัย', dist: 'เมืองสมุทรสาคร', prov: 'สมุทรสาคร' },
  { label: 'โรงพยาบาลศิริราช (กรุงเทพมหานคร)', name: 'โรงพยาบาลศิริราช', sub: 'ศิริราช', dist: 'บางกอกน้อย', prov: 'กรุงเทพมหานคร' },
  { label: 'โรงพยาบาลราชพิพัฒน์ (กรุงเทพมหานคร)', name: 'โรงพยาบาลราชพิพัฒน์', sub: 'บางไผ่', dist: 'บางแค', prov: 'กรุงเทพมหานคร' },
  { label: 'อื่นๆ / คลินิก / ต่างจังหวัด (ระบุเอง)', name: 'CUSTOM', sub: '', dist: '', prov: 'นครปฐม' }
];

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

// ฐานข้อมูลสำรองจังหวัดนครปฐม (กรณีโหลดไฟล์จังหวัดภายนอกไม่ทัน)
const FALLBACK_GEO = [
  {
    name_th: 'นครปฐม',
    amphure: [
      {
        name_th: 'นครชัยศรี',
        tambon: [
          { name_th: 'นครชัยศรี', zip_code: 73120 }, { name_th: 'บางกระเบา', zip_code: 73120 },
          { name_th: 'วัดแค', zip_code: 73120 }, { name_th: 'ท่าตำหนัก', zip_code: 73120 },
          { name_th: 'บางแก้ว', zip_code: 73120 }, { name_th: 'ท่ากระชับ', zip_code: 73120 },
          { name_th: 'ขุนแก้ว', zip_code: 73120 }, { name_th: 'ท่าพระยา', zip_code: 73120 },
          { name_th: 'พะเนียด', zip_code: 73120 }, { name_th: 'บางระกำ', zip_code: 73120 },
          { name_th: 'โคกพระเจดีย์', zip_code: 73120 }, { name_th: 'ศีรษะทอง', zip_code: 73120 },
          { name_th: 'แหลมบัว', zip_code: 73120 }, { name_th: 'ศรีมหาโพธิ์', zip_code: 73120 },
          { name_th: 'สัมปทวน', zip_code: 73120 }, { name_th: 'วัดสำโรง', zip_code: 73120 },
          { name_th: 'ดอนแฝก', zip_code: 73120 }, { name_th: 'ห้วยพลู', zip_code: 73120 },
          { name_th: 'บางพระ', zip_code: 73120 }, { name_th: 'บางแก้วฟ้า', zip_code: 73120 },
          { name_th: 'ลานตากฟ้า', zip_code: 73120 }, { name_th: 'งิ้วราย', zip_code: 73120 },
          { name_th: 'ไทยาวาส', zip_code: 73120 }, { name_th: 'สุวรรณภูมิ', zip_code: 73120 }
        ]
      },
      {
        name_th: 'เมืองนครปฐม',
        tambon: [
          { name_th: 'พระปฐมเจดีย์', zip_code: 73000 }, { name_th: 'สนามจันทร์', zip_code: 73000 },
          { name_th: 'ห้วยจรเข้', zip_code: 73000 }, { name_th: 'บ่อพลับ', zip_code: 73000 },
          { name_th: 'นครปฐม', zip_code: 73000 }, { name_th: 'ลำพยา', zip_code: 73000 }
        ]
      },
      {
        name_th: 'สามพราน',
        tambon: [
          { name_th: 'สามพราน', zip_code: 73110 }, { name_th: 'ยายชา', zip_code: 73110 },
          { name_th: 'ไร่ขิง', zip_code: 73210 }, { name_th: 'อ้อมใหญ่', zip_code: 73160 },
          { name_th: 'ท่าตลาด', zip_code: 73110 }, { name_th: 'กระทุ่มล้ม', zip_code: 73220 }
        ]
      },
      {
        name_th: 'พุทธมณฑล',
        tambon: [
          { name_th: 'ศาลายา', zip_code: 73170 }, { name_th: 'คลองโยง', zip_code: 73170 },
          { name_th: 'มหาสวัสดิ์', zip_code: 73170 }
        ]
      },
      {
        name_th: 'ดอนตูม',
        tambon: [
          { name_th: 'สามง่าม', zip_code: 73150 }, { name_th: 'ห้วยพระ', zip_code: 73150 },
          { name_th: 'ดอนพุทรา', zip_code: 73150 }
        ]
      },
      {
        name_th: 'บางเลน',
        tambon: [
          { name_th: 'บางเลน', zip_code: 73130 }, { name_th: 'บางปลา', zip_code: 73130 },
          { name_th: 'นราภิรมย์', zip_code: 73130 }
        ]
      },
      {
        name_th: 'กำแพงแสน',
        tambon: [
          { name_th: 'ทุ่งกระพังโหม', zip_code: 73140 }, { name_th: 'กำแพงแสน', zip_code: 73140 }
        ]
      }
    ]
  }
];

// สถานะการทำงานปัจจุบัน
let state = {
  config: {},
  selectedMenu: null,
  gateIdType: 'THAI_ID',
  gateIdNumber: '',
  gateBirthDate: '',
  isRoundOpen: false,
  existingRecord: null,
  currentRecordForPrint: null,
  geoData: FALLBACK_GEO
};

// ================= เริ่มต้นระบบ =================
document.addEventListener('DOMContentLoaded', async () => {
  initBirthDateDropdowns();
  initHospitalDropdown();
  initM1SchoolDropdown();
  renderPortalMenus();
  await loadThaiGeoData();
  initAllGeoSelects();
  fetchRemoteConfig();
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

function showView(viewId) {
  ['view-portal', 'view-gate', 'view-pdpa', 'view-form'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(viewId).classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// โหลดการตั้งค่าเปิด-ปิดรอบรับสมัครจาก Google Sheets
async function fetchRemoteConfig() {
  try {
    const res = await fetch(`${SCRIPT_URL}?action=getConfig`);
    const json = await res.json();
    if (json.status === 'SUCCESS' && json.config) {
      state.config = json.config;
      renderPortalMenus();
    }
  } catch (e) {
    console.warn('ใช้ค่าตั้งต้น Config:', e);
  }
}

function renderPortalMenus() {
  const container = document.getElementById('portal-menu-list');
  container.innerHTML = '';

  ADMISSION_MENUS.forEach((menu, idx) => {
    const cfg = state.config[menu.key] || {};
    const status = cfg.status || menu.defaultStatus;
    const period = cfg.periodText || menu.defaultPeriod;
    const isOpen = status === 'OPEN';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-btn w-full text-left px-4 py-3.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer';
    btn.onclick = () => selectAdmissionMenu(idx);

    btn.innerHTML = `
      <div class="flex items-start gap-2.5">
        <span class="text-pink-600 font-bold mt-0.5">›</span>
        <div>
          <div class="font-semibold text-slate-800 text-sm sm:text-base">${menu.title}</div>
          <div class="text-xs text-slate-500 mt-0.5">${period}</div>
        </div>
      </div>
      <span class="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}">
        ${isOpen ? 'เปิดรับสมัคร' : 'ปิดรับสมัคร / ดูข้อมูล'}
      </span>
    `;
    container.appendChild(btn);
  });
}

function selectAdmissionMenu(menuIndex) {
  const menu = ADMISSION_MENUS[menuIndex];
  const cfg = state.config[menu.key] || {};
  const status = cfg.status || menu.defaultStatus;
  const period = cfg.periodText || menu.defaultPeriod;

  state.selectedMenu = menu;
  state.isRoundOpen = status === 'OPEN';
  state.existingRecord = null;

  document.getElementById('gate-title').textContent = menu.title;
  document.getElementById('gate-period-text').textContent = period;

  const badge = document.getElementById('gate-status-badge');
  if (state.isRoundOpen) {
    badge.textContent = 'ขณะนี้เปิดรับสมัครออนไลน์แล้ว';
    badge.className = 'mt-2 font-bold text-emerald-700';
  } else {
    badge.textContent = 'ขณะนี้ยังไม่เปิดรับสมัคร / หมดเวลารับสมัครออนไลน์ (สามารถค้นหาเพื่อพิมพ์เอกสารได้)';
    badge.className = 'mt-2 font-bold text-amber-600';
  }

  document.getElementById('gate-id-input').value = '';
  document.getElementById('gate-id-input').classList.remove('input-valid', 'input-invalid');
  document.getElementById('gate-id-feedback').textContent = '';
  document.getElementById('found-record-panel').classList.add('hidden');

  showView('view-gate');
}

// ================= สูตรตรวจเลขบัตรประชาชน 13 หลัก =================
function isValidThaiID(id) {
  id = String(id || '').replace(/[^0-9]/g, '');
  if (id.length !== 13) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(id.charAt(i), 10) * (13 - i);
  }
  const checkDigit = (11 - (sum % 11)) % 10;
  return checkDigit === parseInt(id.charAt(12), 10);
}

function onGateIdTypeChange() {
  const type = document.querySelector('input[name="gateIdType"]:checked').value;
  state.gateIdType = type;
  const input = document.getElementById('gate-id-input');
  input.value = '';
  input.classList.remove('input-valid', 'input-invalid');
  document.getElementById('gate-id-feedback').textContent = '';
  if (type === 'THAI_ID') {
    input.maxLength = 13;
    input.placeholder = 'กรอกเลขประจำตัวประชาชน 13 หลัก (ไม่ต้องใส่ขีด)';
  } else {
    input.maxLength = 20;
    input.placeholder = 'กรอกเลขหนังสือเดินทาง (Passport)';
  }
}

function validateGateIdRealtime() {
  const input = document.getElementById('gate-id-input');
  const fb = document.getElementById('gate-id-feedback');
  const type = document.querySelector('input[name="gateIdType"]:checked').value;

  if (type === 'THAI_ID') {
    input.value = input.value.replace(/[^0-9]/g, '');
    const val = input.value;
    if (val.length === 0) {
      input.classList.remove('input-valid', 'input-invalid');
      fb.textContent = '';
      return false;
    }
    if (val.length < 13) {
      input.classList.remove('input-valid');
      input.classList.add('input-invalid');
      fb.textContent = `กรอกแล้ว ${val.length}/13 หลัก`;
      fb.className = 'text-xs mt-1 font-medium text-amber-600';
      return false;
    }
    if (isValidThaiID(val)) {
      input.classList.remove('input-invalid');
      input.classList.add('input-valid');
      fb.textContent = '✓ เลขบัตรประจำตัวประชาชนถูกต้อง';
      fb.className = 'text-xs mt-1 font-semibold text-emerald-700';
      return true;
    } else {
      input.classList.remove('input-valid');
      input.classList.add('input-invalid');
      fb.textContent = '✗ เลขบัตรประจำตัวประชาชนไม่ถูกต้อง กรุณาตรวจสอบตัวเลขอีกครั้ง';
      fb.className = 'text-xs mt-1 font-semibold text-red-600';
      return false;
    }
  } else {
    const val = input.value.trim();
    if (val.length >= 5) {
      input.classList.add('input-valid');
      fb.textContent = '✓ รูปแบบเลขหนังสือเดินทางถูกต้อง';
      fb.className = 'text-xs mt-1 font-semibold text-emerald-700';
      return true;
    }
    input.classList.remove('input-valid');
    fb.textContent = '';
    return false;
  }
}

function validateOptionalThaiId(inputEl) {
  inputEl.value = inputEl.value.replace(/[^0-9]/g, '');
  const val = inputEl.value;
  if (!val) {
    inputEl.classList.remove('input-valid', 'input-invalid');
    return;
  }
  if (val.length === 13 && isValidThaiID(val)) {
    inputEl.classList.remove('input-invalid');
    inputEl.classList.add('input-valid');
  } else {
    inputEl.classList.remove('input-valid');
    inputEl.classList.add('input-invalid');
  }
}

function initBirthDateDropdowns() {
  const daySel = document.getElementById('gate-bd-day');
  const monthSel = document.getElementById('gate-bd-month');
  const yearSel = document.getElementById('gate-bd-year');

  for (let d = 1; d <= 31; d++) {
    const opt = document.createElement('option');
    opt.value = String(d).padStart(2, '0');
    opt.textContent = String(d).padStart(2, '0');
    daySel.appendChild(opt);
  }
  THAI_MONTHS.forEach((m, i) => {
    const opt = document.createElement('option');
    opt.value = String(i + 1).padStart(2, '0');
    opt.textContent = m;
    monthSel.appendChild(opt);
  });
  // ปีเกิด พ.ศ. 2550 - 2560 (ครอบคลุมเด็ก ม.1 และ ม.4 ปีการศึกษา 2570)
  for (let y = 2560; y >= 2548; y--) {
    const opt = document.createElement('option');
    opt.value = String(y - 543);
    opt.textContent = String(y);
    if (y === 2555) opt.selected = true;
    yearSel.appendChild(opt);
  }
}

async function handleGateSubmit() {
  if (!validateGateIdRealtime()) {
    alert('กรุณากรอกเลขบัตรประจำตัวประชาชน 13 หลัก (หรือ Passport) ให้ถูกต้องก่อนดำเนินการต่อ');
    return;
  }

  const idNumber = document.getElementById('gate-id-input').value.trim();
  const d = document.getElementById('gate-bd-day').value;
  const m = document.getElementById('gate-bd-month').value;
  const y = document.getElementById('gate-bd-year').value;
  const birthDate = `${y}-${m}-${d}`;

  state.gateIdNumber = idNumber;
  state.gateBirthDate = birthDate;

  showLoading(true, 'กำลังตรวจสอบข้อมูลในระบบ...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'checkApplicant',
        round: state.selectedMenu.key,
        idNumber: idNumber,
        birthDate: birthDate
      })
    });
    const json = await res.json();
    showLoading(false);

    if (json.status === 'FOUND') {
      state.existingRecord = json.record;
      state.currentRecordForPrint = json.record;
      document.getElementById('found-student-name').textContent =
        `${json.record.prefix || ''}${json.record.firstName || ''} ${json.record.lastName || ''}`;
      document.getElementById('found-app-meta').textContent =
        `ลำดับกรอกใบสมัครที่: ${json.record.appNo} | ประเภท: ${json.record.subType || state.selectedMenu.subType}`;
      document.getElementById('btn-edit-existing').style.display = json.isOpen ? 'inline-block' : 'none';
      document.getElementById('found-record-panel').classList.remove('hidden');
    } else if (json.status === 'WRONG_BIRTHDATE') {
      alert(json.message);
    } else if (json.status === 'CLOSED') {
      alert(json.message);
    } else if (json.status === 'NEW') {
      document.getElementById('found-record-panel').classList.add('hidden');
      document.getElementById('pdpa-agree').checked = false;
      showView('view-pdpa');
    } else {
      alert(json.message || 'เกิดข้อผิดพลาดในการตรวจสอบข้อมูล');
    }
  } catch (err) {
    showLoading(false);
    alert('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง: ' + err.message);
  }
}

function proceedToApplicationForm() {
  if (!document.getElementById('pdpa-agree').checked) {
    alert('กรุณาติ๊กช่องรับทราบเงื่อนไขและข้อตกลงก่อนเข้าสู่หน้าใบสมัคร');
    return;
  }
  setupFormForCurrentSelection(null);
  showView('view-form');
}

function openFormWithExistingRecord() {
  setupFormForCurrentSelection(state.existingRecord);
  showView('view-form');
}

// ================= เตรียมฟอร์มตามรอบและประเภทที่เลือก =================
function setupFormForCurrentSelection(record) {
  const menu = state.selectedMenu;
  const isM4 = menu.key.startsWith('M4');
  const isQuota = menu.key === 'M4_Quota';
  const isSpecial = menu.subType === 'เงื่อนไขพิเศษ';

  document.getElementById('admission-form').reset();
  document.getElementById('form-header-badge').textContent = menu.title;

  // เติมเลขบัตร + วันเกิด + อายุ (คำนวณถึง 16 พ.ค. 2570)
  document.getElementById('f-idNumber').value = state.gateIdNumber;
  const [y, m, d] = state.gateBirthDate.split('-');
  document.getElementById('f-birthDateDisplay').value = `${parseInt(d, 10)} ${THAI_MONTHS[parseInt(m, 10) - 1]} ${parseInt(y, 10) + 543}`;
  document.getElementById('f-age').value = Math.max(10, 2027 - parseInt(y, 10));

  // ตั้งค่าเริ่มต้นจังหวัดนครปฐม
  initAllGeoSelects();

  // แสดง/ซ่อนส่วนเฉพาะแต่ละรอบ
  document.getElementById('m3-lookup-box').classList.toggle('hidden', !isQuota);
  document.getElementById('m3-room-row').classList.toggle('hidden', !isQuota);
  document.getElementById('m4-student-type-box').classList.toggle('hidden', !isM4 || isQuota);
  document.getElementById('m1-school-select-wrap').classList.toggle('hidden', isM4);
  document.getElementById('m1-service-area-box').classList.toggle('hidden', isM4);
  document.getElementById('m4-grades-box').classList.toggle('hidden', !isM4);
  document.getElementById('special-condition-box').classList.toggle('hidden', !isSpecial);
  document.getElementById('credit-bank-box').classList.toggle('hidden', !isM4 || isSpecial);

  if (isQuota) {
    document.getElementById('f-oldSchool').value = 'โรงเรียนภัทรญาณวิทยา';
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  } else if (isM4) {
    document.getElementById('f-oldSchool').value = '';
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  } else {
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  }

  // สร้าง Dropdown อันดับแผนการเรียน
  renderPlanSelectors(isM4, isSpecial);
  if (isM4) updateEligiblePlans();

  // กรณีแก้ไขข้อมูลเดิม ให้นำค่ากลับมาใส่ทุกช่อง
  if (record) {
    populateFormFromRecord(record);
  }
}

function renderPlanSelectors(isM4, isSpecial) {
  const container = document.getElementById('plan-selectors-container');
  container.innerHTML = '';

  let rankCount = 5;
  if (isM4 && isSpecial) rankCount = 2;
  if (!isM4 && !isSpecial) rankCount = 2;
  if (!isM4 && isSpecial) rankCount = 1;

  for (let i = 1; i <= rankCount; i++) {
    const div = document.createElement('div');
    const reqMark = i === 1 ? '<span class="req">*</span>' : '';
    div.innerHTML = `
      <label class="field-label">อันดับที่ ${i} แผนการเรียน ${reqMark}</label>
      <select id="f-plan${i}" ${i === 1 ? 'required' : ''} onchange="preventDuplicatePlans()">
        <option value="">-- เลือกแผนการเรียนอันดับที่ ${i} --</option>
      </select>
    `;
    container.appendChild(div);

    const sel = div.querySelector('select');
    if (isM4) {
      M4_STUDY_PLANS.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.name;
        opt.textContent = p.name;
        sel.appendChild(opt);
      });
    } else {
      M1_STUDY_PLANS.forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        sel.appendChild(opt);
      });
    }
  }
}

// กรองสิทธิ์เลือกแผนการเรียน ม.4 ตามเกรด 5 ภาคเรียน
function updateEligiblePlans() {
  const gpa = parseFloat(document.getElementById('f-gpa5').value) || 0;
  const sci = parseFloat(document.getElementById('f-gpaSci').value) || 0;
  const math = parseFloat(document.getElementById('f-gpaMath').value) || 0;
  const eng = parseFloat(document.getElementById('f-gpaEng').value) || 0;

  for (let i = 1; i <= 5; i++) {
    const sel = document.getElementById(`f-plan${i}`);
    if (!sel) continue;
    Array.from(sel.options).forEach(opt => {
      if (!opt.value) return;
      const rule = M4_STUDY_PLANS.find(p => p.name === opt.value);
      if (!rule) return;
      const pass = gpa >= rule.minGpa && sci >= rule.minSci && math >= rule.minMath && eng >= rule.minEng;
      opt.disabled = !pass;
      opt.textContent = pass ? rule.name : `${rule.name} (เกรดไม่ถึงเกณฑ์)`;
      if (!pass && sel.value === opt.value) {
        sel.value = '';
      }
    });
  }
}

function preventDuplicatePlans() {
  const chosen = [];
  for (let i = 1; i <= 5; i++) {
    const sel = document.getElementById(`f-plan${i}`);
    if (sel && sel.value) {
      if (chosen.includes(sel.value)) {
        alert(`คุณเลือกแผนการเรียน "${sel.value}" ซ้ำกับอันดับก่อนหน้า กรุณาเลือกแผนอื่น`);
        sel.value = '';
      } else {
        chosen.push(sel.value);
      }
    }
  }
}

function onM4StudentTypeChange() {
  const stType = document.querySelector('input[name="f-studentType"]:checked').value;
  const isOld = stType === 'M3_OLD';
  document.getElementById('m3-lookup-box').classList.toggle('hidden', !isOld);
  if (isOld) {
    document.getElementById('f-oldSchool').value = 'โรงเรียนภัทรญาณวิทยา';
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  }
}

// ดึงประวัติ ม.3 เดิมจากมาสเตอร์ชีทผ่าน Apps Script
async function fetchMasterM3Student() {
  const studentId = document.getElementById('f-oldStudentId').value.trim();
  if (!studentId) {
    alert('กรุณากรอกเลขประจำตัวนักเรียน 5 หลักก่อนกดดึงข้อมูล');
    return;
  }

  showLoading(true, 'กำลังค้นหาประวัติจากฐานข้อมูลนักเรียน ม.3...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'lookupMasterM3',
        studentId: studentId,
        birthDate: state.gateBirthDate
      })
    });
    const json = await res.json();
    showLoading(false);

    if (json.status === 'FOUND' && json.student) {
      const s = json.student;
      if (s.prefix) document.getElementById('f-prefix').value = s.prefix;
      if (s.firstName) document.getElementById('f-firstName').value = s.firstName;
      if (s.lastName) document.getElementById('f-lastName').value = s.lastName;
      if (s.gender) document.getElementById('f-gender').value = s.gender;
      if (s.oldClassRoom) document.getElementById('f-oldClassRoom').value = s.oldClassRoom;
      if (s.oldRoomNo) document.getElementById('f-oldRoomNo').value = s.oldRoomNo;
      if (s.race) document.getElementById('f-race').value = s.race;
      if (s.nationality) document.getElementById('f-nationality').value = s.nationality;
      if (s.religion) document.getElementById('f-religion').value = s.religion;
      if (s.weight) document.getElementById('f-weight').value = s.weight;
      if (s.height) document.getElementById('f-height').value = s.height;
      if (s.bloodGroup) document.getElementById('f-bloodGroup').value = s.bloodGroup;

      if (s.regHouseNo) document.getElementById('f-regHouseNo').value = s.regHouseNo;
      if (s.regMoo) document.getElementById('f-regMoo').value = s.regMoo;
      if (s.villageName) document.getElementById('f-villageName').value = s.villageName;

      if (s.regProvince) {
        setGeoValues('reg', s.regProvince, s.regDistrict, s.regSubDistrict);
      }

      if (s.fatherPrefix) document.getElementById('f-fatherPrefix').value = s.fatherPrefix;
      if (s.fatherFirstName) document.getElementById('f-fatherFirstName').value = s.fatherFirstName;
      if (s.fatherLastName) document.getElementById('f-fatherLastName').value = s.fatherLastName;
      if (s.fatherJob) document.getElementById('f-fatherJob').value = s.fatherJob;

      if (s.motherPrefix) document.getElementById('f-motherPrefix').value = s.motherPrefix;
      if (s.motherFirstName) document.getElementById('f-motherFirstName').value = s.motherFirstName;
      if (s.motherLastName) document.getElementById('f-motherLastName').value = s.motherLastName;
      if (s.motherJob) document.getElementById('f-motherJob').value = s.motherJob;

      if (s.guardianPrefix) document.getElementById('f-guardianPrefix').value = s.guardianPrefix;
      if (s.guardianFirstName) document.getElementById('f-guardianFirstName').value = s.guardianFirstName;
      if (s.guardianLastName) document.getElementById('f-guardianLastName').value = s.guardianLastName;
      if (s.guardianRel) document.getElementById('f-guardianRel').value = s.guardianRel;
      if (s.guardianJob) document.getElementById('f-guardianJob').value = s.guardianJob;

      alert(`ดึงข้อมูลของ ${s.prefix}${s.firstName} ${s.lastName} เรียบร้อยแล้ว กรุณาตรวจสอบและกรอกเกรด 5 เทอมเพิ่มเติม`);
    } else {
      alert(json.message || 'ไม่พบข้อมูลนักเรียน');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการค้นหา: ' + err.message);
  }
}

// ================= ฐานข้อมูลจังหวัด / อำเภอ / ตำบล / โรงพยาบาล =================
async function loadThaiGeoData() {
  try {
    const res = await fetch('https://raw.githubusercontent.com/kongvut/thai-province-data/master/api_province_with_amphure_tambon.json');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        state.geoData = data;
      }
    }
  } catch (e) {
    console.warn('ใช้ข้อมูลภูมิศาสตร์ชุดนครปฐมสำรอง');
  }
}

function initAllGeoSelects() {
  const oldProv = document.getElementById('f-oldSchoolProvince');
  oldProv.innerHTML = '';
  state.geoData.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.name_th;
    opt.textContent = p.name_th;
    if (p.name_th === 'นครปฐม') opt.selected = true;
    oldProv.appendChild(opt);
  });

  ['reg', 'cur', 'birth'].forEach(prefix => {
    setGeoValues(prefix, 'นครปฐม', 'นครชัยศรี', 'นครชัยศรี');
  });
}

function setGeoValues(prefix, provName, distName, subName) {
  const provSel = document.getElementById(`f-${prefix}Province`);
  const distSel = document.getElementById(`f-${prefix}District`);
  const subSel = document.getElementById(`f-${prefix}SubDistrict`);

  provSel.innerHTML = '';
  state.geoData.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.name_th;
    opt.textContent = p.name_th;
    if (p.name_th === provName) opt.selected = true;
    provSel.appendChild(opt);
  });

  onGeoProvinceChange(prefix, distName, subName);
}

function onGeoProvinceChange(prefix, targetDist = null, targetSub = null) {
  const provName = document.getElementById(`f-${prefix}Province`).value;
  const distSel = document.getElementById(`f-${prefix}District`);
  const provObj = state.geoData.find(p => p.name_th === provName) || state.geoData[0];

  distSel.innerHTML = '';
  (provObj.amphure || []).forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.name_th;
    opt.textContent = a.name_th;
    if (targetDist && a.name_th === targetDist) opt.selected = true;
    distSel.appendChild(opt);
  });

  onGeoDistrictChange(prefix, targetSub);
}

function onGeoDistrictChange(prefix, targetSub = null) {
  const provName = document.getElementById(`f-${prefix}Province`).value;
  const distName = document.getElementById(`f-${prefix}District`).value;
  const subSel = document.getElementById(`f-${prefix}SubDistrict`);

  const provObj = state.geoData.find(p => p.name_th === provName) || state.geoData[0];
  const distObj = (provObj.amphure || []).find(a => a.name_th === distName) || (provObj.amphure || [])[0];

  subSel.innerHTML = '';
  (distObj.tambon || []).forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.name_th;
    opt.textContent = t.name_th;
    opt.dataset.zip = t.zip_code || '';
    if (targetSub && t.name_th === targetSub) opt.selected = true;
    subSel.appendChild(opt);
  });

  onGeoSubDistrictChange(prefix);
}

function onGeoSubDistrictChange(prefix) {
  const subSel = document.getElementById(`f-${prefix}SubDistrict`);
  const selectedOpt = subSel.options[subSel.selectedIndex];
  const zipInput = document.getElementById(`f-${prefix}Zipcode`);
  if (zipInput && selectedOpt && selectedOpt.dataset.zip) {
    zipInput.value = selectedOpt.dataset.zip;
  }
  if (prefix === 'reg') {
    autoDetectM1ServiceArea();
  }
}

function initHospitalDropdown() {
  const sel = document.getElementById('f-birthHospitalPreset');
  sel.innerHTML = '';
  BIRTH_HOSPITALS.forEach((h, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = h.label;
    sel.appendChild(opt);
  });
}

function onBirthHospitalChange() {
  const idx = parseInt(document.getElementById('f-birthHospitalPreset').value, 10);
  const h = BIRTH_HOSPITALS[idx];
  const customWrap = document.getElementById('birth-custom-hospital-wrap');
  const customInput = document.getElementById('f-birthHospital');

  if (h.name === 'CUSTOM') {
    customWrap.classList.remove('hidden');
    customInput.value = '';
    customInput.required = true;
  } else {
    customWrap.classList.add('hidden');
    customInput.value = h.name;
    customInput.required = false;
    setGeoValues('birth', h.prov, h.dist, h.sub);
  }
}

function initM1SchoolDropdown() {
  const sel = document.getElementById('f-m1SchoolPreset');
  sel.innerHTML = '<option value="">-- เลือกโรงเรียนในเขตพื้นที่บริการ / อื่นๆ --</option>';
  SERVICE_SCHOOLS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = `${s} (ในเขตพื้นที่บริการ)`;
    sel.appendChild(opt);
  });
  const otherOpt = document.createElement('option');
  otherOpt.value = 'OTHER';
  otherOpt.textContent = 'โรงเรียนอื่นๆ (นอกเขตพื้นที่บริการ - พิมพ์ชื่อเอง)';
  sel.appendChild(otherOpt);
}

function onM1SchoolPresetChange() {
  const val = document.getElementById('f-m1SchoolPreset').value;
  const schoolInput = document.getElementById('f-oldSchool');
  if (val && val !== 'OTHER') {
    schoolInput.value = val;
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  } else if (val === 'OTHER') {
    schoolInput.value = '';
    schoolInput.focus();
  }
  autoDetectM1ServiceArea();
}

function autoDetectM1ServiceArea() {
  const prov = document.getElementById('f-regProvince').value;
  const dist = document.getElementById('f-regDistrict').value;
  const sub = document.getElementById('f-regSubDistrict').value;
  const school = document.getElementById('f-oldSchool').value.trim();

  const inSub = prov === 'นครปฐม' && dist === 'นครชัยศรี' && SERVICE_SUBDISTRICTS.includes(sub);
  const inSchool = SERVICE_SCHOOLS.includes(school);

  const radios = document.getElementsByName('f-serviceArea');
  radios.forEach(r => {
    r.checked = (inSub || inSchool) ? (r.value === 'IN_AREA') : (r.value === 'OUT_AREA');
  });
}

// ================= ตัวช่วยคัดลอกและคำนวณในฟอร์ม =================
function syncGenderFromPrefix() {
  const p = document.getElementById('f-prefix').value;
  document.getElementById('f-gender').value = (p === 'เด็กชาย' || p === 'นาย') ? 'ชาย' : 'หญิง';
}

function copyRegToCurrentAddress() {
  document.getElementById('f-curHouseNo').value = document.getElementById('f-regHouseNo').value;
  document.getElementById('f-curMoo').value = document.getElementById('f-regMoo').value;
  document.getElementById('f-curSoi').value = document.getElementById('f-regSoi').value;
  document.getElementById('f-curRoad').value = document.getElementById('f-regRoad').value;
  setGeoValues(
    'cur',
    document.getElementById('f-regProvince').value,
    document.getElementById('f-regDistrict').value,
    document.getElementById('f-regSubDistrict').value
  );
  document.getElementById('f-curZipcode').value = document.getElementById('f-regZipcode').value;
}

function toggleTransportCost() {
  const type = document.getElementById('f-transportCostType').value;
  const amt = document.getElementById('f-transportCostAmount');
  amt.disabled = type === 'ฟรี';
  if (type === 'ฟรี') amt.value = '';
}

function calcSiblings() {
  const b = parseInt(document.getElementById('f-siblingBrothers').value, 10) || 0;
  const s = parseInt(document.getElementById('f-siblingSisters').value, 10) || 0;
  const yb = parseInt(document.getElementById('f-siblingYoungerBrothers').value, 10) || 0;
  const ys = parseInt(document.getElementById('f-siblingYoungerSisters').value, 10) || 0;
  document.getElementById('f-siblingTotal').value = b + s + yb + ys;
}

function calcParentsIncome() {
  const f = parseFloat(document.getElementById('f-fatherIncome').value) || 0;
  const m = parseFloat(document.getElementById('f-motherIncome').value) || 0;
  document.getElementById('f-parentsTotalIncome').value = f + m;
}

function copyParentToGuardian(who) {
  const prefix = who === 'father' ? 'father' : 'mother';
  document.getElementById('f-guardianPrefix').value = document.getElementById(`f-${prefix}Prefix`).value;
  document.getElementById('f-guardianFirstName').value = document.getElementById(`f-${prefix}FirstName`).value;
  document.getElementById('f-guardianLastName').value = document.getElementById(`f-${prefix}LastName`).value;
  document.getElementById('f-guardianIdCard').value = document.getElementById(`f-${prefix}IdCard`).value;
  document.getElementById('f-guardianRel').value = who === 'father' ? 'บิดา' : 'มารดา';
  document.getElementById('f-guardianJob').value = document.getElementById(`f-${prefix}Job`).value;
  document.getElementById('f-guardianIncome').value = document.getElementById(`f-${prefix}Income`).value;
  document.getElementById('f-guardianPhone').value = document.getElementById(`f-${prefix}Phone`).value;
}

function clearGuardianFields() {
  ['Prefix', 'FirstName', 'LastName', 'IdCard', 'Rel', 'Job', 'Phone'].forEach(k => {
    document.getElementById(`f-guardian${k}`).value = '';
  });
  document.getElementById('f-guardianIncome').value = 0;
}

function populateFormFromRecord(r) {
  const simpleFields = [
    'oldStudentId', 'oldClassRoom', 'oldRoomNo', 'prefix', 'firstName', 'lastName', 'nickName',
    'gender', 'age', 'nationality', 'race', 'religion', 'bloodGroup', 'weight', 'height',
    'disabilityStatus', 'disabilityType', 'specialSkill', 'phone', 'oldSchool', 'oldSchoolProvince',
    'gpa5', 'gpaSci', 'gpaMath', 'gpaEng', 'plan1', 'plan2', 'plan3', 'plan4', 'plan5',
    'houseCode', 'villageName', 'regHouseNo', 'regMoo', 'regSoi', 'regRoad', 'regZipcode',
    'curHouseNo', 'curMoo', 'curSoi', 'curRoad', 'curZipcode',
    'distanceKm', 'transportMode', 'transportCostType', 'transportCostAmount',
    'siblingBrothers', 'siblingSisters', 'siblingYoungerBrothers', 'siblingYoungerSisters',
    'siblingTotal', 'siblingInSchool', 'liveWith', 'liveWithOther',
    'fatherPrefix', 'fatherFirstName', 'fatherLastName', 'fatherIdCard', 'fatherJob', 'fatherWorkplace', 'fatherIncome', 'fatherPhone', 'fatherBlood',
    'motherPrefix', 'motherFirstName', 'motherLastName', 'motherIdCard', 'motherJob', 'motherWorkplace', 'motherIncome', 'motherPhone', 'motherBlood',
    'parentsTotalIncome', 'guardianPrefix', 'guardianFirstName', 'guardianLastName', 'guardianIdCard', 'guardianRel', 'guardianJob', 'guardianIncome', 'guardianPhone'
  ];

  simpleFields.forEach(key => {
    const el = document.getElementById(`f-${key}`);
    if (el && r[key] !== undefined && r[key] !== '') {
      el.value = r[key];
    }
  });

  if (r.regProvince) setGeoValues('reg', r.regProvince, r.regDistrict, r.regSubDistrict);
  if (r.curProvince) setGeoValues('cur', r.curProvince, r.curDistrict, r.curSubDistrict);
  if (r.birthHospital) {
    const idx = BIRTH_HOSPITALS.findIndex(h => h.name === r.birthHospital);
    if (idx >= 0) {
      document.getElementById('f-birthHospitalPreset').value = String(idx);
      onBirthHospitalChange();
    } else {
      document.getElementById('f-birthHospitalPreset').value = String(BIRTH_HOSPITALS.length - 1);
      onBirthHospitalChange();
      document.getElementById('f-birthHospital').value = r.birthHospital;
      if (r.birthProvince) setGeoValues('birth', r.birthProvince, r.birthDistrict, r.birthSubDistrict);
    }
  }
  document.getElementById('f-creditBank').checked = r.creditBank === 'ใช่' || r.creditBank === true;
  if (r.gpa5) updateEligiblePlans();
  toggleTransportCost();
}

// ================= บันทึกข้อมูลลง Google Sheets =================
async function submitApplicationForm(event) {
  event.preventDefault();

  const studentId = state.gateIdNumber;
  const fId = document.getElementById('f-fatherIdCard').value.trim();
  const mId = document.getElementById('f-motherIdCard').value.trim();
  const gId = document.getElementById('f-guardianIdCard').value.trim();

  if ((fId && fId === studentId) || (mId && mId === studentId) || (gId && gId === studentId)) {
    alert('เลขบัตรประจำตัวประชาชนของบิดา/มารดา/ผู้ปกครอง ต้องไม่ซ้ำกับเลขบัตรของนักเรียน');
    return;
  }

  const hospIdx = parseInt(document.getElementById('f-birthHospitalPreset').value, 10);
  const hospObj = BIRTH_HOSPITALS[hospIdx];
  const birthHospitalFinal = hospObj.name === 'CUSTOM'
    ? document.getElementById('f-birthHospital').value.trim()
    : hospObj.name;

  const stTypeRadio = document.querySelector('input[name="f-studentType"]:checked');
  const serviceRadio = document.querySelector('input[name="f-serviceArea"]:checked');

  const statusChecked = Array.from(document.querySelectorAll('input[name="f-parentsStatus"]:checked')).map(c => c.value).join(', ');
  const docsChecked = Array.from(document.querySelectorAll('input[name="f-docCheck"]:checked')).map(c => c.value).join(', ');

  const formData = {
    round: state.selectedMenu.key,
    subType: state.selectedMenu.subType,
    idType: state.gateIdType,
    idNumber: studentId,
    studentType: state.selectedMenu.key === 'M4_Quota' ? 'M3_OLD' : (stTypeRadio ? stTypeRadio.value : ''),
    oldStudentId: document.getElementById('f-oldStudentId').value.trim(),
    oldClassRoom: document.getElementById('f-oldClassRoom').value.trim(),
    oldRoomNo: document.getElementById('f-oldRoomNo').value.trim(),
    prefix: document.getElementById('f-prefix').value,
    firstName: document.getElementById('f-firstName').value.trim(),
    lastName: document.getElementById('f-lastName').value.trim(),
    nickName: document.getElementById('f-nickName').value.trim(),
    gender: document.getElementById('f-gender').value,
    birthDate: state.gateBirthDate,
    age: document.getElementById('f-age').value,
    nationality: document.getElementById('f-nationality').value.trim(),
    race: document.getElementById('f-race').value.trim(),
    religion: document.getElementById('f-religion').value.trim(),
    bloodGroup: document.getElementById('f-bloodGroup').value,
    weight: document.getElementById('f-weight').value,
    height: document.getElementById('f-height').value,
    disabilityStatus: document.getElementById('f-disabilityStatus').value,
    disabilityType: document.getElementById('f-disabilityType').value,
    specialSkill: document.getElementById('f-specialSkill').value.trim(),
    phone: document.getElementById('f-phone').value.trim(),
    homePhone: '',
    oldSchool: document.getElementById('f-oldSchool').value.trim(),
    oldSchoolProvince: document.getElementById('f-oldSchoolProvince').value,
    serviceArea: serviceRadio ? serviceRadio.value : '',
    gpa5: document.getElementById('f-gpa5').value,
    gpaSci: document.getElementById('f-gpaSci').value,
    gpaMath: document.getElementById('f-gpaMath').value,
    gpaEng: document.getElementById('f-gpaEng').value,
    plan1: (document.getElementById('f-plan1') || {}).value || '',
    plan2: (document.getElementById('f-plan2') || {}).value || '',
    plan3: (document.getElementById('f-plan3') || {}).value || '',
    plan4: (document.getElementById('f-plan4') || {}).value || '',
    plan5: (document.getElementById('f-plan5') || {}).value || '',
    creditBank: document.getElementById('f-creditBank').checked ? 'ใช่' : 'ไม่ใช่',
    houseCode: document.getElementById('f-houseCode').value.trim(),
    villageName: document.getElementById('f-villageName').value.trim(),
    houseName: '',
    regHouseNo: document.getElementById('f-regHouseNo').value.trim(),
    regMoo: document.getElementById('f-regMoo').value.trim(),
    regSoi: document.getElementById('f-regSoi').value.trim(),
    regRoad: document.getElementById('f-regRoad').value.trim(),
    regSubDistrict: document.getElementById('f-regSubDistrict').value,
    regDistrict: document.getElementById('f-regDistrict').value,
    regProvince: document.getElementById('f-regProvince').value,
    regZipcode: document.getElementById('f-regZipcode').value.trim(),
    curSameAsReg: '',
    curHouseNo: document.getElementById('f-curHouseNo').value.trim(),
    curMoo: document.getElementById('f-curMoo').value.trim(),
    curSoi: document.getElementById('f-curSoi').value.trim(),
    curRoad: document.getElementById('f-curRoad').value.trim(),
    curSubDistrict: document.getElementById('f-curSubDistrict').value,
    curDistrict: document.getElementById('f-curDistrict').value,
    curProvince: document.getElementById('f-curProvince').value,
    curZipcode: document.getElementById('f-curZipcode').value.trim(),
    distanceKm: document.getElementById('f-distanceKm').value,
    transportMode: document.getElementById('f-transportMode').value,
    transportCostType: document.getElementById('f-transportCostType').value,
    transportCostAmount: document.getElementById('f-transportCostAmount').value,
    birthHospital: birthHospitalFinal,
    birthSubDistrict: document.getElementById('f-birthSubDistrict').value,
    birthDistrict: document.getElementById('f-birthDistrict').value,
    birthProvince: document.getElementById('f-birthProvince').value,
    siblingBrothers: document.getElementById('f-siblingBrothers').value,
    siblingSisters: document.getElementById('f-siblingSisters').value,
    siblingYoungerBrothers: document.getElementById('f-siblingYoungerBrothers').value,
    siblingYoungerSisters: document.getElementById('f-siblingYoungerSisters').value,
    siblingTotal: document.getElementById('f-siblingTotal').value,
    siblingInSchool: document.getElementById('f-siblingInSchool').value,
    liveWith: document.getElementById('f-liveWith').value,
    liveWithOther: document.getElementById('f-liveWithOther').value.trim(),
    fatherPrefix: document.getElementById('f-fatherPrefix').value.trim(),
    fatherFirstName: document.getElementById('f-fatherFirstName').value.trim(),
    fatherLastName: document.getElementById('f-fatherLastName').value.trim(),
    fatherIdCard: fId,
    fatherJob: document.getElementById('f-fatherJob').value.trim(),
    fatherWorkplace: document.getElementById('f-fatherWorkplace').value.trim(),
    fatherIncome: document.getElementById('f-fatherIncome').value,
    fatherPhone: document.getElementById('f-fatherPhone').value.trim(),
    fatherBlood: document.getElementById('f-fatherBlood').value,
    motherPrefix: document.getElementById('f-motherPrefix').value.trim(),
    motherFirstName: document.getElementById('f-motherFirstName').value.trim(),
    motherLastName: document.getElementById('f-motherLastName').value.trim(),
    motherIdCard: mId,
    motherJob: document.getElementById('f-motherJob').value.trim(),
    motherWorkplace: document.getElementById('f-motherWorkplace').value.trim(),
    motherIncome: document.getElementById('f-motherIncome').value,
    motherPhone: document.getElementById('f-motherPhone').value.trim(),
    motherBlood: document.getElementById('f-motherBlood').value,
    parentsTotalIncome: document.getElementById('f-parentsTotalIncome').value,
    parentsStatus: statusChecked,
    parentsStatusOther: '',
    guardianChoice: '',
    guardianPrefix: document.getElementById('f-guardianPrefix').value.trim(),
    guardianFirstName: document.getElementById('f-guardianFirstName').value.trim(),
    guardianLastName: document.getElementById('f-guardianLastName').value.trim(),
    guardianIdCard: gId,
    guardianRel: document.getElementById('f-guardianRel').value.trim(),
    guardianJob: document.getElementById('f-guardianJob').value.trim(),
    guardianIncome: document.getElementById('f-guardianIncome').value,
    guardianPhone: document.getElementById('f-guardianPhone').value.trim(),
    guardianBlood: '',
    docChecklist: docsChecked,
    docOther: '',
    staffRemark: ''
  };

  showLoading(true, 'กำลังบันทึกใบสมัครและสร้างเลขลำดับ...');
  try {
    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'saveApplication',
        round: state.selectedMenu.key,
        data: formData
      })
    });
    const json = await res.json();
    showLoading(false);

    if (json.status === 'SUCCESS') {
      state.existingRecord = json.record;
      state.currentRecordForPrint = json.record;
      alert(`บันทึกข้อมูลเรียบร้อยแล้ว! ลำดับกรอกใบสมัครของคุณคือหมายเลข ${json.appNo}`);
      openPrintPreview('application');
    } else {
      alert(json.message || 'บันทึกข้อมูลไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' + err.message);
  }
}
