/**
- ระบบรับสมัครนักเรียน Online ปีการศึกษา 2570 - โรงเรียนภัทรญาณวิทยา
- อัปเดต: รองรับรหัส G (G-code), แนบ/ย่อขนาดรูปถ่ายผู้สมัคร, ปรับพรีวิว A4 พอดีจอมือถือ,
-         โหลดสถานะเปิด-ปิดหน้าแรกทันที (Cache Config), โหลดข้อมูล 77 จังหวัดครบทุกช่อง,
-         เติมเลข 0 หน้าเบอร์โทร/เลขบัตรอัตโนมัติ,
-         บังคับรหัสประจำบ้าน 11 หลัก (ตัดขีด/เว้นวรรคอัตโนมัติ, ยกเว้นรหัส G/Passport) + Pop-up ภาพจำลอง ท.ร.14,
-         ปรับชื่อแผนห้องเพชรภัทร SMART + เช็กอังกฤษ 3.00, ล็อกแผนเงื่อนไขพิเศษ ม.4 + ยกเว้น GPAX 2.00, Pop-up คุณสมบัติทุกแผน,
-         แก้การจับคู่ชื่ออำเภอ/ตำบล (รองรับคำนำหน้า อำเภอ/เขต/ตำบล/แขวง จากข้อมูล 77 จังหวัด v3)
 */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzP17ytiivgnmxrmRcW0Yoc_IedwKfGGvWnBeRZl4JY7xJsKyxlvL2l_ENgs3GBU0kL-g/exec';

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

const DROPDOWN_OPTIONS = {
  race: ['ไทย', 'จีน', 'เมียนมา', 'ลาว', 'กัมพูชา', 'อื่นๆ'],
  nationality: ['ไทย', 'เมียนมา', 'ลาว', 'กัมพูชา', 'จีน', 'อื่นๆ'],
  religion: ['พุทธ', 'อิสลาม', 'คริสต์', 'ฮินดู', 'ซิกข์', 'ไม่มีศาสนา', 'อื่นๆ'],
  fatherPrefix: [
    'นาย', 'ว่าที่ร้อยตรี', 'ร้อยตำรวจตรี', 'ร้อยตำรวจโท', 'ร้อยตำรวจเอก',
    'พันตำรวจตรี', 'พันตำรวจโท', 'พันตำรวจเอก', 'จ่าสิบเอก', 'ดร.', 'อื่นๆ'
  ],
  motherPrefix: [
    'นาง', 'นางสาว', 'ว่าที่ร้อยตรีหญิง', 'ร้อยตำรวจเอกหญิง', 'ดร.', 'อื่นๆ'
  ],
  guardianPrefix: [
    'นาย', 'นาง', 'นางสาว', 'ว่าที่ร้อยตรี', 'ว่าที่ร้อยตรีหญิง', 'ดร.', 'อื่นๆ'
  ],
  guardianRel: [
    'บิดา', 'มารดา', 'ปู่', 'ย่า', 'ตา', 'ยาย', 'ลุง', 'ป้า', 'น้า', 'อา', 'พี่ชาย', 'พี่สาว', 'อื่นๆ'
  ],
  job: [
    'รับจ้างทั่วไป',
    'เกษตรกร / ทำสวน / ทำนา',
    'ค้าขาย / ธุรกิจส่วนตัว',
    'พนักงานบริษัทเอกชน',
    'พนักงานโรงงาน',
    'รับราชการ / พนักงานรัฐวิสาหกิจ',
    'พนักงานราชการ / ลูกจ้างหน่วยงานรัฐ',
    'แม่บ้าน / พ่อบ้าน',
    'ไม่ได้ประกอบอาชีพ',
    'อื่นๆ'
  ]
};

const M4_SPECIAL_PLAN_NAME = 'พหุศักยภาพ (อาหาร ดนตรี กีฬา ศิลปะ)';

const M4_STUDY_PLANS = [
  { name: '(ห้องเพชรภัทร SMART) วิทยาศาสตร์และคณิตศาสตร์', minGpa: 3.00, minSci: 3.00, minMath: 3.00, minEng: 3.00 },
  { name: 'วิทยาศาสตร์ - คณิตศาสตร์', minGpa: 2.50, minSci: 2.50, minMath: 2.50, minEng: 0 },
  { name: 'สถาปัตย์และนวัตกรรมเทคโนโลยี', minGpa: 2.00, minSci: 2.50, minMath: 0, minEng: 0 },
  { name: 'ภาษาและสังคมศาสตร์', minGpa: 2.00, minSci: 0, minMath: 0, minEng: 2.50 },
  { name: M4_SPECIAL_PLAN_NAME, minGpa: 2.00, minSci: 0, minMath: 0, minEng: 0 }
];

const M1_STUDY_PLANS = ['ห้องเพชรภัทร', 'ทั่วไป'];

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

const BIRTH_HOSPITALS = [
  { label: '-- เลือกโรงพยาบาลที่เกิด (เว้นว่างกรอกภายหลังได้) --', name: '', sub: '', dist: '', prov: '' },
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

const ALL_77_PROVINCES = [
  'กระบี่', 'กรุงเทพมหานคร', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร',
  'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท',
  'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง',
  'ตราด', 'ตาก', 'นครนายก', 'นครปฐม', 'นครพนม',
  'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส',
  'น่าน', 'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์',
  'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 'พะเยา', 'พังงา',
  'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์',
  'แพร่', 'ภูเก็ต', 'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน',
  'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง',
  'ราชบุรี', 'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย',
  'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ',
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี',
  'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย',
  'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์',
  'อุทัยธานี', 'อุบลราชธานี'
];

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

let state = {
  config: {},
  selectedMenu: null,
  gateIdType: 'THAI_ID',
  gateIdNumber: '',
  gateBirthDate: '',
  isRoundOpen: false,
  existingRecord: null,
  currentRecordForPrint: null,
  geoData: FALLBACK_GEO,
  photoBase64: '',
  photoUrl: '',
  photoRemoved: false,
  printPreviewZoom100: false
};

let autoSaveTimer = null;
let printResizeTimer = null;
let suppressAutoServiceArea = false;

// ================= ตัวช่วย Pop-up เกณฑ์คุณสมบัติทุกแผนการเรียน =================
function openPlanCriteriaModal() {
  const modal = document.getElementById('plan-criteria-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closePlanCriteriaModal() {
  const modal = document.getElementById('plan-criteria-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

window.openPlanCriteriaModal = openPlanCriteriaModal;
window.closePlanCriteriaModal = closePlanCriteriaModal;

// ================= ตัวช่วยรหัสประจำบ้าน 11 หลัก + Pop-up ภาพจำลอง =================
function sanitizeHouseCode(raw) {
  return String(raw || '').replace(/\D/g, '').slice(0, 11);
}

function isHouseCodeExempt() {
  const idType = String(state.gateIdType || '').trim().toUpperCase();
  const idNum = String(state.gateIdNumber || '').trim().toUpperCase();
  return idType === 'PASSPORT' || idNum.startsWith('G');
}

function syncHouseCodeRequirementUI() {
  const input = document.getElementById('f-houseCode');
  const reqMark = document.getElementById('f-houseCode-req');
  const hintEl = document.getElementById('f-houseCode-hint');
  const errEl = document.getElementById('f-houseCode-error');
  if (!input) return;

  const exempt = isHouseCodeExempt();
  input.required = !exempt;
  if (reqMark) reqMark.style.display = exempt ? 'none' : 'inline';
  if (hintEl) {
    hintEl.textContent = exempt
      ? 'กรณีรหัส G หรือ Passport สามารถเว้นว่างได้ (หากกรอก ต้องเป็นตัวเลขครบ 11 หลัก)'
      : 'บังคับกรอกตัวเลขครบ 11 หลัก ระบบตัดขีด (-) และเว้นวรรคให้อัตโนมัติ';
  }
  if (exempt && !sanitizeHouseCode(input.value)) {
    input.classList.remove('input-valid', 'input-invalid');
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
  }
}

function validateHouseCode(showError = true) {
  const input = document.getElementById('f-houseCode');
  const errEl = document.getElementById('f-houseCode-error');
  if (!input) return true;

  const cleaned = sanitizeHouseCode(input.value);
  input.value = cleaned;

  const exempt = isHouseCodeExempt();
  let msg = '';

  if (!cleaned) {
    if (!exempt) {
      msg = 'กรุณากรอกรหัสประจำบ้านให้ครบ 11 หลัก';
    }
  } else if (cleaned.length !== 11) {
    msg = `รหัสประจำบ้านต้องมีตัวเลขครบ 11 หลัก (ปัจจุบันกรอก ${cleaned.length}/11 หลัก)`;
  }

  if (msg) {
    input.classList.remove('input-valid');
    if (showError) {
      input.classList.add('input-invalid');
      if (errEl) {
        errEl.textContent = msg;
        errEl.classList.remove('hidden');
      }
    }
    return false;
  }

  input.classList.remove('input-invalid');
  if (cleaned.length === 11) {
    input.classList.add('input-valid');
  } else {
    input.classList.remove('input-valid');
  }
  if (errEl) {
    errEl.textContent = '';
    errEl.classList.add('hidden');
  }
  return true;
}

function openHouseCodeGuideModal() {
  const modal = document.getElementById('house-code-guide-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeHouseCodeGuideModal() {
  const modal = document.getElementById('house-code-guide-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function initHouseCodeValidation() {
  const input = document.getElementById('f-houseCode');
  if (input) {
    input.addEventListener('input', () => {
      const cleaned = sanitizeHouseCode(input.value);
      if (input.value !== cleaned) input.value = cleaned;
      if (cleaned.length === 11) {
        validateHouseCode(true);
      } else if (cleaned.length === 0) {
        validateHouseCode(false);
      } else {
        input.classList.remove('input-valid');
      }
    });
    input.addEventListener('blur', () => validateHouseCode(true));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeHouseCodeGuideModal();
      closePlanCriteriaModal();
    }
  });
}

window.openHouseCodeGuideModal = openHouseCodeGuideModal;
window.closeHouseCodeGuideModal = closeHouseCodeGuideModal;

// ================= ตัวช่วยจัดรูปแบบเบอร์โทร / เลขบัตร / รหัส G / รูปภาพ =================
function normalizePhoneStr(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) {
    return '0' + digits;
  }
  if (digits.length === 8 && /^[23457]/.test(digits)) {
    return '0' + digits;
  }
  return digits;
}

function normalizeId13Str(id, idType = 'THAI_ID') {
  const raw = String(id || '').trim();
  if (!raw) return '';
  if (idType === 'PASSPORT') return raw;
  const upper = raw.toUpperCase().replace(/[^0-9G]/g, '');
  if (upper.startsWith('G')) {
    return 'G' + upper.slice(1).replace(/[^0-9]/g, '');
  }
  const digits = upper.replace(/[^0-9]/g, '');
  if (digits.length >= 10 && digits.length <= 12) {
    return digits.padStart(13, '0');
  }
  return digits;
}

function normalizeRecordPhones(rec) {
  if (!rec) return rec;
  ['phone', 'homePhone', 'fatherPhone', 'motherPhone', 'guardianPhone'].forEach(k => {
    if (rec[k]) rec[k] = normalizePhoneStr(rec[k]);
  });
  if (rec.idNumber) rec.idNumber = normalizeId13Str(rec.idNumber, rec.idType || 'THAI_ID');
  ['fatherIdCard', 'motherIdCard', 'guardianIdCard'].forEach(k => {
    if (rec[k]) rec[k] = normalizeId13Str(rec[k], 'THAI_ID');
  });
  if (rec.houseCode) rec.houseCode = sanitizeHouseCode(rec.houseCode);
  return rec;
}

function normalizePrefixValue(p) {
  const raw = String(p || '').trim();
  if (raw === 'ด.ช.') return 'เด็กชาย';
  if (raw === 'ด.ญ.') return 'เด็กหญิง';
  if (raw === 'น.ส.') return 'นางสาว';
  return raw;
}

function resolvePhotoDisplayUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (raw.startsWith('data:image/')) return raw;
  const m1 = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1) return `https://drive.google.com/thumbnail?id=${m1[1]}&sz=w600`;
  const m2 = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2 && raw.includes('drive.google.com')) {
    return `https://drive.google.com/thumbnail?id=${m2[1]}&sz=w600`;
  }
  return raw;
}
window.resolvePhotoDisplayUrl = resolvePhotoDisplayUrl;

// ================= เริ่มต้นระบบ =================
document.addEventListener('DOMContentLoaded', () => {
  try {
    const cachedCfg = localStorage.getItem('py70_cached_config');
    if (cachedCfg) state.config = JSON.parse(cachedCfg);
  } catch (e) {}

  initBirthDateDropdowns();
  initStandardDropdowns();
  initHospitalDropdown();
  initM1SchoolDropdown();
  initHouseCodeValidation();
  initAutoSaveListeners();

  renderPortalMenus();
  fetchRemoteConfig();

  initAllGeoSelects();
  loadThaiGeoData().then(() => refreshGeoDropdownsAfterLoad());

  window.addEventListener('resize', () => {
    const pw = document.getElementById('print-wrapper');
    if (!pw || pw.classList.contains('hidden')) return;
    clearTimeout(printResizeTimer);
    printResizeTimer = setTimeout(() => applyPrintPreviewScale(), 100);
  });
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

// ================= ระบบจัดการรูปถ่ายผู้สมัคร (ไม่บังคับแนบ) =================
function resetPhotoUI() {
  state.photoBase64 = '';
  state.photoUrl = '';
  state.photoRemoved = false;

  const fileEl = document.getElementById('f-photo-file');
  const imgEl = document.getElementById('f-photo-preview');
  const phEl = document.getElementById('f-photo-placeholder');
  const btnRemove = document.getElementById('f-btn-remove-photo');
  const statusEl = document.getElementById('f-photo-status');

  if (fileEl) fileEl.value = '';
  if (imgEl) {
    imgEl.src = '';
    imgEl.classList.add('hidden');
  }
  if (phEl) phEl.classList.remove('hidden');
  if (btnRemove) btnRemove.classList.add('hidden');
  if (statusEl) {
    statusEl.textContent = '';
    statusEl.className = 'text-xs text-slate-500 font-medium';
  }
}

function showPhotoPreview(src, statusText = '', statusClass = 'text-xs text-emerald-700 font-medium') {
  const imgEl = document.getElementById('f-photo-preview');
  const phEl = document.getElementById('f-photo-placeholder');
  const btnRemove = document.getElementById('f-btn-remove-photo');
  const statusEl = document.getElementById('f-photo-status');

  if (!src) {
    resetPhotoUI();
    return;
  }
  if (imgEl) {
    imgEl.src = src;
    imgEl.classList.remove('hidden');
    imgEl.onerror = () => {
      if (statusEl) {
        statusEl.textContent = 'ไม่สามารถโหลดพรีวิวรูปเดิมได้ (เลือกรูปใหม่เพื่ออัปเดตได้)';
        statusEl.className = 'text-xs text-amber-600 font-medium';
      }
    };
  }
  if (phEl) phEl.classList.add('hidden');
  if (btnRemove) btnRemove.classList.remove('hidden');
  if (statusEl) {
    statusEl.textContent = statusText;
    statusEl.className = statusClass;
  }
}

function handlePhotoSelect(event) {
  const input = event.target;
  const file = input && input.files && input.files[0];
  if (!file) return;

  const statusEl = document.getElementById('f-photo-status');
  if (!file.type || !file.type.startsWith('image/')) {
    alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG หรือ WebP)');
    input.value = '';
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    alert('ไฟล์รูปภาพมีขนาดใหญ่เกิน 15 MB กรุณาเลือกรูปที่มีขนาดเล็กลง');
    input.value = '';
    return;
  }

  if (statusEl) {
    statusEl.textContent = 'กำลังปรับขนาดรูปถ่าย...';
    statusEl.className = 'text-xs text-sky-700 font-medium';
  }

  const reader = new FileReader();
  reader.onerror = () => {
    alert('ไม่สามารถอ่านไฟล์รูปภาพได้ กรุณาลองเลือกใหม่อีกครั้ง');
    input.value = '';
    if (statusEl) statusEl.textContent = '';
  };
  reader.onload = (e) => {
    const img = new Image();
    img.onerror = () => {
      alert('เบราว์เซอร์ไม่รองรับรูปแบบรูปนี้ (เช่น HEIC) กรุณาใช้ไฟล์ JPG หรือ PNG หรือถ่ายรูปจากกล้องโดยตรง');
      input.value = '';
      if (statusEl) statusEl.textContent = '';
    };
    img.onload = () => {
      const maxW = 480;
      const maxH = 640;
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      if (dataUrl.length > 250000) {
        dataUrl = canvas.toDataURL('image/jpeg', 0.68);
      }

      const approxKB = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
      state.photoBase64 = dataUrl;
      state.photoRemoved = false;

      showPhotoPreview(
        dataUrl,
        `✓ เลือกรูปถ่ายแล้ว (พร้อมบันทึก ~${approxKB} KB)`,
        'text-xs text-emerald-700 font-semibold'
      );
      saveDraftToLocalStorage();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function removeSelectedPhoto() {
  const hadExisting = !!state.photoUrl;
  state.photoBase64 = '';
  state.photoUrl = '';
  state.photoRemoved = true;

  const fileEl = document.getElementById('f-photo-file');
  const imgEl = document.getElementById('f-photo-preview');
  const phEl = document.getElementById('f-photo-placeholder');
  const btnRemove = document.getElementById('f-btn-remove-photo');
  const statusEl = document.getElementById('f-photo-status');

  if (fileEl) fileEl.value = '';
  if (imgEl) {
    imgEl.src = '';
    imgEl.classList.add('hidden');
  }
  if (phEl) phEl.classList.remove('hidden');
  if (btnRemove) btnRemove.classList.add('hidden');
  if (statusEl) {
    statusEl.textContent = hadExisting ? 'นำรูปถ่ายออกแล้ว (กดบันทึกเพื่อยืนยัน)' : '';
    statusEl.className = 'text-xs text-amber-700 font-medium';
  }
  saveDraftToLocalStorage();
}

// ================= ระบบย่อ/ขยายพรีวิวเอกสาร A4 พอดีจอ =================
function applyPrintPreviewScale() {
  const target = document.getElementById('a4-render-target');
  const zoomBtn = document.getElementById('btn-toggle-print-zoom');
  if (!target) return;

  const sheets = Array.from(target.querySelectorAll('.a4-sheet'));
  if (sheets.length === 0) {
    if (zoomBtn) zoomBtn.classList.add('hidden');
    return;
  }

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

  const cs = window.getComputedStyle(target);
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const rawW = target.clientWidth || window.innerWidth;
  const availWidth = Math.max(240, Math.min(rawW, window.innerWidth) - padX - 4);

  const outers = Array.from(target.querySelectorAll('.a4-scale-outer'));
  const firstSheet = outers[0] ? outers[0].querySelector('.a4-sheet') : null;
  const baseWidth = (firstSheet && firstSheet.offsetWidth > 0) ? firstSheet.offsetWidth : 794;
  const fitScale = Math.min(1, availWidth / baseWidth);

  if (zoomBtn) {
    if (fitScale < 0.98) {
      zoomBtn.classList.remove('hidden');
      zoomBtn.textContent = state.printPreviewZoom100 ? '🔍 ย่อพอดีจอ' : '🔍 ขยาย 100%';
    } else {
      zoomBtn.classList.add('hidden');
      state.printPreviewZoom100 = false;
    }
  }

  const scale = state.printPreviewZoom100 ? 1 : fitScale;
  outers.forEach(outer => {
    const inner = outer.querySelector('.a4-scale-inner');
    const sheet = outer.querySelector('.a4-sheet');
    if (!inner || !sheet) return;
    const natW = sheet.offsetWidth > 0 ? sheet.offsetWidth : 794;
    const natH = sheet.offsetHeight > 0 ? sheet.offsetHeight : (inner.scrollHeight || 1123);

    inner.style.transform = scale < 0.999 ? `scale(${scale})` : 'none';
    outer.style.width = `${Math.ceil(natW * scale)}px`;
    outer.style.height = `${Math.ceil(natH * scale)}px`;
  });
}

function togglePrintPreviewZoom() {
  state.printPreviewZoom100 = !state.printPreviewZoom100;
  applyPrintPreviewScale();
}

function resetPrintPreviewZoom() {
  state.printPreviewZoom100 = false;
}

window.applyPrintPreviewScale = applyPrintPreviewScale;
window.togglePrintPreviewZoom = togglePrintPreviewZoom;
window.resetPrintPreviewZoom = resetPrintPreviewZoom;

// ================= ระบบจัดการ Dropdown + "อื่นๆ (ระบุเอง)" =================
function populateSelectOptions(selectId, items, placeholder = null, defaultValue = null) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = '';
  if (placeholder !== null) {
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = placeholder;
    sel.appendChild(ph);
  }
  items.forEach(item => {
    const opt = document.createElement('option');
    opt.value = item;
    opt.textContent = item === 'อื่นๆ' ? 'อื่นๆ (ระบุเอง)' : item;
    if (defaultValue && item === defaultValue) opt.selected = true;
    sel.appendChild(opt);
  });
}

function initStandardDropdowns() {
  populateSelectOptions('f-race', DROPDOWN_OPTIONS.race, null, 'ไทย');
  populateSelectOptions('f-nationality', DROPDOWN_OPTIONS.nationality, null, 'ไทย');
  populateSelectOptions('f-religion', DROPDOWN_OPTIONS.religion, null, 'พุทธ');

  populateSelectOptions('f-fatherPrefix', DROPDOWN_OPTIONS.fatherPrefix, null, 'นาย');
  populateSelectOptions('f-motherPrefix', DROPDOWN_OPTIONS.motherPrefix, null, 'นาง');
  populateSelectOptions('f-guardianPrefix', DROPDOWN_OPTIONS.guardianPrefix, '-- เลือกคำนำหน้า --', '');
  populateSelectOptions('f-guardianRel', DROPDOWN_OPTIONS.guardianRel, '-- เลือกความสัมพันธ์ --', '');

  populateSelectOptions('f-fatherJob', DROPDOWN_OPTIONS.job, '-- เลือกอาชีพ (เติมทีหลังได้) --', '');
  populateSelectOptions('f-motherJob', DROPDOWN_OPTIONS.job, '-- เลือกอาชีพ (เติมทีหลังได้) --', '');
  populateSelectOptions('f-guardianJob', DROPDOWN_OPTIONS.job, '-- เลือกอาชีพ (เติมทีหลังได้) --', '');
}

function toggleOtherInput(selectId, otherInputId) {
  const sel = document.getElementById(selectId);
  const otherEl = document.getElementById(otherInputId);
  if (!sel || !otherEl) return;
  if (sel.value === 'อื่นๆ') {
    otherEl.classList.remove('hidden');
  } else {
    otherEl.classList.add('hidden');
    otherEl.value = '';
  }
}

function getSelectOrOtherValue(selectId, otherInputId) {
  const sel = document.getElementById(selectId);
  const otherEl = document.getElementById(otherInputId);
  if (!sel) return '';
  if (sel.value === 'อื่นๆ') {
    return otherEl ? otherEl.value.trim() : '';
  }
  return sel.value;
}

function setSelectOrOtherValue(selectId, otherInputId, value) {
  const sel = document.getElementById(selectId);
  const otherEl = document.getElementById(otherInputId);
  if (!sel) return;
  const val = String(value || '').trim();
  if (!val) {
    sel.selectedIndex = 0;
    if (otherEl) {
      otherEl.classList.add('hidden');
      otherEl.value = '';
    }
    return;
  }
  const exists = Array.from(sel.options).some(o => o.value === val && val !== 'อื่นๆ');
  if (exists) {
    sel.value = val;
    if (otherEl) {
      otherEl.classList.add('hidden');
      otherEl.value = '';
    }
  } else {
    sel.value = 'อื่นๆ';
    if (otherEl) {
      otherEl.classList.remove('hidden');
      otherEl.value = val;
    }
  }
}

// ================= ระบบ Auto-Save Draft ในเบราว์เซอร์ =================
function getDraftStorageKey() {
  if (!state.selectedMenu || !state.gateIdNumber) return null;
  return `py70_draft_${state.selectedMenu.key}_${state.selectedMenu.subType}_${state.gateIdNumber}`;
}

function initAutoSaveListeners() {
  const form = document.getElementById('admission-form');
  const handler = (e) => {
    if (e.target && e.target.type === 'file') return;
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(saveDraftToLocalStorage, 350);
  };
  form.addEventListener('input', handler);
  form.addEventListener('change', handler);
}

function saveDraftToLocalStorage() {
  const key = getDraftStorageKey();
  if (!key) return;
  const form = document.getElementById('admission-form');
  const draft = {
    savedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    fields: {},
    radios: {},
    checkboxes: {},
    photoRemoved: !!state.photoRemoved
  };

  if (state.photoBase64 && state.photoBase64.length <= 150000) {
    draft.photoBase64 = state.photoBase64;
  }

  form.querySelectorAll('input[id], select[id]').forEach(el => {
    if (el.readOnly || el.type === 'file') return;
    if (el.type === 'checkbox') {
      draft.fields[el.id] = el.checked;
    } else {
      draft.fields[el.id] = el.value;
    }
  });

  ['f-studentType', 'f-serviceArea'].forEach(name => {
    const checked = form.querySelector(`input[name="${name}"]:checked`);
    if (checked) draft.radios[name] = checked.value;
  });

  ['f-parentsStatus'].forEach(name => {
    draft.checkboxes[name] = Array.from(form.querySelectorAll(`input[name="${name}"]:checked`)).map(c => c.value);
  });

  const statusEl = document.getElementById('autosave-status');
  try {
    localStorage.setItem(key, JSON.stringify(draft));
    if (statusEl) {
      statusEl.textContent = `✓ บันทึกร่างอัตโนมัติแล้ว (${draft.savedAt} น.)`;
    }
  } catch (e) {
    try {
      delete draft.photoBase64;
      localStorage.setItem(key, JSON.stringify(draft));
      if (statusEl) {
        statusEl.textContent = `✓ บันทึกร่างข้อความแล้ว (${draft.savedAt} น.)`;
      }
    } catch (err) {
      console.warn('Auto-save skipped:', err);
    }
  }
}

function restoreDraftFromLocalStorage() {
  const key = getDraftStorageKey();
  if (!key) return false;
  const raw = localStorage.getItem(key);
  if (!raw) return false;

  try {
    const draft = JSON.parse(raw);
    const f = draft.fields || {};

    suppressAutoServiceArea = true;
    if (f['f-regProvince']) setGeoValues('reg', f['f-regProvince'], f['f-regDistrict'], f['f-regSubDistrict']);
    if (f['f-curProvince']) setGeoValues('cur', f['f-curProvince'], f['f-curDistrict'], f['f-curSubDistrict']);
    if (f['f-birthProvince']) setGeoValues('birth', f['f-birthProvince'], f['f-birthDistrict'], f['f-birthSubDistrict']);
    suppressAutoServiceArea = false;

    Object.keys(f).forEach(id => {
      if (id.includes('District') || id.includes('SubDistrict')) return;
      const el = document.getElementById(id);
      if (!el || el.readOnly || el.type === 'file') return;
      if (el.type === 'checkbox') {
        el.checked = !!f[id];
      } else {
        el.value = f[id];
      }
    });

    ['f-race', 'f-nationality', 'f-religion', 'f-fatherPrefix', 'f-motherPrefix', 'f-guardianPrefix', 'f-guardianRel', 'f-fatherJob', 'f-motherJob', 'f-guardianJob'].forEach(selId => {
      toggleOtherInput(selId, `${selId}Other`);
    });
    if (f['f-birthHospitalPreset']) onBirthHospitalChange();
    if (state.selectedMenu && state.selectedMenu.key.startsWith('M4')) updateEligiblePlans();
    toggleTransportCost();
    calcSiblings();
    calcParentsIncome();

    // ตัดขีดรหัสประจำบ้านจากร่างเก่า และตรวจสถานะ
    const houseCodeEl = document.getElementById('f-houseCode');
    if (houseCodeEl && houseCodeEl.value) {
      houseCodeEl.value = sanitizeHouseCode(houseCodeEl.value);
    }
    syncHouseCodeRequirementUI();

    Object.keys(draft.radios || {}).forEach(name => {
      const r = document.querySelector(`input[name="${name}"][value="${draft.radios[name]}"]`);
      if (r) r.checked = true;
    });

    const m4Box = document.getElementById('m4-student-type-box');
    if (m4Box && !m4Box.classList.contains('hidden')) {
      onM4StudentTypeChange();
    }

    Object.keys(draft.checkboxes || {}).forEach(name => {
      const vals = draft.checkboxes[name] || [];
      document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
        cb.checked = vals.includes(cb.value);
      });
    });

    if (draft.photoRemoved) {
      state.photoBase64 = '';
      state.photoUrl = '';
      state.photoRemoved = true;
      const imgEl = document.getElementById('f-photo-preview');
      const phEl = document.getElementById('f-photo-placeholder');
      const btnRemove = document.getElementById('f-btn-remove-photo');
      if (imgEl) { imgEl.src = ''; imgEl.classList.add('hidden'); }
      if (phEl) phEl.classList.remove('hidden');
      if (btnRemove) btnRemove.classList.add('hidden');
    } else if (draft.photoBase64) {
      state.photoBase64 = draft.photoBase64;
      state.photoRemoved = false;
      showPhotoPreview(draft.photoBase64, '✓ กู้คืนรูปถ่ายที่เลือกค้างไว้แล้ว', 'text-xs text-emerald-700 font-medium');
    }

    return true;
  } catch (e) {
    suppressAutoServiceArea = false;
    return false;
  }
}

function clearCurrentDraftAndReset() {
  const key = getDraftStorageKey();
  if (key) localStorage.removeItem(key);
  document.getElementById('draft-restored-banner').classList.add('hidden');
  setupFormForCurrentSelection(state.existingRecord, true);
}

// ================= การดึงการตั้งค่าและหน้าพอร์ทัล =================
async function fetchRemoteConfig() {
  try {
    const res = await fetch(`${SCRIPT_URL}?action=getConfig`);
    const json = await res.json();
    if (json.status === 'SUCCESS' && json.config) {
      state.config = json.config;
      try {
        localStorage.setItem('py70_cached_config', JSON.stringify(json.config));
      } catch (e) {}
      renderPortalMenus();
    }
  } catch (e) {
    console.warn('ใช้ค่าตั้งต้น Config:', e);
    renderPortalMenus(true);
  }
}

function renderPortalMenus(isFallback = false) {
  const container = document.getElementById('portal-menu-list');
  container.innerHTML = '';
  const hasConfig = Object.keys(state.config).length > 0;

  ADMISSION_MENUS.forEach((menu, idx) => {
    const cfg = state.config[menu.key] || {};
    const status = cfg.status || menu.defaultStatus;
    const period = cfg.periodText || menu.defaultPeriod;
    const isOpen = status === 'OPEN';

    let badgeText = isOpen ? 'เปิดรับสมัคร' : 'ปิดรับสมัคร / ดูข้อมูล';
    let badgeClass = isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500';

    if (!hasConfig && !isFallback) {
      badgeText = 'กำลังตรวจสอบ...';
      badgeClass = 'bg-amber-50 text-amber-700';
    }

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
      <span class="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${badgeClass}">
        ${badgeText}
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

// ================= สูตรตรวจเลขบัตรประชาชน 13 หลัก & รหัส G =================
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

function isValidGCode(id) {
  const clean = String(id || '').trim().toUpperCase().replace(/[^0-9G]/g, '');
  return /^G\d{12}$/.test(clean);
}

function isValidThaiOrGCode(id) {
  const clean = String(id || '').trim().toUpperCase().replace(/[^0-9G]/g, '');
  if (clean.startsWith('G')) return isValidGCode(clean);
  return isValidThaiID(clean);
}

function sanitizeThaiOrGCode(rawValue) {
  const upper = String(rawValue || '').toUpperCase().replace(/[^0-9G]/g, '');
  if (upper.startsWith('G')) {
    return 'G' + upper.slice(1).replace(/[^0-9]/g, '').slice(0, 12);
  }
  return upper.replace(/[^0-9]/g, '').slice(0, 13);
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
    input.placeholder = 'กรอกเลขประจำตัวประชาชน 13 หลัก หรือรหัส G (ไม่ต้องใส่ขีด)';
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
    input.value = sanitizeThaiOrGCode(input.value);
    const val = input.value;
    if (val.length === 0) {
      input.classList.remove('input-valid', 'input-invalid');
      fb.textContent = '';
      return false;
    }
    if (val.startsWith('G')) {
      if (val.length < 13) {
        input.classList.remove('input-valid');
        input.classList.add('input-invalid');
        fb.textContent = `กรอกรหัส G แล้ว ${val.length}/13 หลัก (ขึ้นต้นด้วย G ตามด้วยตัวเลข 12 หลัก)`;
        fb.className = 'text-xs mt-1 font-medium text-amber-600';
        return false;
      }
      if (isValidGCode(val)) {
        input.classList.remove('input-invalid');
        input.classList.add('input-valid');
        fb.textContent = '✓ รูปแบบรหัส G ถูกต้อง (13 หลัก)';
        fb.className = 'text-xs mt-1 font-semibold text-emerald-700';
        return true;
      }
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
      input.classList.remove('input-invalid');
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
  inputEl.value = sanitizeThaiOrGCode(inputEl.value);
  const val = inputEl.value;
  if (!val) {
    inputEl.classList.remove('input-valid', 'input-invalid');
    return;
  }
  if (val.length === 13 && isValidThaiOrGCode(val)) {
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
  for (let y = 2560; y >= 2546; y--) {
    const opt = document.createElement('option');
    opt.value = String(y - 543);
    opt.textContent = String(y);
    if (y === 2555) opt.selected = true;
    yearSel.appendChild(opt);
  }
}

async function handleGateSubmit() {
  if (!validateGateIdRealtime()) {
    alert('กรุณากรอกเลขประจำตัวประชาชน 13 หลัก รหัส G หรือเลข Passport ให้ถูกต้องก่อนดำเนินการต่อ');
    return;
  }

  const gateType = document.querySelector('input[name="gateIdType"]:checked').value;
  const idNumber = gateType === 'THAI_ID'
    ? sanitizeThaiOrGCode(document.getElementById('gate-id-input').value)
    : document.getElementById('gate-id-input').value.trim();
  const d = document.getElementById('gate-bd-day').value;
  const m = document.getElementById('gate-bd-month').value;
  const y = document.getElementById('gate-bd-year').value;
  const birthDate = `${y}-${m}-${d}`;

  state.gateIdType = gateType;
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
        idType: gateType,
        idNumber: idNumber,
        birthDate: birthDate
      })
    });
    const json = await res.json();
    showLoading(false);

    if (json.status === 'FOUND') {
      const cleanRec = normalizeRecordPhones(json.record);
      state.existingRecord = cleanRec;
      state.currentRecordForPrint = cleanRec;
      document.getElementById('found-student-name').textContent =
        `${cleanRec.prefix || ''}${cleanRec.firstName || ''} ${cleanRec.lastName || ''}`;
      document.getElementById('found-app-meta').textContent =
        `ลำดับกรอกใบสมัครที่: ${cleanRec.appNo} | ประเภท: ${cleanRec.subType || state.selectedMenu.subType}`;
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
function setupFormForCurrentSelection(record, skipDraftRestore = false) {
  const menu = state.selectedMenu;
  const isM4 = menu.key.startsWith('M4');
  const isQuota = menu.key === 'M4_Quota';
  const isSpecial = menu.subType === 'เงื่อนไขพิเศษ';

  document.getElementById('admission-form').reset();
  resetPhotoUI();
  initStandardDropdowns();
  document.getElementById('form-header-badge').textContent = menu.title;

  const studentPrefixes = isM4 ? ['นาย', 'นางสาว', 'เด็กชาย', 'เด็กหญิง'] : ['เด็กชาย', 'เด็กหญิง'];
  populateSelectOptions('f-prefix', studentPrefixes, null, isM4 ? 'นาย' : 'เด็กชาย');
  syncGenderFromPrefix();

  document.getElementById('f-idNumber').value = state.gateIdNumber;
  const [y, m, d] = state.gateBirthDate.split('-');
  document.getElementById('f-birthDateDisplay').value = `${parseInt(d, 10)} ${THAI_MONTHS[parseInt(m, 10) - 1]} ${parseInt(y, 10) + 543}`;
  document.getElementById('f-age').value = Math.max(10, 2027 - parseInt(y, 10));

  initAllGeoSelects();

  document.getElementById('m3-lookup-box').classList.toggle('hidden', !isQuota);
  document.getElementById('m3-room-row').classList.toggle('hidden', !isQuota);
  document.getElementById('m4-student-type-box').classList.toggle('hidden', !isM4 || isQuota);
  document.getElementById('m1-school-select-wrap').classList.toggle('hidden', isM4);
  document.getElementById('m1-service-area-box').classList.toggle('hidden', isM4);
  document.getElementById('m4-grades-box').classList.toggle('hidden', !isM4);
  document.getElementById('special-condition-box').classList.toggle('hidden', !isSpecial);
  document.getElementById('credit-bank-box').classList.toggle('hidden', !isM4 || isSpecial);

  ['f-gpa5', 'f-gpaSci', 'f-gpaMath', 'f-gpaEng'].forEach(id => {
    document.getElementById(id).required = isM4;
  });
  document.getElementById('f-disabilityType').required = isSpecial;

  if (isQuota) {
    document.getElementById('f-oldSchool').value = 'โรงเรียนภัทรญาณวิทยา';
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  } else if (isM4) {
    document.getElementById('f-oldSchool').value = '';
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  } else {
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  }

  renderPlanSelectors(isM4, isSpecial);
  if (isM4) updateEligiblePlans();

  syncHouseCodeRequirementUI();

  if (record) {
    populateFormFromRecord(record);
  }

  const restored = !skipDraftRestore && restoreDraftFromLocalStorage();
  document.getElementById('draft-restored-banner').classList.toggle('hidden', !restored);
}

function renderPlanSelectors(isM4, isSpecial) {
  const container = document.getElementById('plan-selectors-container');
  container.innerHTML = '';

  // ม.4 ประเภทเงื่อนไขพิเศษ: ล็อกเฉพาะแผนพหุศักยภาพ (1 อันดับ) และยกเว้นเกณฑ์ GPAX 2.00 ขึ้นไป
  if (isM4 && isSpecial) {
    const div = document.createElement('div');
    div.className = 'sm:col-span-2';
    div.innerHTML = `
      <label class="field-label">แผนการเรียน (ประเภทเงื่อนไขพิเศษ) <span class="req">*</span></label>
      <select id="f-plan1" required class="bg-slate-100 font-semibold text-slate-800 pointer-events-none" tabindex="-1">
        <option value="${M4_SPECIAL_PLAN_NAME}" selected>${M4_SPECIAL_PLAN_NAME}</option>
      </select>
      <p class="text-xs text-amber-700 mt-1 font-medium">
        ※ ประเภทเงื่อนไขพิเศษ ล็อกเฉพาะแผนการเรียน “${M4_SPECIAL_PLAN_NAME}” เท่านั้น และได้รับการยกเว้นเกณฑ์ GPAX 2.00 ขึ้นไป
      </p>
    `;
    container.appendChild(div);
    return;
  }

  let rankCount = 5;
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

function updateEligiblePlans() {
  const isM4 = state.selectedMenu && state.selectedMenu.key.startsWith('M4');
  const isSpecial = state.selectedMenu && state.selectedMenu.subType === 'เงื่อนไขพิเศษ';
  if (!isM4) return;

  // ประเภทเงื่อนไขพิเศษ ม.4: ล็อกเฉพาะแผนพหุศักยภาพ และยกเว้นเกณฑ์ GPAX 2.00
  if (isSpecial) {
    const plan1 = document.getElementById('f-plan1');
    if (plan1) plan1.value = M4_SPECIAL_PLAN_NAME;
    return;
  }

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
  const checked = document.querySelector('input[name="f-studentType"]:checked');
  const isOld = checked && checked.value === 'M3_OLD';
  document.getElementById('m3-lookup-box').classList.toggle('hidden', !isOld);
  if (isOld) {
    document.getElementById('f-oldSchool').value = 'โรงเรียนภัทรญาณวิทยา';
    document.getElementById('f-oldSchoolProvince').value = 'นครปฐม';
  }
}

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
      const s = normalizeRecordPhones(json.student);
      if (s.prefix) {
        const pNorm = normalizePrefixValue(s.prefix);
        const prefixSel = document.getElementById('f-prefix');
        if (Array.from(prefixSel.options).some(o => o.value === pNorm)) {
          prefixSel.value = pNorm;
        }
        syncGenderFromPrefix();
      }
      if (s.firstName) document.getElementById('f-firstName').value = s.firstName;
      if (s.lastName) document.getElementById('f-lastName').value = s.lastName;
      if (s.gender) document.getElementById('f-gender').value = s.gender;
      if (s.oldClassRoom) document.getElementById('f-oldClassRoom').value = s.oldClassRoom;
      if (s.oldRoomNo) document.getElementById('f-oldRoomNo').value = s.oldRoomNo;
      if (s.race) setSelectOrOtherValue('f-race', 'f-raceOther', s.race);
      if (s.nationality) setSelectOrOtherValue('f-nationality', 'f-nationalityOther', s.nationality);
      if (s.religion) setSelectOrOtherValue('f-religion', 'f-religionOther', s.religion);
      if (s.weight) document.getElementById('f-weight').value = s.weight;
      if (s.height) document.getElementById('f-height').value = s.height;
      if (s.bloodGroup) document.getElementById('f-bloodGroup').value = s.bloodGroup;
      if (s.phone) document.getElementById('f-phone').value = s.phone;

      if (s.regHouseNo) document.getElementById('f-regHouseNo').value = s.regHouseNo;
      if (s.regMoo) document.getElementById('f-regMoo').value = s.regMoo;
      if (s.villageName) document.getElementById('f-villageName').value = s.villageName;
      if (s.regProvince) setGeoValues('reg', s.regProvince, s.regDistrict, s.regSubDistrict);

      if (s.fatherPrefix) setSelectOrOtherValue('f-fatherPrefix', 'f-fatherPrefixOther', s.fatherPrefix);
      if (s.fatherFirstName) document.getElementById('f-fatherFirstName').value = s.fatherFirstName;
      if (s.fatherLastName) document.getElementById('f-fatherLastName').value = s.fatherLastName;
      if (s.fatherIdCard) document.getElementById('f-fatherIdCard').value = s.fatherIdCard;
      if (s.fatherJob) setSelectOrOtherValue('f-fatherJob', 'f-fatherJobOther', s.fatherJob);
      if (s.fatherPhone) document.getElementById('f-fatherPhone').value = s.fatherPhone;

      if (s.motherPrefix) setSelectOrOtherValue('f-motherPrefix', 'f-motherPrefixOther', s.motherPrefix);
      if (s.motherFirstName) document.getElementById('f-motherFirstName').value = s.motherFirstName;
      if (s.motherLastName) document.getElementById('f-motherLastName').value = s.motherLastName;
      if (s.motherIdCard) document.getElementById('f-motherIdCard').value = s.motherIdCard;
      if (s.motherJob) setSelectOrOtherValue('f-motherJob', 'f-motherJobOther', s.motherJob);
      if (s.motherPhone) document.getElementById('f-motherPhone').value = s.motherPhone;

      if (s.guardianPrefix) setSelectOrOtherValue('f-guardianPrefix', 'f-guardianPrefixOther', s.guardianPrefix);
      if (s.guardianFirstName) document.getElementById('f-guardianFirstName').value = s.guardianFirstName;
      if (s.guardianLastName) document.getElementById('f-guardianLastName').value = s.guardianLastName;
      if (s.guardianIdCard) document.getElementById('f-guardianIdCard').value = s.guardianIdCard;
      if (s.guardianRel) setSelectOrOtherValue('f-guardianRel', 'f-guardianRelOther', s.guardianRel);
      if (s.guardianJob) setSelectOrOtherValue('f-guardianJob', 'f-guardianJobOther', s.guardianJob);
      if (s.guardianPhone) document.getElementById('f-guardianPhone').value = s.guardianPhone;

      saveDraftToLocalStorage();
      alert(`ดึงข้อมูลของ ${s.prefix}${s.firstName} ${s.lastName} เรียบร้อยแล้ว กรุณาตรวจสอบและกรอกเกรด 5 เทอมเพิ่มเติม`);
    } else {
      alert(json.message || 'ไม่พบข้อมูลนักเรียน');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการค้นหา: ' + err.message);
  }
}

// ================= ฐานข้อมูล 77 จังหวัด / อำเภอ / ตำบล / โรงพยาบาล =================
function normalizeGeoName(name) {
  return String(name || '')
    .trim()
    .replace(/^(อำเภอ|เขต|ตำบล|แขวง)\s*/, '');
}

async function loadThaiGeoData() {
  const v2Sources = [
    'https://raw.githubusercontent.com/kongvut/thai-province-data/refs/heads/master/api/v2/province_with_amphure_tambon.json',
    'https://cdn.jsdelivr.net/gh/kongvut/thai-province-data@master/api/v2/province_with_amphure_tambon.json'
  ];

  for (const url of v2Sources) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length >= 70 && Array.isArray(data[0].amphure)) {
          state.geoData = data;
          return;
        }
      }
    } catch (e) {}
  }

  const v3Sources = [
    'https://raw.githubusercontent.com/kongvut/thai-province-data/refs/heads/master/api/latest/province_with_district_and_sub_district.json',
    'https://cdn.jsdelivr.net/gh/kongvut/thai-province-data@master/api/latest/province_with_district_and_sub_district.json'
  ];

  for (const url of v3Sources) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const raw = await res.json();
        if (Array.isArray(raw) && raw.length >= 70 && Array.isArray(raw[0].districts)) {
          state.geoData = raw.map(p => ({
            name_th: p.name?.th || '',
            amphure: (p.districts || []).map(d => ({
              name_th: `${d.prefix?.th || ''}${d.name?.th || ''}`,
              tambon: (d.sub_districts || []).map(s => ({
                name_th: s.name?.th || '',
                zip_code: s.zip_code || ''
              }))
            }))
          }));
          return;
        }
      }
    } catch (e) {}
  }
}

function getAllProvinceNames() {
  if (Array.isArray(state.geoData) && state.geoData.length >= 70) {
    return state.geoData.map(p => p.name_th);
  }
  return ALL_77_PROVINCES;
}

function refreshGeoDropdownsAfterLoad() {
  const oldProvSel = document.getElementById('f-oldSchoolProvince');
  if (oldProvSel) {
    const curVal = oldProvSel.value || 'นครปฐม';
    populateProvinceSelect(oldProvSel, curVal);
  }

  suppressAutoServiceArea = true;
  ['reg', 'cur', 'birth'].forEach(prefix => {
    const provSel = document.getElementById(`f-${prefix}Province`);
    const distSel = document.getElementById(`f-${prefix}District`);
    const subSel = document.getElementById(`f-${prefix}SubDistrict`);
    if (!provSel) return;

    const pVal = provSel.value || 'นครปฐม';
    const dVal = distSel ? distSel.value : 'นครชัยศรี';
    const sVal = subSel ? subSel.value : 'นครชัยศรี';
    setGeoValues(prefix, pVal, dVal, sVal);
  });
  suppressAutoServiceArea = false;
}

function populateProvinceSelect(selectEl, selectedName) {
  if (!selectEl) return;
  const provinces = getAllProvinceNames();
  selectEl.innerHTML = '';
  provinces.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    if (name === selectedName) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function initAllGeoSelects() {
  const oldProv = document.getElementById('f-oldSchoolProvince');
  populateProvinceSelect(oldProv, 'นครปฐม');

  ['reg', 'cur', 'birth'].forEach(prefix => {
    setGeoValues(prefix, 'นครปฐม', 'นครชัยศรี', 'นครชัยศรี');
  });
}

function setGeoValues(prefix, provName, distName, subName) {
  const provSel = document.getElementById(`f-${prefix}Province`);
  if (!provSel) return;

  populateProvinceSelect(provSel, provName || 'นครปฐม');
  onGeoProvinceChange(prefix, distName, subName);
}

function onGeoProvinceChange(prefix, targetDist = null, targetSub = null) {
  const provName = document.getElementById(`f-${prefix}Province`).value;
  const distSel = document.getElementById(`f-${prefix}District`);
  const provObj = state.geoData.find(p => p.name_th === provName);

  distSel.innerHTML = '';
  if (!provObj || !provObj.amphure || provObj.amphure.length === 0) {
    const opt = document.createElement('option');
    opt.value = targetDist || 'เมือง' + provName;
    opt.textContent = targetDist || 'เมือง' + provName;
    distSel.appendChild(opt);
    onGeoDistrictChange(prefix, targetSub);
    return;
  }

  const targetDistNorm = normalizeGeoName(targetDist);
  provObj.amphure.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.name_th;
    opt.textContent = a.name_th;
    if (targetDistNorm && normalizeGeoName(a.name_th) === targetDistNorm) {
      opt.selected = true;
    }
    distSel.appendChild(opt);
  });

  onGeoDistrictChange(prefix, targetSub);
}

function onGeoDistrictChange(prefix, targetSub = null) {
  const provName = document.getElementById(`f-${prefix}Province`).value;
  const distName = document.getElementById(`f-${prefix}District`).value;
  const subSel = document.getElementById(`f-${prefix}SubDistrict`);

  const provObj = state.geoData.find(p => p.name_th === provName);
  const distNorm = normalizeGeoName(distName);
  const distObj = provObj
    ? (provObj.amphure || []).find(a => normalizeGeoName(a.name_th) === distNorm) || (provObj.amphure || [])[0]
    : null;

  subSel.innerHTML = '';
  if (!distObj || !distObj.tambon || distObj.tambon.length === 0) {
    const opt = document.createElement('option');
    opt.value = targetSub || '-';
    opt.textContent = targetSub || '-';
    subSel.appendChild(opt);
    onGeoSubDistrictChange(prefix);
    return;
  }

  const targetSubNorm = normalizeGeoName(targetSub);
  distObj.tambon.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.name_th;
    opt.textContent = t.name_th;
    opt.dataset.zip = t.zip_code || '';
    if (targetSubNorm && normalizeGeoName(t.name_th) === targetSubNorm) {
      opt.selected = true;
    }
    subSel.appendChild(opt);
  });

  onGeoSubDistrictChange(prefix);
}

function onGeoSubDistrictChange(prefix) {
  const subSel = document.getElementById(`f-${prefix}SubDistrict`);
  const selectedOpt = subSel.options[subSel.selectedIndex];
  const zipInput = document.getElementById(`f-${prefix}Zipcode`);
  if (zipInput) {
    zipInput.value = (selectedOpt && selectedOpt.dataset.zip) ? selectedOpt.dataset.zip : '';
  }
  if (prefix === 'reg' && !suppressAutoServiceArea) {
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
  const idx = parseInt(document.getElementById('f-birthHospitalPreset').value, 10) || 0;
  const h = BIRTH_HOSPITALS[idx];
  const customWrap = document.getElementById('birth-custom-hospital-wrap');
  const customInput = document.getElementById('f-birthHospital');

  if (!h || h.name === '') {
    customWrap.classList.add('hidden');
    customInput.value = '';
  } else if (h.name === 'CUSTOM') {
    customWrap.classList.remove('hidden');
    customInput.value = '';
  } else {
    customWrap.classList.add('hidden');
    customInput.value = h.name;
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
  if (suppressAutoServiceArea) return;
  const prov = document.getElementById('f-regProvince').value;
  const dist = document.getElementById('f-regDistrict').value;
  const sub = document.getElementById('f-regSubDistrict').value;
  const school = document.getElementById('f-oldSchool').value.trim();

  const inSub =
    prov === 'นครปฐม' &&
    normalizeGeoName(dist) === 'นครชัยศรี' &&
    SERVICE_SUBDISTRICTS.includes(normalizeGeoName(sub));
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
  saveDraftToLocalStorage();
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
  const resolvedPrefix = getSelectOrOtherValue(`f-${prefix}Prefix`, `f-${prefix}PrefixOther`);
  const resolvedJob = getSelectOrOtherValue(`f-${prefix}Job`, `f-${prefix}JobOther`);

  setSelectOrOtherValue('f-guardianPrefix', 'f-guardianPrefixOther', resolvedPrefix);
  document.getElementById('f-guardianFirstName').value = document.getElementById(`f-${prefix}FirstName`).value;
  document.getElementById('f-guardianLastName').value = document.getElementById(`f-${prefix}LastName`).value;
  document.getElementById('f-guardianIdCard').value = document.getElementById(`f-${prefix}IdCard`).value;
  setSelectOrOtherValue('f-guardianRel', 'f-guardianRelOther', who === 'father' ? 'บิดา' : 'มารดา');
  setSelectOrOtherValue('f-guardianJob', 'f-guardianJobOther', resolvedJob);
  document.getElementById('f-guardianIncome').value = document.getElementById(`f-${prefix}Income`).value;
  document.getElementById('f-guardianPhone').value = document.getElementById(`f-${prefix}Phone`).value;
  document.getElementById('f-guardianBlood').value = document.getElementById(`f-${prefix}Blood`).value;
  saveDraftToLocalStorage();
}

function clearGuardianFields() {
  setSelectOrOtherValue('f-guardianPrefix', 'f-guardianPrefixOther', '');
  setSelectOrOtherValue('f-guardianRel', 'f-guardianRelOther', '');
  setSelectOrOtherValue('f-guardianJob', 'f-guardianJobOther', '');
  ['FirstName', 'LastName', 'IdCard', 'Phone'].forEach(k => {
    document.getElementById(`f-guardian${k}`).value = '';
  });
  document.getElementById('f-guardianBlood').value = 'ไม่ทราบ';
  document.getElementById('f-guardianIncome').value = 0;
  saveDraftToLocalStorage();
}

function populateFormFromRecord(r) {
  r = normalizeRecordPhones(r);
  const simpleFields = [
    'oldStudentId', 'oldClassRoom', 'oldRoomNo', 'prefix', 'firstName', 'lastName', 'nickName',
    'gender', 'age', 'bloodGroup', 'weight', 'height',
    'disabilityStatus', 'disabilityType', 'specialSkill', 'phone', 'homePhone', 'oldSchool', 'oldSchoolProvince',
    'gpa5', 'gpaSci', 'gpaMath', 'gpaEng', 'plan1', 'plan2', 'plan3', 'plan4', 'plan5',
    'houseCode', 'villageName', 'houseName', 'regHouseNo', 'regMoo', 'regSoi', 'regRoad', 'regZipcode',
    'curHouseNo', 'curMoo', 'curSoi', 'curRoad', 'curZipcode',
    'distanceKm', 'transportMode', 'transportCostType', 'transportCostAmount',
    'siblingBrothers', 'siblingSisters', 'siblingYoungerBrothers', 'siblingYoungerSisters',
    'siblingTotal', 'siblingInSchool', 'liveWith', 'liveWithOther',
    'fatherFirstName', 'fatherLastName', 'fatherIdCard', 'fatherWorkplace', 'fatherIncome', 'fatherPhone', 'fatherBlood',
    'motherFirstName', 'motherLastName', 'motherIdCard', 'motherWorkplace', 'motherIncome', 'motherPhone', 'motherBlood',
    'parentsTotalIncome', 'parentsStatusOther',
    'guardianFirstName', 'guardianLastName', 'guardianIdCard', 'guardianIncome', 'guardianPhone', 'guardianBlood'
  ];

  simpleFields.forEach(key => {
    const el = document.getElementById(`f-${key}`);
    if (el && r[key] !== undefined && r[key] !== '') {
      el.value = r[key];
    }
  });

  if (r.race) setSelectOrOtherValue('f-race', 'f-raceOther', r.race);
  if (r.nationality) setSelectOrOtherValue('f-nationality', 'f-nationalityOther', r.nationality);
  if (r.religion) setSelectOrOtherValue('f-religion', 'f-religionOther', r.religion);

  if (r.fatherPrefix) setSelectOrOtherValue('f-fatherPrefix', 'f-fatherPrefixOther', r.fatherPrefix);
  if (r.fatherJob) setSelectOrOtherValue('f-fatherJob', 'f-fatherJobOther', r.fatherJob);
  if (r.motherPrefix) setSelectOrOtherValue('f-motherPrefix', 'f-motherPrefixOther', r.motherPrefix);
  if (r.motherJob) setSelectOrOtherValue('f-motherJob', 'f-motherJobOther', r.motherJob);
  if (r.guardianPrefix) setSelectOrOtherValue('f-guardianPrefix', 'f-guardianPrefixOther', r.guardianPrefix);
  if (r.guardianRel) setSelectOrOtherValue('f-guardianRel', 'f-guardianRelOther', r.guardianRel);
  if (r.guardianJob) setSelectOrOtherValue('f-guardianJob', 'f-guardianJobOther', r.guardianJob);

  if (r.studentType) {
    const stRadio = document.querySelector(`input[name="f-studentType"][value="${r.studentType}"]`);
    if (stRadio) {
      stRadio.checked = true;
      const m4Box = document.getElementById('m4-student-type-box');
      if (m4Box && !m4Box.classList.contains('hidden')) onM4StudentTypeChange();
    }
  }

  if (r.oldSchool && state.selectedMenu && !state.selectedMenu.key.startsWith('M4')) {
    const presetSel = document.getElementById('f-m1SchoolPreset');
    if (presetSel) {
      presetSel.value = SERVICE_SCHOOLS.includes(r.oldSchool) ? r.oldSchool : 'OTHER';
    }
  }

  if (r.parentsStatus) {
    const statusArr = String(r.parentsStatus).split(',').map(s => s.trim());
    document.querySelectorAll('input[name="f-parentsStatus"]').forEach(cb => {
      cb.checked = statusArr.includes(cb.value);
    });
  }

  suppressAutoServiceArea = !!(r.serviceArea === 'IN_AREA' || r.serviceArea === 'OUT_AREA');
  if (r.regProvince) setGeoValues('reg', r.regProvince, r.regDistrict, r.regSubDistrict);
  suppressAutoServiceArea = false;

  if (r.serviceArea === 'IN_AREA' || r.serviceArea === 'OUT_AREA') {
    const saRadio = document.querySelector(`input[name="f-serviceArea"][value="${r.serviceArea}"]`);
    if (saRadio) saRadio.checked = true;
  }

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

  if (r.photoUrl) {
    state.photoUrl = r.photoUrl;
    state.photoBase64 = '';
    state.photoRemoved = false;
    showPhotoPreview(
      resolvePhotoDisplayUrl(r.photoUrl),
      '✓ มีรูปถ่ายในระบบแล้ว (เลือกรูปใหม่เพื่อเปลี่ยนได้)',
      'text-xs text-emerald-700 font-medium'
    );
  }

  syncHouseCodeRequirementUI();
  document.getElementById('f-creditBank').checked = r.creditBank === 'ใช่' || r.creditBank === true;
  if (r.gpa5 || (state.selectedMenu && state.selectedMenu.key.startsWith('M4'))) updateEligiblePlans();
  toggleTransportCost();
}

// ================= บันทึกข้อมูลลง Google Sheets =================
async function submitApplicationForm(event) {
  event.preventDefault();

  // ตรวจสอบรหัสประจำบ้าน 11 หลัก (ตัดขีด/เว้นวรรคอัตโนมัติ ยกเว้นรหัส G หรือ Passport)
  if (!validateHouseCode(true)) {
    const hcEl = document.getElementById('f-houseCode');
    if (hcEl) {
      hcEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      hcEl.focus();
    }
    alert('กรุณากรอกรหัสประจำบ้านให้ครบ 11 หลัก (ระบบตัดขีด (-) และเว้นวรรคให้อัตโนมัติ)');
    return;
  }

  const isM4 = state.selectedMenu && state.selectedMenu.key.startsWith('M4');
  const isSpecial = state.selectedMenu && state.selectedMenu.subType === 'เงื่อนไขพิเศษ';

  // ตรวจสอบเกณฑ์เกรด ม.4 ก่อนส่งบันทึก
  if (isM4 && !isSpecial) {
    updateEligiblePlans();
    const gpa = parseFloat(document.getElementById('f-gpa5').value) || 0;
    if (gpa < 2.00) {
      alert('ผลการเรียนเฉลี่ยสะสม (GPAX) 5 ภาคเรียน ต้องไม่น้อยกว่า 2.00 เพื่อสมัครเข้าศึกษาต่อระดับชั้น ม.4');
      document.getElementById('f-gpa5').focus();
      return;
    }
    if (!((document.getElementById('f-plan1') || {}).value)) {
      alert('กรุณาเลือกแผนการเรียนอันดับที่ 1 ที่ตรงตามเกณฑ์ผลการเรียนของท่าน');
      return;
    }
  }

  const studentId = state.gateIdType === 'THAI_ID'
    ? sanitizeThaiOrGCode(state.gateIdNumber)
    : String(state.gateIdNumber || '').trim();
  const fId = sanitizeThaiOrGCode(document.getElementById('f-fatherIdCard').value);
  const mId = sanitizeThaiOrGCode(document.getElementById('f-motherIdCard').value);
  const gId = sanitizeThaiOrGCode(document.getElementById('f-guardianIdCard').value);

  const studentIdCmp = studentId.toUpperCase();
  if ((fId && fId === studentIdCmp) || (mId && mId === studentIdCmp) || (gId && gId === studentIdCmp)) {
    alert('เลขบัตรประจำตัวประชาชน / รหัส G ของบิดา/มารดา/ผู้ปกครอง ต้องไม่ซ้ำกับเลขประจำตัวของนักเรียน');
    return;
  }

  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  const hospIdx = parseInt(document.getElementById('f-birthHospitalPreset').value, 10) || 0;
  const hospObj = BIRTH_HOSPITALS[hospIdx];
  const hasHospital = hospObj && hospObj.name !== '';
  const birthHospitalFinal = !hasHospital
    ? ''
    : (hospObj.name === 'CUSTOM' ? document.getElementById('f-birthHospital').value.trim() : hospObj.name);

  const stTypeRadio = document.querySelector('input[name="f-studentType"]:checked');
  const serviceRadio = document.querySelector('input[name="f-serviceArea"]:checked');
  const statusChecked = Array.from(document.querySelectorAll('input[name="f-parentsStatus"]:checked')).map(c => c.value).join(', ');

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
    nationality: getSelectOrOtherValue('f-nationality', 'f-nationalityOther'),
    race: getSelectOrOtherValue('f-race', 'f-raceOther'),
    religion: getSelectOrOtherValue('f-religion', 'f-religionOther'),
    bloodGroup: document.getElementById('f-bloodGroup').value,
    weight: document.getElementById('f-weight').value,
    height: document.getElementById('f-height').value,
    disabilityStatus: document.getElementById('f-disabilityStatus').value,
    disabilityType: document.getElementById('f-disabilityType').value,
    specialSkill: document.getElementById('f-specialSkill').value.trim(),
    phone: normalizePhoneStr(document.getElementById('f-phone').value),
    homePhone: normalizePhoneStr(document.getElementById('f-homePhone').value),
    oldSchool: document.getElementById('f-oldSchool').value.trim(),
    oldSchoolProvince: document.getElementById('f-oldSchoolProvince').value,
    serviceArea: serviceRadio ? serviceRadio.value : '',
    gpa5: document.getElementById('f-gpa5').value,
    gpaSci: document.getElementById('f-gpaSci').value,
    gpaMath: document.getElementById('f-gpaMath').value,
    gpaEng: document.getElementById('f-gpaEng').value,
    plan1: (isM4 && isSpecial) ? M4_SPECIAL_PLAN_NAME : ((document.getElementById('f-plan1') || {}).value || ''),
    plan2: (isM4 && isSpecial) ? '' : ((document.getElementById('f-plan2') || {}).value || ''),
    plan3: (isM4 && isSpecial) ? '' : ((document.getElementById('f-plan3') || {}).value || ''),
    plan4: (isM4 && isSpecial) ? '' : ((document.getElementById('f-plan4') || {}).value || ''),
    plan5: (isM4 && isSpecial) ? '' : ((document.getElementById('f-plan5') || {}).value || ''),
    creditBank: document.getElementById('f-creditBank').checked ? 'ใช่' : 'ไม่ใช่',
    houseCode: sanitizeHouseCode(document.getElementById('f-houseCode').value),
    villageName: document.getElementById('f-villageName').value.trim(),
    houseName: document.getElementById('f-houseName').value.trim(),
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
    birthSubDistrict: hasHospital ? document.getElementById('f-birthSubDistrict').value : '',
    birthDistrict: hasHospital ? document.getElementById('f-birthDistrict').value : '',
    birthProvince: hasHospital ? document.getElementById('f-birthProvince').value : '',
    siblingBrothers: document.getElementById('f-siblingBrothers').value,
    siblingSisters: document.getElementById('f-siblingSisters').value,
    siblingYoungerBrothers: document.getElementById('f-siblingYoungerBrothers').value,
    siblingYoungerSisters: document.getElementById('f-siblingYoungerSisters').value,
    siblingTotal: document.getElementById('f-siblingTotal').value,
    siblingInSchool: document.getElementById('f-siblingInSchool').value,
    liveWith: document.getElementById('f-liveWith').value,
    liveWithOther: document.getElementById('f-liveWithOther').value.trim(),
    fatherPrefix: getSelectOrOtherValue('f-fatherPrefix', 'f-fatherPrefixOther'),
    fatherFirstName: document.getElementById('f-fatherFirstName').value.trim(),
    fatherLastName: document.getElementById('f-fatherLastName').value.trim(),
    fatherIdCard: fId,
    fatherJob: getSelectOrOtherValue('f-fatherJob', 'f-fatherJobOther'),
    fatherWorkplace: document.getElementById('f-fatherWorkplace').value.trim(),
    fatherIncome: document.getElementById('f-fatherIncome').value,
    fatherPhone: normalizePhoneStr(document.getElementById('f-fatherPhone').value),
    fatherBlood: document.getElementById('f-fatherBlood').value,
    motherPrefix: getSelectOrOtherValue('f-motherPrefix', 'f-motherPrefixOther'),
    motherFirstName: document.getElementById('f-motherFirstName').value.trim(),
    motherLastName: document.getElementById('f-motherLastName').value.trim(),
    motherIdCard: mId,
    motherJob: getSelectOrOtherValue('f-motherJob', 'f-motherJobOther'),
    motherWorkplace: document.getElementById('f-motherWorkplace').value.trim(),
    motherIncome: document.getElementById('f-motherIncome').value,
    motherPhone: normalizePhoneStr(document.getElementById('f-motherPhone').value),
    motherBlood: document.getElementById('f-motherBlood').value,
    parentsTotalIncome: document.getElementById('f-parentsTotalIncome').value,
    parentsStatus: statusChecked,
    parentsStatusOther: document.getElementById('f-parentsStatusOther').value.trim(),
    guardianChoice: '',
    guardianPrefix: getSelectOrOtherValue('f-guardianPrefix', 'f-guardianPrefixOther'),
    guardianFirstName: document.getElementById('f-guardianFirstName').value.trim(),
    guardianLastName: document.getElementById('f-guardianLastName').value.trim(),
    guardianIdCard: gId,
    guardianRel: getSelectOrOtherValue('f-guardianRel', 'f-guardianRelOther'),
    guardianJob: getSelectOrOtherValue('f-guardianJob', 'f-guardianJobOther'),
    guardianIncome: document.getElementById('f-guardianIncome').value,
    guardianPhone: normalizePhoneStr(document.getElementById('f-guardianPhone').value),
    guardianBlood: document.getElementById('f-guardianBlood').value,
    photoUrl: state.photoRemoved ? '' : (state.photoUrl || ''),
    photoBase64: state.photoBase64 || '',
    photoRemoved: !!state.photoRemoved,
    docChecklist: '',
    docOther: '',
    staffRemark: ''
  };

  showLoading(
    true,
    state.photoBase64 ? 'กำลังบันทึกใบสมัครและอัปโหลดรูปถ่าย...' : 'กำลังบันทึกใบสมัครและสร้างเลขลำดับ...'
  );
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
      const draftKey = getDraftStorageKey();
      if (draftKey) localStorage.removeItem(draftKey);
      document.getElementById('draft-restored-banner').classList.add('hidden');

      const savedRec = normalizeRecordPhones(json.record || {});
      let alertMsg = `บันทึกข้อมูลเรียบร้อยแล้ว! ลำดับกรอกใบสมัครของคุณคือหมายเลข ${json.appNo}`;

      if (state.photoBase64 && !state.photoRemoved && !savedRec.photoUrl) {
        savedRec.photoUrl = state.photoBase64;
        const reason = json.photoError ? `\n(${json.photoError})` : '';
        alertMsg += `\n\nหมายเหตุ: ระบบยังไม่ได้บันทึกรูปถ่ายลงเซิร์ฟเวอร์ แต่จะแสดงรูปในตัวอย่างเอกสารรอบนี้ให้ทันที (หากกลับมาพิมพ์ใหม่ กรุณาตรวจสอบอีกครั้ง หรือใช้รูปถ่ายจริงติดใบสมัคร)${reason}`;
      } else if (savedRec.photoUrl) {
        state.photoUrl = savedRec.photoUrl;
        state.photoBase64 = '';
      }

      state.existingRecord = savedRec;
      state.currentRecordForPrint = savedRec;
      alert(alertMsg);
      openPrintPreview('application');
    } else {
      alert(json.message || 'บันทึกข้อมูลไม่สำเร็จ');
    }
  } catch (err) {
    showLoading(false);
    alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' + err.message);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}
