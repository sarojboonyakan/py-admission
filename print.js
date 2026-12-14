/**
 * ระบบจัดหน้าเอกสารพิมพ์ขนาด A4 - โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570
 * อัปเดต:
 * 1. ใบสมัคร: โลโก้จัดกึ่งกลางบนสุดระหว่างกล่องเจ้าหน้าที่กับกรอบรูปถ่าย
 * 2. บัตรประจำตัวผู้เข้าสอบ: เพิ่มกรอบติดรูปถ่ายขนาด 1 นิ้วทั้ง 2 ท่อน และเว้นว่างช่องเลขประจำตัวสอบ
 * 3. เอกสารสรุปการมอบตัว: ปล่อยช่องเช็กเอกสารทั้ง 11 ข้อให้ว่าง (☐) เพื่อให้ผู้ปกครองติ๊กเองวันมอบตัว
 */

const SCHOOL_LOGO_HTML = `
  <img
    src="logo.png"
    onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
    alt="ตราโรงเรียนภัทรญาณวิทยา"
    style="width: 66px; height: 66px; object-fit: contain;"
  />
`;

function openPrintPreview(docType) {
  const r = state.currentRecordForPrint || state.existingRecord;
  if (!r) {
    alert('ไม่พบข้อมูลผู้สมัครสำหรับสั่งพิมพ์');
    return;
  }

  const target = document.getElementById('a4-render-target');
  if (docType === 'application') {
    target.innerHTML = buildApplicationFormHtml(r);
  } else if (docType === 'examCard') {
    target.innerHTML = buildExamCardHtml(r);
  } else if (docType === 'enrollment') {
    target.innerHTML = buildEnrollmentHtml(r);
  }

  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('print-wrapper').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closePrintPreview() {
  document.getElementById('print-wrapper').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
}

function valOrBlank(v, minWidth = 50, left = false) {
  const text = (v !== undefined && v !== null && String(v).trim() !== '') ? escapeHtml(String(v).trim()) : '&nbsp;';
  return `<span class="dotted-val ${left ? 'left' : ''}" style="min-width:${minWidth}px;">${text}</span>`;
}

function chkBox(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseThaiBirthParts(birthDateStr) {
  if (!birthDateStr) return { day: '', month: '', year: '' };
  const parts = String(birthDateStr).split('-');
  if (parts.length !== 3) return { day: '', month: '', year: '' };
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  return {
    day: String(d),
    month: THAI_MONTHS[m - 1] || '',
    year: String(y + 543)
  };
}

function getTodayThaiParts() {
  const now = new Date();
  return {
    day: String(now.getDate()),
    month: THAI_MONTHS[now.getMonth()],
    year: String(now.getFullYear() + 543)
  };
}

function getExamDateText(round) {
  if (round === 'M4_Quota') return '23 มกราคม 2570';
  if (round === 'M1_General') return '27 มีนาคม 2570';
  if (round === 'M4_General') return '28 มีนาคม 2570';
  return 'ตามประกาศโรงเรียน';
}

// ================= 1. แบบฟอร์มใบสมัครเข้าศึกษาต่อ (1 แผ่น A4) =================
function buildApplicationFormHtml(r) {
  const isM4 = String(r.round || '').startsWith('M4');
  const isQuota = r.round === 'M4_Quota';
  const bd = parseThaiBirthParts(r.birthDate);
  const today = getTodayThaiParts();

  let subHeading = '';
  if (isQuota) {
    subHeading = 'นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม)';
  } else if (isM4) {
    subHeading = `นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (${r.subType || 'ประเภททั่วไป'})`;
  } else {
    subHeading = `นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 (${r.subType || 'ประเภททั่วไป'})`;
  }

  const plans = [r.plan1, r.plan2, r.plan3, r.plan4, r.plan5].filter(Boolean);
  const maxRank = isM4 ? (r.subType === 'เงื่อนไขพิเศษ' ? 2 : 5) : (r.subType === 'เงื่อนไขพิเศษ' ? 1 : 2);
  let planRowsHtml = '';
  for (let i = 0; i < maxRank; i++) {
    const pName = plans[i] || '';
    planRowsHtml += `
      <div style="margin-bottom: 3px;">
        ${chkBox(!!pName)} อันดับที่ ${i + 1} แผนการเรียน ${valOrBlank(pName, 215, true)}
      </div>
    `;
  }

  const studentFullName = `${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();

  return `
    <div class="a4-sheet">
      <!-- ส่วนหัว 3 คอลัมน์: กล่องเจ้าหน้าที่ (ซ้าย) | โลโก้+หัวเรื่องกึ่งกลาง (กลาง) | กรอบรูป 1 นิ้ว (ขวา) -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
        <div style="width: 155px; border: 1px solid #000; padding: 6px 8px; font-size: 12px; line-height: 1.45; shrink: 0;">
          <div style="font-weight: bold; text-align: center;">(สำหรับเจ้าหน้าที่กรอก)</div>
          <div>วันที่สมัคร .................................</div>
          <div>ลำดับสมัคร ${valOrBlank(r.appNo, 72)}</div>
        </div>

        <div style="flex: 1; text-align: center; padding: 0 4px;">
          <div style="display: flex; justify-content: center; margin-bottom: 3px;">
            ${SCHOOL_LOGO_HTML}
          </div>
          <div style="font-size: 16.5px; font-weight: bold; line-height: 1.3;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-size: 15px; font-weight: bold; line-height: 1.3;">ใบสมัครปีการศึกษา 2570</div>
          <div style="font-size: 13.5px; font-weight: bold; line-height: 1.3;">${subHeading}</div>
        </div>

        <div style="width: 26mm; height: 32mm; border: 1px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 11px; line-height: 1.35; shrink: 0;">
          ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1 นิ้ว
        </div>
      </div>

      <div style="text-align: right; margin-bottom: 6px;">
        วันที่ ${valOrBlank(today.day, 32)} เดือน ${valOrBlank(today.month, 75)} พ.ศ. ${valOrBlank(today.year, 45)}
      </div>

      <!-- ข้อ 1 ข้อมูลผู้สมัคร -->
      <div style="line-height: 1.72;">
        <div>
          1. ข้าพเจ้า (${escapeHtml(r.prefix || 'เด็กชาย/เด็กหญิง')}) ${valOrBlank(studentFullName, 195, true)}
          ${isQuota ? `เลขประจำตัวนักเรียน ${valOrBlank(r.oldStudentId, 75)}` : ''}
        </div>
        <div>
          ${isQuota
            ? `นักเรียนชั้น ${valOrBlank(r.oldClassRoom, 55)} เลขที่ ${valOrBlank(r.oldRoomNo, 35)} โรงเรียนภัทรญาณวิทยา`
            : `จบการศึกษาจากโรงเรียน ${valOrBlank(r.oldSchool, 175, true)} จังหวัด ${valOrBlank(r.oldSchoolProvince, 85)}`
          }
          เกิดวันที่ ${valOrBlank(bd.day, 28)} เดือน ${valOrBlank(bd.month, 65)} พ.ศ. ${valOrBlank(bd.year, 42)} อายุ ${valOrBlank(r.age, 28)} ปี
        </div>
        <div>
          เลขประจำตัวประชาชน ${valOrBlank(r.idNumber, 145)} โทรศัพท์นักเรียน ${valOrBlank(r.phone, 105)}
        </div>
        <div>
          ชื่อ-สกุลบิดา ${valOrBlank(fatherFullName, 175, true)} เลขประจำตัวประชาชน ${valOrBlank(r.fatherIdCard, 135)}
        </div>
        <div>
          ชื่อ-สกุลมารดา ${valOrBlank(motherFullName, 170, true)} เลขประจำตัวประชาชน ${valOrBlank(r.motherIdCard, 135)}
        </div>
        <div>
          ที่อยู่ปัจจุบัน บ้านเลขที่ ${valOrBlank(r.curHouseNo, 52)} หมู่ที่ ${valOrBlank(r.curMoo, 32)} ถนน ${valOrBlank(r.curRoad, 80)} ตำบล ${valOrBlank(r.curSubDistrict, 85)}
        </div>
        <div>
          อำเภอ ${valOrBlank(r.curDistrict, 90)} จังหวัด ${valOrBlank(r.curProvince, 90)} โทรศัพท์ผู้ปกครอง ${valOrBlank(r.guardianPhone, 105)}
        </div>
      </div>

      <!-- ข้อ 2 ผลการเรียนและแผนการเรียน -->
      <div style="margin-top: 6px; line-height: 1.65;">
        ${isM4 ? `
          <div>
            2. ข้าพเจ้ามีผลการเรียนสะสมในระดับชั้นมัธยมศึกษาปีที่ 1 – 3 เฉลี่ยสะสม (GPA) 5 ภาคเรียน เท่ากับ ${valOrBlank(r.gpa5, 42)}
            วิทย์ ${valOrBlank(r.gpaSci, 40)} คณิต ${valOrBlank(r.gpaMath, 40)} ภาษาต่างประเทศ ${valOrBlank(r.gpaEng, 40)}
          </div>
        ` : `
          <div>
            2. ข้าพเจ้าขอสมัครเข้าศึกษาต่อระดับชั้นมัธยมศึกษาปีที่ 1 (${r.serviceArea === 'IN_AREA' ? 'ในเขตพื้นที่บริการ' : 'นอกเขตพื้นที่บริการ'})
          </div>
        `}

        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-top: 4px;">
          <div style="flex: 1;">
            <div style="font-weight: bold; margin-bottom: 2px;">โดยเลือกแผนการเรียน ดังนี้</div>
            ${planRowsHtml}
            ${isM4 && r.subType !== 'เงื่อนไขพิเศษ' ? `
              <div style="margin-top: 3px;">
                ${chkBox(r.creditBank === 'ใช่')} สมัครเข้าร่วมโครงการธนาคารหน่วยกิต (เครดิตแบงก์)
              </div>
            ` : ''}
          </div>

          <div style="width: 185px; border: 1px solid #000; padding: 6px 8px; font-size: 12px; text-align: center;">
            <div style="font-weight: bold;">สำหรับกรรมการผู้ตรวจสอบ</div>
            <div>ความถูกต้องของเกรด</div>
            <div style="margin-top: 22px;">ลงชื่อ........................................</div>
            <div>(........................................)</div>
            <div>กรรมการผู้ตรวจสอบ</div>
          </div>
        </div>
      </div>

      <!-- ข้อ 3 หลักฐานประกอบการสมัคร -->
      <div style="margin-top: 6px; font-size: 12.5px; line-height: 1.55;">
        <div style="font-weight: bold;">3. พร้อมใบสมัครนี้ ข้าพเจ้าได้แนบหลักฐานประกอบการสมัคร ดังนี้</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2px 12px; padding-left: 12px;">
          <div>${chkBox(false)} สำเนาใบ ปพ.1 (ฉบับจบหลักสูตร)</div>
          <div>${chkBox(false)} สำเนาทะเบียนบ้านของนักเรียน</div>
          <div>${chkBox(false)} สำเนาใบ ปพ.1 (5 ภาคเรียน) หรือ ปพ.7</div>
          <div>${chkBox(false)} สำเนาทะเบียนบ้านของบิดา</div>
          <div>${chkBox(false)} สำเนาบัตรประจำตัวประชาชนของนักเรียน</div>
          <div>${chkBox(false)} สำเนาทะเบียนบ้านของมารดา</div>
          <div>${chkBox(false)} สำเนาสูติบัตรของนักเรียน</div>
          <div>${chkBox(false)} รูปถ่ายขนาด 1 นิ้ว จำนวน 3 รูป</div>
        </div>
      </div>

      <!-- ส่วนลงชื่อ -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 14px; text-align: center; font-size: 13px;">
        <div>
          <div>ลงชื่อ......................................................ผู้สมัคร</div>
          <div>(${valOrBlank(`${r.prefix || ''}${studentFullName}`, 160)})</div>
        </div>
        <div>
          <div>ลงชื่อ......................................................ผู้ปกครอง</div>
          <div>(${valOrBlank(guardianFullName, 160)})</div>
        </div>
      </div>

      <!-- ส่วนเจ้าหน้าที่รับสมัคร -->
      <div style="border-top: 1.5px solid #000; margin-top: 12px; padding-top: 8px; font-size: 12.5px;">
        <div style="font-weight: bold; margin-bottom: 4px;">สำหรับเจ้าหน้าที่รับสมัคร</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div>
            <div>${chkBox(false)} เอกสารหลักฐานครบถ้วนถูกต้อง</div>
            <div>${chkBox(false)} เอกสารหลักฐานยังไม่ครบ (ขาด....................................)</div>
            <div style="margin-top: 14px; text-align: center;">
              ลงชื่อ......................................................เจ้าหน้าที่รับสมัคร<br/>
              (......................................................)
            </div>
          </div>
          <div>
            <div>${chkBox(false)} ดำเนินการบันทึกข้อมูลในระบบแล้ว</div>
            <div>เลขประจำตัวผู้เข้าสอบ......................................................</div>
            <div style="margin-top: 14px; text-align: center;">
              ลงชื่อ......................................................เจ้าหน้าที่ทะเบียน<br/>
              (......................................................)
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ================= 2. บัตรประจำตัวผู้เข้าสอบ (2 ส่วนใน 1 แผ่น A4) =================
function buildExamCardHtml(r) {
  const isM4 = String(r.round || '').startsWith('M4');
  const levelText = r.round === 'M4_Quota'
    ? 'ระดับชั้นมัธยมศึกษาปีที่ 4 (ม.3 เดิม)'
    : (isM4 ? `ระดับชั้นมัธยมศึกษาปีที่ 4 (${r.subType || 'ทั่วไป'})` : `ระดับชั้นมัธยมศึกษาปีที่ 1 (${r.subType || 'ทั่วไป'})`);
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const examDateText = getExamDateText(r.round);

  const renderHalfCard = (copyLabel) => `
    <div style="border: 1.5px solid #000; border-radius: 6px; padding: 12px 16px; margin-bottom: 10px;">
      <!-- ส่วนหัว + ป้ายมุมขวา + กรอบติดรูปถ่าย 1 นิ้ว -->
      <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; border-bottom: 1px solid #000; padding-bottom: 8px; margin-bottom: 10px;">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1;">
          ${SCHOOL_LOGO_HTML}
          <div>
            <div style="font-size: 16px; font-weight: bold;">โรงเรียนภัทรญาณวิทยา</div>
            <div style="font-size: 14px; font-weight: bold;">บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570</div>
            <div style="font-size: 13px; font-weight: 600;">${levelText}</div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 5px; shrink: 0;">
          <div style="border: 1px solid #000; padding: 2px 10px; font-weight: bold; font-size: 12px;">
            ${copyLabel}
          </div>
          <div style="width: 25mm; height: 31mm; border: 1px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 10.5px; line-height: 1.3;">
            ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1 นิ้ว
          </div>
        </div>
      </div>

      <div style="line-height: 1.9; font-size: 13.5px;">
        <div>
          เลขประจำตัวสอบ ${valOrBlank('', 140)}
          &nbsp;&nbsp;&nbsp;
          เลขที่ผู้สมัคร ${valOrBlank(r.appNo, 70)}
        </div>
        <div>
          ชื่อ - นามสกุล ${valOrBlank(fullName, 260, true)}
        </div>
        <div>
          วันที่สอบ ${valOrBlank(examDateText, 110)}
          &nbsp;&nbsp;&nbsp;
          ห้องสอบที่ ${valOrBlank('', 110)}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 18px; text-align: center; font-size: 12.5px;">
        <div>
          <div>ลงชื่อ......................................................</div>
          <div>(......................................................)</div>
          <div>เจ้าหน้าที่ออกบัตร</div>
        </div>
        <div>
          <div>ลงชื่อ......................................................</div>
          <div>(${valOrBlank(fullName, 160)})</div>
          <div>ผู้สมัคร</div>
        </div>
      </div>
    </div>
  `;

  return `
    <div class="a4-sheet" style="display: flex; flex-direction: column; justify-content: space-between;">
      ${renderHalfCard('สำหรับโรงเรียน')}
      <div style="border-top: 1.5px dashed #666; text-align: center; font-size: 11px; color: #555; margin: 4px 0;">
        ตัดตามรอยประ
      </div>
      ${renderHalfCard('สำหรับผู้สมัคร')}
    </div>
  `;
}

// ================= 3. ชุดเอกสารมอบตัว (หน้า 1: สรุปการมอบตัว + หน้า 2: ใบมอบตัวนักเรียน) =================
function buildEnrollmentHtml(r) {
  const isM4 = String(r.round || '').startsWith('M4');
  const bd = parseThaiBirthParts(r.birthDate);
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();

  const statusList = String(r.parentsStatus || '');
  const hasStatus = (label) => statusList.includes(label);

  // แผ่นที่ 1: เอกสารสรุปการมอบตัว (ปล่อยช่องเช็กเอกสารทั้ง 11 ข้อให้ว่างเพื่อให้ผู้ปกครองติ๊กเองวันมอบตัว)
  const page1Summary = `
    <div class="a4-sheet">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
        ${SCHOOL_LOGO_HTML}
        <div style="flex: 1; text-align: center; padding-right: 60px;">
          <div style="font-size: 16.5px; font-weight: bold;">เอกสารสรุปการมอบตัว ปีการศึกษา 2570</div>
          <div style="font-size: 15.5px; font-weight: bold;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-size: 13.5px; margin-top: 2px;">
            ${chkBox(!isM4)} ม.ต้น &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${chkBox(isM4)} ม.ปลาย
          </div>
        </div>
      </div>

      <div style="line-height: 1.75; margin-bottom: 6px;">
        <div>
          ชื่อ - นามสกุลนักเรียน ${valOrBlank(fullName, 210, true)}
          เข้าเรียนชั้น ม.${valOrBlank(isM4 ? '4' : '1', 35)} แผนการเรียน ${valOrBlank(r.plan1, 145, true)}
        </div>
        <div>
          เลขประจำตัวนักเรียน ${valOrBlank(r.oldStudentId, 110)}
          <span style="font-size: 11.5px; color: #333;">(นักเรียน ม.3 เดิมกรอกเลขประจำตัวนักเรียนเดิม นักเรียนใหม่ให้เจ้าหน้าที่ทะเบียนกรอกให้)</span>
        </div>
      </div>

      <table class="a4-table">
        <thead>
          <tr>
            <th style="width: 50%; text-align: center; font-size: 13px;">ผู้ปกครองจัดเอกสารทั้งฉบับจริงและถ่ายเอกสารเรียงลำดับ ดังนี้</th>
            <th style="width: 50%; text-align: center; font-size: 13px;">สำหรับเจ้าหน้าที่ตรวจสอบเอกสาร</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="vertical-align: top; line-height: 1.72; padding: 8px;">
              <div>${chkBox(false)} 1. เอกสารสรุปการมอบตัว</div>
              <div>${chkBox(false)} 2. ใบมอบตัวนักเรียน</div>
              <div>${chkBox(false)} 3. สำเนาหลักฐานการจบหลักสูตร (ปพ.1:ป หรือ ปพ.1:บ)</div>
              <div>${chkBox(false)} 4. สำเนาทะเบียนบ้านของนักเรียน</div>
              <div>${chkBox(false)} 5. สำเนาทะเบียนบ้านของบิดา</div>
              <div>${chkBox(false)} 6. สำเนาทะเบียนบ้านของมารดา</div>
              <div>${chkBox(false)} 7. สำเนาบัตรประจำตัวประชาชนของนักเรียน</div>
              <div>${chkBox(false)} 8. สำเนาบัตรประจำตัวประชาชนของบิดา</div>
              <div>${chkBox(false)} 9. สำเนาบัตรประจำตัวประชาชนของมารดา</div>
              <div>${chkBox(false)} 10. สำเนาใบสูติบัตรของนักเรียน</div>
              <div>${chkBox(false)} 11. สำเนาหลักฐานการเปลี่ยนชื่อ/ชื่อสกุล (ถ้ามี)</div>
              <div style="font-size: 11.5px; margin-top: 6px;">
                * เอกสารทุกฉบับให้ผู้ปกครองลงชื่อรับรองสำเนาถูกต้อง พร้อมนำตัวจริงมาตรวจสอบ
              </div>
              <div style="text-align: center; margin-top: 16px;">
                ลงชื่อ......................................................<br/>
                (${valOrBlank(guardianFullName, 155)})<br/>
                ลงชื่อผู้ปกครอง
              </div>
            </td>
            <td style="vertical-align: top; line-height: 1.72; padding: 8px;">
              <div>${chkBox(false)} 1. ใบมอบตัวนักเรียน (ติดรูปถ่าย 1 นิ้ว จำนวน 1 รูป)</div>
              <div>${chkBox(false)} 2. หลักฐานการจบหลักสูตร (ปพ.1:ป หรือ ปพ.1:บ)</div>
              <div>${chkBox(false)} 3. สำเนาทะเบียนบ้านของนักเรียน</div>
              <div>${chkBox(false)} 4. สำเนาทะเบียนบ้านของบิดา</div>
              <div>${chkBox(false)} 5. สำเนาทะเบียนบ้านของมารดา</div>
              <div>${chkBox(false)} 6. สำเนาบัตรประจำตัวประชาชนของนักเรียน</div>
              <div>${chkBox(false)} 7. สำเนาบัตรประจำตัวประชาชนของบิดา</div>
              <div>${chkBox(false)} 8. สำเนาบัตรประจำตัวประชาชนของมารดา</div>
              <div>${chkBox(false)} 9. สำเนาสูติบัตรของนักเรียน</div>
              <div>${chkBox(false)} 10. อื่น ๆ .................................................................</div>
              <div style="font-size: 11.5px; margin-top: 6px; visibility: hidden;">* เว้นระยะให้ตรงกับฝั่งซ้าย</div>
              <div style="text-align: center; margin-top: 16px;">
                ลงชื่อ......................................................<br/>
                (......................................................)<br/>
                เจ้าหน้าที่ตรวจสอบเอกสาร
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div style="font-size: 11.5px; margin-top: 6px; line-height: 1.45;">
        <strong>หมายเหตุ การกรอกเอกสารในข้อที่ 2 ใบมอบตัวนักเรียน :</strong>
        1. คำนำหน้าบิดา, มารดา, ผู้ปกครอง กรณีที่มียศให้เขียนยศเต็ม ไม่ใช้อักษรย่อ
        2. นักเรียนต้องทราบหมู่เลือดก่อนมอบตัว
      </div>

      <table class="a4-table" style="margin-top: 6px;">
        <thead>
          <tr>
            <th style="width: 33.3%; text-align: center;">1. จุดตรวจรับเอกสาร</th>
            <th style="width: 33.3%; text-align: center;">2. จุดบันทึกข้อมูล</th>
            <th style="width: 33.3%; text-align: center;">3. จุดงานอนามัยโรงเรียน</th>
          </tr>
        </thead>
        <tbody>
          <tr style="height: 82px; text-align: center; vertical-align: bottom;">
            <td style="padding-bottom: 6px;">
              ลงชื่อ.........................................<br/>
              (.........................................)<br/>
              ผู้รับรองเอกสาร
            </td>
            <td style="padding-bottom: 6px;">
              ลงชื่อ.........................................<br/>
              (.........................................)<br/>
              ผู้รับรองการกรอกข้อมูล
            </td>
            <td style="padding-bottom: 6px;">
              ลงชื่อ.........................................<br/>
              (.........................................)<br/>
              ผู้ตรวจสุขภาพนักเรียน
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  // แผ่นที่ 2: ใบมอบตัวนักเรียน
  const page2EnrollmentForm = `
    <div class="a4-sheet" style="font-size: 12.8px; line-height: 1.56;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
        <div style="width: 110px;">
          ${SCHOOL_LOGO_HTML}
        </div>
        <div style="text-align: center; flex: 1;">
          <div style="font-size: 16px; font-weight: bold;">ใบมอบตัวนักเรียน</div>
          <div style="font-size: 14.5px; font-weight: bold;">ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-size: 13px;">
            เข้าศึกษาต่อระดับชั้นมัธยมศึกษาปีที่ ${valOrBlank(isM4 ? '4' : '1', 30)}
            แผนการเรียน ${valOrBlank(r.plan1, 145, true)}
          </div>
          <div style="font-size: 12.5px;">
            เลขประจำตัวนักเรียน ${valOrBlank(r.oldStudentId, 95)}
            ชั้น ม.${valOrBlank(isM4 ? '4' : '1', 25)}/......... เลขที่.........
          </div>
        </div>
        <div style="width: 25mm; height: 31mm; border: 1px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 11px;">
          ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1 นิ้ว
        </div>
      </div>

      <div>
        <strong>1. ข้อมูลนักเรียน</strong>
        ชื่อ - สกุล ${valOrBlank(fullName, 185, true)} ชื่อเล่น ${valOrBlank(r.nickName, 60)}
        เพศ ${chkBox(r.gender === 'ชาย')} ชาย ${chkBox(r.gender === 'หญิง')} หญิง
      </div>
      <div>
        เลขประจำตัวประชาชน ${valOrBlank(r.idNumber, 130)}
        เกิดวันที่ ${valOrBlank(bd.day, 25)} เดือน ${valOrBlank(bd.month, 60)} พ.ศ. ${valOrBlank(bd.year, 40)} อายุ ${valOrBlank(r.age, 25)} ปี
      </div>
      <div>
        เชื้อชาติ ${valOrBlank(r.race, 45)} สัญชาติ ${valOrBlank(r.nationality, 45)} ศาสนา ${valOrBlank(r.religion, 45)}
        หมู่เลือด ${valOrBlank(r.bloodGroup, 35)} น้ำหนัก ${valOrBlank(r.weight, 35)} กก. ส่วนสูง ${valOrBlank(r.height, 35)} ซม.
      </div>
      <div>
        ความพิการ ${chkBox(r.disabilityStatus !== 'มี')} ไม่มี ${chkBox(r.disabilityStatus === 'มี')} มี (ระบุ ${valOrBlank(r.disabilityType, 120)})
        ความสามารถพิเศษ ${valOrBlank(r.specialSkill, 120)}
      </div>
      <div>
        จบการศึกษาชั้น ${isM4 ? 'ม.3' : 'ป.6'} จากโรงเรียน ${valOrBlank(r.oldSchool, 175, true)} จังหวัด ${valOrBlank(r.oldSchoolProvince, 80)}
        เบอร์โทรนักเรียน ${valOrBlank(r.phone, 95)}
      </div>

      <div style="margin-top: 3px;">
        <strong>2. สถานที่เกิดตามสูติบัตร</strong>
        โรงพยาบาล/สถานที่เกิด ${valOrBlank(r.birthHospital, 175, true)}
        ตำบล ${valOrBlank(r.birthSubDistrict, 75)} อำเภอ ${valOrBlank(r.birthDistrict, 75)} จังหวัด ${valOrBlank(r.birthProvince, 75)}
      </div>

      <div style="margin-top: 3px;">
        <strong>3. ที่อยู่ตามทะเบียนบ้าน</strong>
        รหัสประจำบ้าน ${valOrBlank(r.houseCode, 105)} ชื่อหมู่บ้าน ${valOrBlank(r.villageName, 90)}
        บ้านเลขที่ ${valOrBlank(r.regHouseNo, 45)} หมู่ที่ ${valOrBlank(r.regMoo, 28)}
      </div>
      <div>
        ซอย ${valOrBlank(r.regSoi, 65)} ถนน ${valOrBlank(r.regRoad, 75)} ตำบล ${valOrBlank(r.regSubDistrict, 75)}
        อำเภอ ${valOrBlank(r.regDistrict, 75)} จังหวัด ${valOrBlank(r.regProvince, 75)} รหัสไปรษณีย์ ${valOrBlank(r.regZipcode, 48)}
      </div>

      <div style="margin-top: 3px;">
        <strong>4. ที่อยู่ปัจจุบันที่ติดต่อได้สะดวก</strong>
        บ้านเลขที่ ${valOrBlank(r.curHouseNo, 45)} หมู่ที่ ${valOrBlank(r.curMoo, 28)} ซอย ${valOrBlank(r.curSoi, 65)} ถนน ${valOrBlank(r.curRoad, 75)}
      </div>
      <div>
        ตำบล ${valOrBlank(r.curSubDistrict, 75)} อำเภอ ${valOrBlank(r.curDistrict, 75)} จังหวัด ${valOrBlank(r.curProvince, 75)} รหัสไปรษณีย์ ${valOrBlank(r.curZipcode, 48)}
      </div>
      <div>
        ระยะทางมาโรงเรียน ${valOrBlank(r.distanceKm, 35)} กม. เดินทางโดย ${valOrBlank(r.transportMode, 95)}
        ค่าเดินทาง ${chkBox(r.transportCostType !== 'เสียค่าเดินทาง')} ฟรี ${chkBox(r.transportCostType === 'เสียค่าเดินทาง')} วันละ ${valOrBlank(r.transportCostAmount, 35)} บาท
      </div>
      <div>
        มีพี่น้องรวม ${valOrBlank(r.siblingTotal, 25)} คน (พี่ชาย ${valOrBlank(r.siblingBrothers, 20)} พี่สาว ${valOrBlank(r.siblingSisters, 20)} น้องชาย ${valOrBlank(r.siblingYoungerBrothers, 20)} น้องสาว ${valOrBlank(r.siblingYoungerSisters, 20)})
        เรียนที่ รร.นี้ ${valOrBlank(r.siblingInSchool, 20)} คน
        พักอาศัยอยู่กับ ${valOrBlank(r.liveWith === 'อื่นๆ' ? r.liveWithOther : r.liveWith, 80)}
      </div>

      <div style="margin-top: 3px;">
        <strong>5. ข้อมูลบิดาผู้ให้กำเนิด</strong>
        ชื่อ - สกุล ${valOrBlank(fatherFullName, 175, true)} เลขบัตรประชาชน ${valOrBlank(r.fatherIdCard, 120)} หมู่เลือด ${valOrBlank(r.fatherBlood, 28)}
      </div>
      <div>
        อาชีพ ${valOrBlank(r.fatherJob, 95)} สถานที่ทำงาน ${valOrBlank(r.fatherWorkplace, 115)} รายได้ ${valOrBlank(r.fatherIncome, 55)} บาท/เดือน โทร ${valOrBlank(r.fatherPhone, 85)}
      </div>

      <div style="margin-top: 3px;">
        <strong>6. ข้อมูลมารดาผู้ให้กำเนิด</strong>
        ชื่อ - สกุล ${valOrBlank(motherFullName, 175, true)} เลขบัตรประชาชน ${valOrBlank(r.motherIdCard, 120)} หมู่เลือด ${valOrBlank(r.motherBlood, 28)}
      </div>
      <div>
        อาชีพ ${valOrBlank(r.motherJob, 95)} สถานที่ทำงาน ${valOrBlank(r.motherWorkplace, 115)} รายได้ ${valOrBlank(r.motherIncome, 55)} บาท/เดือน โทร ${valOrBlank(r.motherPhone, 85)}
      </div>
      <div>
        รายได้รวมบิดา-มารดา ${valOrBlank(r.parentsTotalIncome, 65)} บาท/เดือน
        สถานภาพ: ${chkBox(hasStatus('มีทะเบียนสมรส'))} อยู่ด้วยกัน(จดทะเบียน) ${chkBox(hasStatus('ไม่มีทะเบียนสมรส'))} อยู่ด้วยกัน(ไม่จดทะเบียน)
        ${chkBox(hasStatus('หย่าร้าง'))} หย่าร้าง ${chkBox(hasStatus('แยกกันอยู่'))} แยกกันอยู่
      </div>

      <div style="margin-top: 3px;">
        <strong>7. ข้อมูลผู้ปกครอง (ผู้ทำใบมอบตัว)</strong>
        ชื่อ - สกุล ${valOrBlank(guardianFullName, 170, true)} ความสัมพันธ์เป็น ${valOrBlank(r.guardianRel, 65)} เลขบัตร ${valOrBlank(r.guardianIdCard, 115)}
      </div>
      <div>
        อาชีพ ${valOrBlank(r.guardianJob, 100)} รายได้ ${valOrBlank(r.guardianIncome, 55)} บาท/เดือน เบอร์โทรติดต่อสะดวก ${valOrBlank(r.guardianPhone, 95)}
      </div>

      <div style="margin-top: 6px; text-indent: 24px; font-size: 12.2px;">
        ข้าพเจ้าขอรับรองว่าข้อความข้างต้นเป็นความจริงทุกประการ และยินดีปฏิบัติตามระเบียบข้อบังคับของโรงเรียนภัทรญาณวิทยาทุกประการ
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 12px; text-align: center;">
        <div>
          <div>ลงชื่อ......................................................นักเรียน</div>
          <div>(${valOrBlank(fullName, 155)})</div>
        </div>
        <div>
          <div>ลงชื่อ......................................................ผู้ปกครอง</div>
          <div>(${valOrBlank(guardianFullName, 155)})</div>
        </div>
      </div>
    </div>
  `;

  return page1Summary + page2EnrollmentForm;
}
