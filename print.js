/**
 * ระบบจัดหน้ากระดาษขนาด A4 (@media print) โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570
 * ครอบคลุม: ใบสมัครทุกรอบ (5 รูปแบบ), บัตรประจำตัวผู้เข้าสอบ และชุดเอกสารมอบตัว
 */

const LOGO_HTML = `<img src="logo.png" onerror="this.onerror=null; this.src='https://lh3.googleusercontent.com/d/1axf85dtp30DWppVZYgSc0yPLe_EsNSSs';" style="width:66px; height:66px; object-fit:contain;" />`;

function chk(cond) {
  return `<span class="chk-box">${cond ? '✓' : '&nbsp;'}</span>`;
}

function v(val, width = '80px', align = 'center') {
  const txt = (val !== undefined && val !== null && String(val).trim() !== '') ? String(val).trim() : '&nbsp;';
  return `<span class="dotted-val ${align === 'left' ? 'left' : ''}" style="min-width:${width};">${txt}</span>`;
}

function formatThaiBirthDateParts(isoDate) {
  if (!isoDate) return { d: '', m: '', y: '' };
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return { d: '', m: '', y: '' };
  const y = parseInt(parts[0], 10) + 543;
  const m = THAI_MONTHS[parseInt(parts[1], 10) - 1] || '';
  const d = String(parseInt(parts[2], 10));
  return { d, m, y: String(y) };
}

function getTodayThaiParts() {
  const now = new Date();
  return {
    d: String(now.getDate()),
    m: THAI_MONTHS[now.getMonth()],
    y: String(now.getFullYear() + 543)
  };
}

function openPrintPreview(docType) {
  const r = state.currentRecordForPrint;
  if (!r) return;

  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('print-wrapper').classList.remove('hidden');

  const target = document.getElementById('a4-render-target');
  if (docType === 'application') {
    if (r.round === 'M4_Quota') {
      target.innerHTML = renderM4QuotaApplicationA4(r);
    } else if (r.round === 'M4_General') {
      target.innerHTML = renderM4GeneralApplicationA4(r);
    } else {
      target.innerHTML = renderM1ApplicationA4(r);
    }
  } else if (docType === 'examCard') {
    target.innerHTML = renderExamCardA4(r);
  } else if (docType === 'enrollment') {
    target.innerHTML = renderEnrollmentA4(r);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closePrintPreview() {
  document.getElementById('print-wrapper').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
}

// =========================================================================
// 1. ใบสมัคร ม.4 รอบโควตา (2 หน้า รวมใบรับรองของคณะกรรมการ 3 ชุด)
// =========================================================================
function renderM4QuotaApplicationA4(r) {
  const bd = formatThaiBirthDateParts(r.birthDate);
  const td = getTodayThaiParts();
  const docs = String(r.docChecklist || '');

  return `
  <div class="a4-sheet">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
      <div style="border:1px solid #000; padding:6px 10px; font-size:12px; width:175px;">
        <div style="font-weight:bold; text-align:center;">(สำหรับเจ้าหน้าที่กรอก)</div>
        <div>วันที่สมัคร ${v('', '95px')}</div>
        <div>ลำดับสมัคร ${v(r.appNo, '95px')}</div>
      </div>
      <div style="text-align:center;">
        ${LOGO_HTML}
        <div style="font-weight:bold; font-size:16px;">โรงเรียนภัทรญาณวิทยา</div>
        <div style="font-weight:bold; font-size:15px;">ใบสมัครปีการศึกษา 2570</div>
        <div style="font-weight:bold; font-size:14px;">นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม)</div>
      </div>
      <div style="border:1px solid #000; width:82px; height:104px; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11px; padding:4px;">
        ติดรูปถ่าย<br>ชุดนักเรียน<br>ขนาด 1 นิ้ว
      </div>
    </div>

    <div style="text-align:right; margin-bottom:4px;">
      วันที่ ${v(td.d, '35px')} เดือน ${v(td.m, '85px')} พ.ศ. ${v(td.y, '50px')}
    </div>

    <div>
      1. ข้าพเจ้า (${r.prefix}) ${v(`${r.firstName} ${r.lastName}`, '215px', 'left')} เลขประจำตัวนักเรียน ${v(r.oldStudentId, '95px')}
    </div>
    <div>
      นักเรียนชั้น ${v(r.oldClassRoom, '70px')} เลขที่ ${v(r.oldRoomNo, '40px')} โรงเรียนภัทรญาณวิทยา
      เกิดวันที่ ${v(bd.d, '30px')} เดือน ${v(bd.m, '75px')} พ.ศ. ${v(bd.y, '45px')} อายุ ${v(r.age, '30px')} ปี
    </div>
    <div>
      เลขประจำตัวประชาชน ${v(r.idNumber, '150px')} โทรศัพท์นักเรียน ${v(r.phone, '115px')}
    </div>
    <div>
      ชื่อ-สกุลบิดา ${v(`${r.fatherPrefix}${r.fatherFirstName} ${r.fatherLastName}`, '210px', 'left')} เลขประจำตัวประชาชน ${v(r.fatherIdCard, '145px')}
    </div>
    <div>
      ชื่อ-สกุลมารดา ${v(`${r.motherPrefix}${r.motherFirstName} ${r.motherLastName}`, '205px', 'left')} เลขประจำตัวประชาชน ${v(r.motherIdCard, '145px')}
    </div>
    <div>
      ที่อยู่ปัจจุบัน บ้านเลขที่ ${v(r.curHouseNo, '55px')} หมู่ที่ ${v(r.curMoo, '35px')} ถนน ${v(r.curRoad, '85px')} ตำบล ${v(r.curSubDistrict, '95px')}
    </div>
    <div>
      อำเภอ ${v(r.curDistrict, '95px')} จังหวัด ${v(r.curProvince, '95px')} โทรศัพท์ผู้ปกครอง ${v(r.guardianPhone, '115px')}
    </div>

    <div style="margin-top:4px;">
      2. ข้าพเจ้ามีผลการเรียนสะสมในระดับชั้นมัธยมศึกษาปีที่ 1 – 3 เฉลี่ยสะสม (GPA) 5 ภาคเรียน เท่ากับ ${v(r.gpa5, '50px')}
      วิทย์ ${v(r.gpaSci, '45px')} คณิต ${v(r.gpaMath, '45px')} ภาษาต่างประเทศ ${v(r.gpaEng, '45px')}
    </div>

    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:4px;">
      <div style="width:68%;">
        <div>โดยเลือกแผนการเรียน ดังนี้</div>
        <div>${chk(!!r.plan1)} อันดับที่ 1 แผนการเรียน ${v(r.plan1, '230px', 'left')}</div>
        <div>${chk(!!r.plan2)} อันดับที่ 2 แผนการเรียน ${v(r.plan2, '230px', 'left')}</div>
        <div>${chk(!!r.plan3)} อันดับที่ 3 แผนการเรียน ${v(r.plan3, '230px', 'left')}</div>
        <div>${chk(!!r.plan4)} อันดับที่ 4 แผนการเรียน ${v(r.plan4, '230px', 'left')}</div>
        <div>${chk(!!r.plan5)} อันดับที่ 5 แผนการเรียน ${v(r.plan5, '230px', 'left')}</div>
        <div style="margin-top:3px;">3. ${chk(r.creditBank === 'ใช่')} ขอสมัครเข้าร่วมโครงการธนาคารหน่วยกิต (เครดิตแบงก์)</div>
      </div>
      <div style="width:30%; border:1px solid #000; padding:6px; font-size:11.5px; text-align:center;">
        <div style="font-weight:bold;">สำหรับกรรมการผู้ตรวจสอบ<br>ความถูกต้องของเกรด</div>
        <div style="margin-top:26px;">ลงชื่อตัวบรรจง...................................</div>
        <div>(....................................................)</div>
      </div>
    </div>

    <div style="text-align:right; margin:6px 0;">
      <div>ลงชื่อ......................................................นักเรียนผู้สมัคร</div>
      <div style="padding-right:35px;">(${r.prefix}${r.firstName} ${r.lastName})</div>
    </div>

    <div style="font-weight:bold; margin-bottom:2px;">ข้าพเจ้าส่งเอกสารประกอบการสมัคร พร้อมรับรองสำเนาถูกต้องทุกฉบับ ดังนี้</div>
    <table class="a4-table">
      <thead>
        <tr>
          <th style="width:52%;">รายการเอกสาร</th>
          <th style="width:48%;">สำหรับกรรมการตรวจเอกสาร</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>1. สำเนาใบ ปพ.1 : บ จำนวน 1 ฉบับ</td><td>${chk(docs.includes('ปพ.1'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>2. สำเนาทะเบียนบ้านของนักเรียน 1 ฉบับ</td><td>${chk(docs.includes('ทะเบียนบ้านนักเรียน'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>3. สำเนาทะเบียนบ้านของบิดาผู้ให้กำเนิด 1 ฉบับ</td><td>${chk(docs.includes('ทะเบียนบ้านบิดา'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>4. สำเนาทะเบียนบ้านของมารดาผู้ให้กำเนิด 1 ฉบับ</td><td>${chk(docs.includes('ทะเบียนบ้านมารดา'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>5. สำเนาบัตรประจำตัวประชาชนของนักเรียน 1 ฉบับ</td><td>${chk(docs.includes('บัตรประชาชนนักเรียน'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>6. สำเนาบัตรประจำตัวประชาชนของบิดาผู้ให้กำเนิด 1 ฉบับ</td><td>${chk(docs.includes('บัตรประชาชนบิดา'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>7. สำเนาบัตรประจำตัวประชาชนของมารดาผู้ให้กำเนิด 1 ฉบับ</td><td>${chk(docs.includes('บัตรประชาชนมารดา'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
        <tr><td>8. สำเนาใบสูติบัตร จำนวน 1 ฉบับ</td><td>${chk(docs.includes('สูติบัตรนักเรียน'))} มี &nbsp;&nbsp; ${chk(false)} ไม่มี เพราะ.............................</td></tr>
      </tbody>
    </table>

    <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:8px; font-size:12px;">
      <div style="width:55%; border:1px solid #000; padding:5px;">
        <strong>หมายเหตุ :</strong> ผู้สมัครและผู้ปกครองต้องตรวจสอบและรับรองความถูกต้องของเอกสารหลักฐานทุกฉบับ หากโรงเรียนตรวจพบ เอกสารหลักฐานที่ได้รับไม่ตรงหรือเป็นเท็จ ให้ถือว่าการสมัครเป็นโมฆะ และถือว่ามีความผิดทางกฎหมาย
      </div>
      <div style="width:42%; text-align:center;">
        <div>ลงชื่อตัวบรรจง................................................</div>
        <div>(................................................................)</div>
        <div>กรรมการตรวจเอกสาร</div>
      </div>
    </div>
  </div>

  <!-- หน้าที่ 2: คำรับรองคณะกรรมการ 3 ชุด -->
  <div class="a4-sheet" style="display:flex; flex-direction:column; justify-content:space-between;">
    <div style="border:1px solid #000; padding:18px;">
      <div style="font-weight:bold; font-size:15px; text-align:center; margin-bottom:10px;">คำรับรองของคณะกรรมการพิจารณาด้านความประพฤติ</div>
      <p style="text-indent:40px;">
        ผู้สมัคร (${r.prefix}${r.firstName} ${r.lastName} ชั้น ${r.oldClassRoom}) มีความประพฤติดี มีความขยันหมั่นเพียรในการศึกษา ไม่ติดทัณฑ์บนกับทางโรงเรียน เป็นไปตามเกณฑ์ประกาศโรงเรียนภัทรญาณวิทยา เรื่องการรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม) ปีการศึกษา 2570
      </p>
      <div style="text-align:right; margin-top:30px;">
        <div>ลงชื่อ......................................................ประธานกรรมการ</div>
        <div style="padding-right:42px;">(นางสุกัณญาณี วิชิตโชติ)</div>
      </div>
    </div>

    <div style="border:1px solid #000; padding:18px;">
      <div style="font-weight:bold; font-size:15px; text-align:center; margin-bottom:10px;">คำรับรองของคณะกรรมการพิจารณาด้านผลการเรียน</div>
      <p style="text-indent:40px;">
        ผู้สมัครมีผลการเรียนเฉลี่ยเป็นไปตามเกณฑ์ประกาศโรงเรียนภัทรญาณวิทยา เรื่องการรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม) ปีการศึกษา 2570
      </p>
      <div style="text-align:right; margin-top:30px;">
        <div>ลงชื่อ......................................................ประธานกรรมการ</div>
        <div style="padding-right:42px;">(นางสาวทวิณา ไชยยงยศ)</div>
      </div>
    </div>

    <div style="border:1px solid #000; padding:18px;">
      <div style="font-weight:bold; font-size:15px; text-align:center; margin-bottom:10px;">สรุปผลการพิจารณา</div>
      <div style="margin:12px 0 12px 40px;">
        <div>${chk(false)} ผ่านคุณสมบัติ</div>
        <div style="margin-top:8px;">${chk(false)} ไม่ผ่านคุณสมบัติ เพราะ........................................................................................................</div>
      </div>
      <div style="text-align:right; margin-top:30px;">
        <div>ลงชื่อ......................................................ประธานกรรมการ</div>
        <div style="padding-right:45px;">(นายเทิดศักดิ์ ทองย้อย)</div>
      </div>
    </div>
  </div>
  `;
}

// =========================================================================
// 2. ใบสมัคร ม.4 (ประเภททั่วไป และ ประเภทเงื่อนไขพิเศษ)
// =========================================================================
function renderM4GeneralApplicationA4(r) {
  const bd = formatThaiBirthDateParts(r.birthDate);
  const td = getTodayThaiParts();
  const isSpecial = r.subType === 'เงื่อนไขพิเศษ';
  const docs = String(r.docChecklist || '');

  return `
  <div class="a4-sheet">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
      <div style="border:1px solid #000; padding:5px 8px; font-size:11.5px; width:195px; text-align:center;">
        <div style="font-weight:bold;">ยื่นใบสมัคร ...สำหรับเจ้าหน้าที่...</div>
        <div>ลำดับเลขที่สมัคร ${v(r.officialNo, '85px')}</div>
        <div>วันที่ 14 - 20 มีนาคม 2570</div>
        <div>ที่โรงเรียนภัทรญาณวิทยา</div>
      </div>
      <div style="text-align:center;">
        ${LOGO_HTML}
        <div style="font-weight:bold; font-size:15px;">โรงเรียนภัทรญาณวิทยา</div>
        <div style="font-weight:bold; font-size:15px;">ใบสมัคร (ประเภท${isSpecial ? 'เงื่อนไขพิเศษ' : 'ทั่วไป'})</div>
        <div style="font-weight:bold; font-size:13.5px;">เข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570</div>
      </div>
      <div style="width:95px; text-align:center;">
        <div style="font-size:11px; margin-bottom:2px;">ลำดับกรอกใบสมัคร <strong>${r.appNo}</strong></div>
        <div style="border:1px solid #000; width:82px; height:98px; margin:0 auto; display:flex; align-items:center; justify-content:center; font-size:11px;">
          ติดรูปถ่าย<br>ขนาด 1 นิ้ว
        </div>
      </div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; margin:4px 0;">
      <div>
        <strong>ข้อมูลนักเรียน</strong> &nbsp;
        ${chk(r.studentType === 'M3_OLD')} นร. ม.3 เดิมจบ ปี 69 เลขประจำตัว ${v(r.oldStudentId, '65px')} &nbsp;
        ${chk(r.studentType !== 'M3_OLD')} นอกเขตพื้นที่บริการของโรงเรียน(เด็กใหม่)
      </div>
    </div>
    <div style="text-align:right; margin-bottom:3px;">
      วันที่ ${v(td.d, '30px')} เดือน ${v(td.m, '75px')} พ.ศ. ${v(td.y, '45px')}
    </div>

    <div>
      1. ชื่อ-นามสกุล นักเรียน
      ${chk(r.prefix === 'เด็กชาย')} ด.ช. ${chk(r.prefix === 'เด็กหญิง')} ด.ญ. ${chk(r.prefix === 'นาย')} นาย ${chk(r.prefix === 'นางสาว')} นางสาว
      ${v(`${r.firstName} ${r.lastName}`, '245px', 'left')}
    </div>
    <div>
      เลขประจำตัวประชาชน ${v(r.idNumber, '150px')} โทรศัพท์ ${v(r.phone, '105px')} เกิดวันที่ ${v(bd.d, '28px')} เดือน ${v(bd.m, '65px')} พ.ศ. ${v(bd.y, '40px')} อายุ ${v(r.age, '25px')} ปี
    </div>
    <div>
      ชื่อ-นามสกุล บิดา ${v(`${r.fatherPrefix}${r.fatherFirstName} ${r.fatherLastName}`, '225px', 'left')} เลขประจำตัวประชาชน ${v(r.fatherIdCard, '150px')}
    </div>
    <div>
      ชื่อ-นามสกุล มารดา ${v(`${r.motherPrefix}${r.motherFirstName} ${r.motherLastName}`, '215px', 'left')} เลขประจำตัวประชาชน ${v(r.motherIdCard, '150px')}
    </div>
    <div>
      ชื่อ-นามสกุล ผู้ปกครอง ${v(`${r.guardianPrefix}${r.guardianFirstName} ${r.guardianLastName}`, '205px', 'left')} เลขประจำตัวประชาชน ${v(r.guardianIdCard, '150px')}
    </div>
    <div>
      ความสัมพันธ์กับนักเรียน ${v(r.guardianRel, '140px')} โทรศัพท์ ${v(r.guardianPhone, '130px')}
    </div>
    <div>
      ที่อยู่ตามทะเบียนบ้าน บ้านเลขที่ ${v(r.regHouseNo, '55px')} หมู่ที่ ${v(r.regMoo, '35px')} ตำบล ${v(r.regSubDistrict, '100px')} อำเภอ ${v(r.regDistrict, '95px')} จังหวัด ${v(r.regProvince, '95px')}
    </div>
    <div>
      ที่อยู่ที่ติดต่อได้สะดวก บ้านเลขที่ ${v(r.curHouseNo, '55px')} หมู่ที่ ${v(r.curMoo, '35px')} ตำบล ${v(r.curSubDistrict, '100px')} อำเภอ ${v(r.curDistrict, '95px')} จังหวัด ${v(r.curProvince, '95px')}
    </div>
    <div>
      กำลังศึกษาหรือจบชั้นมัธยมศึกษาปีที่ 3 จากโรงเรียน ${v(r.oldSchool, '230px', 'left')} จังหวัด ${v(r.oldSchoolProvince, '110px')}
    </div>
    <div>
      ข้าพเจ้าขอสมัครเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570 โดยมีผลการเรียนเฉลี่ยสะสม (GPA) 5 ภาคเรียน เท่ากับ ${v(r.gpa5, '45px')} วิทย์ ${v(r.gpaSci, '45px')} คณิต ${v(r.gpaMath, '45px')} ภาษาต่างประเทศ ${v(r.gpaEng, '45px')}
    </div>

    ${isSpecial ? `
      <div style="margin-top:3px;">
        โดยเลือกแผนการเรียน ${chk(!!r.plan1)} อันดับที่ 1 แผนการเรียน ${v(r.plan1, '175px', 'left')} ${chk(!!r.plan2)} อันดับที่ 2 แผนการเรียน ${v(r.plan2, '175px', 'left')}
      </div>
      <div>
        โดยสมัครประเภทเงื่อนไขพิเศษ ตามหลักเกณฑ์ข้อที่ (2) นักเรียนที่เป็นผู้ยากไร้ และด้อยโอกาส โดยเป็นนักเรียนที่มีความบกพร่อง ทางด้าน ${v(r.disabilityType, '240px', 'left')}
      </div>
      <div>2. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2570 ประเภทเงื่อนไขพิเศษ ทุกประการ</div>
    ` : `
      <div style="margin-top:3px;">โดยเลือกแผนการเรียน ดังนี้</div>
      <div>
        ${chk(!!r.plan1)} อันดับที่ 1 แผนการเรียน ${v(r.plan1, '195px', 'left')} &nbsp;
        ${chk(!!r.plan2)} อันดับที่ 2 แผนการเรียน ${v(r.plan2, '195px', 'left')}
      </div>
      <div>
        ${chk(!!r.plan3)} อันดับที่ 3 แผนการเรียน ${v(r.plan3, '195px', 'left')} &nbsp;
        ${chk(!!r.plan4)} อันดับที่ 4 แผนการเรียน ${v(r.plan4, '195px', 'left')}
      </div>
      <div>${chk(!!r.plan5)} อันดับที่ 5 แผนการเรียน ${v(r.plan5, '195px', 'left')}</div>
      <div>2. ${chk(r.creditBank === 'ใช่')} ขอสมัครเข้าร่วมโครงการธนาคารหน่วยกิต (เครดิตแบงก์)</div>
      <div>3. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2570 ทุกประการ</div>
    `}

    <div style="margin-top:4px; font-weight:bold;">ข้าพเจ้าได้เสนอเอกสารและหลักฐานประกอบการสมัคร ดังนี้</div>
    <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-top:2px;">
      <div style="width:36%;">
        <div>สำเนาใบ ปพ.1 : บ (มีอย่างใดอย่างหนึ่ง)</div>
        <div style="padding-left:10px;">${chk(docs.includes('ฉบับจบ'))} ฉบับจบ ชั้น ม. 3</div>
        <div style="padding-left:10px;">${chk(docs.includes('5 ภาคเรียน'))} ฉบับ 5 ภาคเรียน (กำลังศึกษา ชั้น ม. 3)</div>
        <div>${chk(docs.includes('สูติบัตร'))} สำเนาใบสูติบัตรของนักเรียน</div>
        <div>${chk(docs.includes('รูปถ่าย'))} รูปถ่าย ขนาด 1 นิ้ว จำนวน 3 รูป</div>
        ${isSpecial ? `<div>${chk(true)} ใบรับรองแพทย์ระบุความบกพร่อง</div>` : ''}
        <div>${chk(false)} อื่น ๆ ................................................</div>
      </div>
      <div style="width:28%;">
        <div>สำเนาทะเบียนบ้านของ</div>
        <div style="padding-left:10px;">${chk(docs.includes('ทะเบียนบ้านนักเรียน'))} นักเรียน</div>
        <div style="padding-left:10px;">${chk(docs.includes('ทะเบียนบ้านบิดา'))} บิดาผู้ให้กำเนิด</div>
        <div style="padding-left:10px;">${chk(docs.includes('ทะเบียนบ้านมารดา'))} มารดาผู้ให้กำเนิด</div>
      </div>
      <div style="width:34%;">
        <div>สำเนาบัตรประจำตัวประชาชนของ</div>
        <div style="padding-left:10px;">${chk(docs.includes('บัตรประชาชนนักเรียน'))} นักเรียน</div>
        <div style="padding-left:10px;">${chk(docs.includes('บัตรประชาชนบิดา'))} บิดาผู้ให้กำเนิด</div>
        <div style="padding-left:10px;">${chk(docs.includes('บัตรประชาชนมารดา'))} มารดาผู้ให้กำเนิด</div>
      </div>
    </div>

    <div style="display:flex; justify-content:space-around; text-align:center; margin-top:16px; font-size:13px;">
      <div>
        <div>(ลงชื่อ)......................................................ผู้สมัคร</div>
        <div>(${r.prefix}${r.firstName} ${r.lastName})</div>
      </div>
      <div>
        <div>(ลงชื่อ)......................................................ผู้ตรวจหลักฐาน</div>
        <div>(......................................................)</div>
        <div>........../........../..........</div>
      </div>
    </div>
    <div style="margin-top:6px; font-size:12px;">หมายเหตุ ........................................................................................................................................................................</div>
  </div>
  `;
}

// =========================================================================
// 3. ใบสมัคร ม.1 (ประเภททั่วไป และ ประเภทเงื่อนไขพิเศษ)
// =========================================================================
function renderM1ApplicationA4(r) {
  const bd = formatThaiBirthDateParts(r.birthDate);
  const td = getTodayThaiParts();
  const isSpecial = r.subType === 'เงื่อนไขพิเศษ';
  const docs = String(r.docChecklist || '');

  return `
  <div class="a4-sheet">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
      <div style="border:1px solid #000; padding:5px 8px; font-size:11.5px; width:195px; text-align:center;">
        <div style="font-weight:bold;">ยื่นใบสมัคร ...สำหรับเจ้าหน้าที่...</div>
        <div>ลำดับเลขที่สมัคร ${v(r.officialNo, '85px')}</div>
        <div>วันที่ 17 - 21 มีนาคม 2570</div>
        <div>ที่โรงเรียนภัทรญาณวิทยา</div>
      </div>
      <div style="text-align:center;">
        ${LOGO_HTML}
        <div style="font-weight:bold; font-size:15px;">โรงเรียนภัทรญาณวิทยา</div>
        <div style="font-weight:bold; font-size:15px;">ใบสมัคร (ประเภท${isSpecial ? 'เงื่อนไขพิเศษ' : 'ทั่วไป'})</div>
        <div style="font-weight:bold; font-size:13.5px;">เข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570</div>
      </div>
      <div style="width:95px; text-align:center;">
        <div style="font-size:11px; margin-bottom:2px;">ลำดับกรอกใบสมัคร <strong>${r.appNo}</strong></div>
        <div style="border:1px solid #000; width:82px; height:98px; margin:0 auto; display:flex; align-items:center; justify-content:center; font-size:11px;">
          ติดรูปถ่าย<br>ขนาด 1 นิ้ว
        </div>
      </div>
    </div>

    <div style="margin:4px 0;">
      <strong>ข้อมูลนักเรียน</strong> &nbsp;&nbsp;
      ${chk(r.serviceArea === 'IN_AREA')} อยู่ในเขตพื้นที่บริการของโรงเรียน &nbsp;&nbsp;&nbsp;
      ${chk(r.serviceArea !== 'IN_AREA')} อยู่นอกเขตพื้นที่บริการของโรงเรียน
    </div>
    <div style="text-align:right; margin-bottom:3px;">
      วันที่ ${v(td.d, '30px')} เดือน ${v(td.m, '75px')} พ.ศ. ${v(td.y, '45px')}
    </div>

    <div>
      1. ชื่อ-นามสกุล นักเรียน
      ${chk(r.prefix === 'เด็กชาย')} ด.ช. ${chk(r.prefix === 'เด็กหญิง')} ด.ญ.
      ${v(`${r.firstName} ${r.lastName}`, '310px', 'left')}
    </div>
    <div>
      เลขประจำตัวประชาชน ${v(r.idNumber, '150px')} โทรศัพท์ ${v(r.phone, '105px')} เกิดวันที่ ${v(bd.d, '28px')} เดือน ${v(bd.m, '65px')} พ.ศ. ${v(bd.y, '40px')} อายุ ${v(r.age, '25px')} ปี
    </div>
    <div>
      ชื่อ-นามสกุล บิดา ${v(`${r.fatherPrefix}${r.fatherFirstName} ${r.fatherLastName}`, '225px', 'left')} เลขประจำตัวประชาชน ${v(r.fatherIdCard, '150px')}
    </div>
    <div>
      ชื่อ-นามสกุล มารดา ${v(`${r.motherPrefix}${r.motherFirstName} ${r.motherLastName}`, '215px', 'left')} เลขประจำตัวประชาชน ${v(r.motherIdCard, '150px')}
    </div>
    <div>
      ชื่อ-นามสกุล ผู้ปกครอง ${v(`${r.guardianPrefix}${r.guardianFirstName} ${r.guardianLastName}`, '205px', 'left')} เลขประจำตัวประชาชน ${v(r.guardianIdCard, '150px')}
    </div>
    <div>
      ความสัมพันธ์กับนักเรียน ${v(r.guardianRel, '140px')} โทรศัพท์ ${v(r.guardianPhone, '130px')}
    </div>
    <div>
      ที่อยู่ตามทะเบียนบ้าน บ้านเลขที่ ${v(r.regHouseNo, '55px')} หมู่ที่ ${v(r.regMoo, '35px')} ตำบล ${v(r.regSubDistrict, '100px')} อำเภอ ${v(r.regDistrict, '95px')} จังหวัด ${v(r.regProvince, '95px')}
    </div>
    <div>
      ที่อยู่ที่ติดต่อได้สะดวก บ้านเลขที่ ${v(r.curHouseNo, '55px')} หมู่ที่ ${v(r.curMoo, '35px')} ตำบล ${v(r.curSubDistrict, '100px')} อำเภอ ${v(r.curDistrict, '95px')} จังหวัด ${v(r.curProvince, '95px')}
    </div>
    <div>
      กำลังศึกษาหรือจบชั้นประถมศึกษาปีที่ 6 จากโรงเรียน ${v(r.oldSchool, '235px', 'left')} จังหวัด ${v(r.oldSchoolProvince, '110px')}
    </div>

    ${isSpecial ? `
      <div style="margin-top:4px;">
        ข้าพเจ้าขอสมัครเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570
        โดยเลือกแผนการเรียน ดังนี้ อันดับที่ 1 แผนการเรียน ${v(r.plan1, '190px', 'left')}
      </div>
      <div>
        โดยสมัครประเภทเงื่อนไขพิเศษ ตามหลักเกณฑ์ข้อที่ (2) นักเรียนที่เป็นผู้ยากไร้ และด้อยโอกาส โดยเป็นนักเรียนที่มีความบกพร่อง ทางด้าน ${v(r.disabilityType, '230px', 'left')}
      </div>
      <div>2. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 ปีการศึกษา 2570 ประเภทเงื่อนไขพิเศษ ทุกประการ</div>
    ` : `
      <div style="margin-top:4px;">
        ข้าพเจ้าขอสมัครเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570
        โดยเลือกแผนการเรียน ดังนี้ อันดับที่ 1 แผนการเรียน ${v(r.plan1, '145px', 'left')} อันดับที่ 2 แผนการเรียน ${v(r.plan2, '145px', 'left')}
      </div>
      <div>2. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 ปีการศึกษา 2570 ทุกประการ</div>
    `}

    <div style="margin-top:6px; font-weight:bold;">ข้าพเจ้าได้เสนอเอกสารและหลักฐานประกอบการสมัคร ดังนี้</div>
    <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-top:3px;">
      <div style="width:38%;">
        <div>มีอย่างใดอย่างหนึ่ง</div>
        <div style="padding-left:10px;">${chk(docs.includes('ฉบับจบ'))} สำเนาใบ ปพ.1 : ป (ฉบับจบ ป.6)</div>
        <div style="padding-left:10px;">${chk(docs.includes('ปพ.7'))} ใบรับรอง ปพ.7 แสดงว่ากำลังศึกษาอยู่ ป.6</div>
        <div>${chk(docs.includes('สูติบัตร'))} สำเนาใบสูติบัตรของนักเรียน</div>
        <div>${chk(docs.includes('รูปถ่าย'))} รูปถ่าย ขนาด 1 นิ้ว จำนวน 3 รูป</div>
        ${isSpecial ? `<div>${chk(true)} ใบรับรองแพทย์ระบุความบกพร่อง</div>` : ''}
        <div>${chk(false)} อื่น ๆ ................................................</div>
      </div>
      <div style="width:27%;">
        <div>สำเนาทะเบียนบ้านของ</div>
        <div style="padding-left:10px;">${chk(docs.includes('ทะเบียนบ้านนักเรียน'))} นักเรียน</div>
        <div style="padding-left:10px;">${chk(docs.includes('ทะเบียนบ้านบิดา'))} บิดาผู้ให้กำเนิด</div>
        <div style="padding-left:10px;">${chk(docs.includes('ทะเบียนบ้านมารดา'))} มารดาผู้ให้กำเนิด</div>
      </div>
      <div style="width:33%;">
        <div>สำเนาบัตรประจำตัวประชาชนของ</div>
        <div style="padding-left:10px;">${chk(docs.includes('บัตรประชาชนนักเรียน'))} นักเรียน</div>
        <div style="padding-left:10px;">${chk(docs.includes('บัตรประชาชนบิดา'))} บิดาผู้ให้กำเนิด</div>
        <div style="padding-left:10px;">${chk(docs.includes('บัตรประชาชนมารดา'))} มารดาผู้ให้กำเนิด</div>
      </div>
    </div>

    <div style="display:flex; justify-content:space-around; text-align:center; margin-top:22px; font-size:13px;">
      <div>
        <div>(ลงชื่อ)......................................................ผู้สมัคร</div>
        <div>(${r.prefix}${r.firstName} ${r.lastName})</div>
      </div>
      <div>
        <div>(ลงชื่อ)......................................................ผู้ตรวจหลักฐาน</div>
        <div>(......................................................)</div>
        <div>........../........../..........</div>
      </div>
    </div>
    <div style="margin-top:8px; font-size:12px;">หมายเหตุ ........................................................................................................................................................................</div>
  </div>
  `;
}

// =========================================================================
// 4. บัตรประจำตัวผู้เข้าสอบ (2 ท่อนใน 1 แผ่น A4)
// =========================================================================
function renderExamCardA4(r) {
  const isM4 = r.round.startsWith('M4');
  const isQuota = r.round === 'M4_Quota';
  const examDate = isM4 ? '28 มี.ค. 70' : '27 มี.ค. 70';
  const levelText = isQuota
    ? 'ระดับชั้นมัธยมศึกษาปีที่ 4 (ม.3 เดิม)'
    : `ระดับชั้นมัธยมศึกษาปีที่ ${isM4 ? '4' : '1'} &nbsp;&nbsp; ประเภท ${r.subType || 'ทั่วไป'}`;

  const renderCardBox = (copyLabel) => `
    <div style="border:1.5px solid #000; padding:14px 18px; position:relative; margin-bottom:14px;">
      <div style="position:absolute; top:8px; right:12px; font-weight:bold; font-size:12px; border:1px solid #000; padding:2px 8px;">
        ${copyLabel}
      </div>
      <div style="display:flex; align-items:center; gap:14px; border-bottom:1px solid #000; padding-bottom:8px; margin-bottom:10px;">
        ${LOGO_HTML}
        <div>
          <div style="font-weight:bold; font-size:17px;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-weight:bold; font-size:15px;">บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570</div>
          <div style="font-weight:bold; font-size:14px;">${levelText}</div>
        </div>
      </div>

      <div style="font-size:14.5px; line-height:1.9;">
        <div>
          เลขประจำตัวสอบ ${v(r.examSeatNo || 'รอเจ้าหน้าที่กำหนด', '165px')}
          ${isQuota ? `&nbsp;&nbsp; เลขที่ผู้สมัคร ${v(r.appNo, '110px')}` : `&nbsp;&nbsp; ลำดับกรอกใบสมัคร ${v(r.appNo, '90px')}`}
        </div>
        <div>
          ชื่อ - นามสกุล ${v(`${r.prefix}${r.firstName} ${r.lastName}`, '360px', 'left')}
        </div>
        <div>
          วันที่สอบ <strong>${examDate}</strong> &nbsp;&nbsp;&nbsp;&nbsp; ห้องสอบที่ ${v(r.examRoom, '150px')}
        </div>
      </div>

      <div style="display:flex; justify-content:space-around; text-align:center; margin-top:26px; font-size:13px;">
        <div>
          <div>ลงชื่อ......................................................</div>
          <div>(......................................................)</div>
          <div>เจ้าหน้าที่ออกบัตร</div>
        </div>
        <div>
          <div>ลงชื่อ......................................................</div>
          <div>(${r.prefix}${r.firstName} ${r.lastName})</div>
          <div>ผู้สมัคร</div>
        </div>
      </div>
    </div>
  `;

  return `
  <div class="a4-sheet" style="display:flex; flex-direction:column; justify-content:center;">
    ${renderCardBox('สำหรับโรงเรียน')}
    <div style="border-top:1px dashed #666; margin:10px 0 22px 0; text-align:center; font-size:11px; color:#555;">ตัดตามรอยประ</div>
    ${renderCardBox('สำหรับผู้สมัคร')}
  </div>
  `;
}

// =========================================================================
// 5. เอกสารสรุปการมอบตัว + ใบมอบตัวนักเรียน (3 หน้า A4)
// =========================================================================
function renderEnrollmentA4(r) {
  const isM4 = r.round.startsWith('M4');
  const bd = formatThaiBirthDateParts(r.birthDate);
  const td = getTodayThaiParts();
  const st = String(r.parentsStatus || '');

  return `
  <!-- หน้าที่ 1: เอกสารสรุปการมอบตัว -->
  <div class="a4-sheet">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
      <div style="width:90px;">${LOGO_HTML}</div>
      <div style="text-align:center;">
        <div style="font-weight:bold; font-size:16px;">เอกสารสรุปการมอบตัว ปีการศึกษา 2570</div>
        <div style="font-weight:bold; font-size:15px;">โรงเรียนภัทรญาณวิทยา</div>
        <div style="margin-top:4px;">${chk(!isM4)} ม.ต้น &nbsp;&nbsp;&nbsp;&nbsp; ${chk(isM4)} ม.ปลาย</div>
      </div>
      <div style="border:1px solid #000; width:96px; height:122px; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11px; padding:4px;">
        ติดรูปถ่าย<br>ชุดนักเรียน<br>ขนาด 1.5 นิ้ว
      </div>
    </div>

    <div>
      ชื่อ - นามสกุลนักเรียน ${v(`${r.prefix}${r.firstName} ${r.lastName}`, '240px', 'left')}
      เข้าเรียนระดับชั้นมัธยมศึกษาปีที่ ${v(isM4 ? '4' : '1', '35px')} เลขประจำตัวนักเรียน ${v(r.oldStudentId, '90px')}
    </div>
    <div style="font-size:11.5px; color:#333; margin-bottom:6px;">
      (นักเรียน ม.3 เดิมกรอกเลขประจำตัวนักเรียนเดิม นักเรียนใหม่ให้เจ้าหน้าที่ทะเบียนกรอกเลขประจำตัวใหม่ให้)
    </div>

    <table class="a4-table" style="font-size:12px;">
      <thead>
        <tr>
          <th style="width:48%;">ผู้ปกครองจัดเอกสารทั้งฉบับจริงและถ่ายเอกสารเรียงลำดับ ดังนี้</th>
          <th style="width:52%;">ครูทำหน้าที่ตรวจหลักฐานและรับไว้ตามลำดับ ดังนี้</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="vertical-align:top; line-height:1.6;">
            <div>${chk(true)} 1. เอกสารสรุปการมอบตัว</div>
            <div>${chk(true)} 2. ใบมอบตัวนักเรียน</div>
            <div>${chk(true)} 3. สำเนาหลักฐานการจบหลักสูตร (ปพ.1:ป หรือ ปพ.1:บ)</div>
            <div>${chk(true)} 4. สำเนาทะเบียนบ้านของนักเรียน</div>
            <div>${chk(true)} 5. สำเนาทะเบียนบ้านของบิดา</div>
            <div>${chk(true)} 6. สำเนาทะเบียนบ้านของมารดา</div>
            <div>${chk(true)} 7. สำเนาบัตรประจำตัวประชาชนของนักเรียน</div>
            <div>${chk(true)} 8. สำเนาบัตรประจำตัวประชาชนของบิดา</div>
            <div>${chk(true)} 9. สำเนาบัตรประจำตัวประชาชนของมารดา</div>
            <div>${chk(true)} 10. สำเนาใบสูติบัตรของนักเรียน</div>
            <div>${chk(false)} 11. สำเนาหลักฐานการเปลี่ยนชื่อ/ชื่อสกุล (ถ้ามี)</div>
            <div style="font-size:11px; margin-top:4px;">* เอกสารทุกฉบับให้ผู้ปกครองลงชื่อรับรองสำเนาถูกต้อง พร้อมนำตัวจริงมาตรวจสอบ</div>
            <div style="text-align:center; margin-top:16px;">
              <div>ลงชื่อ......................................................</div>
              <div>(${r.guardianPrefix}${r.guardianFirstName} ${r.guardianLastName})</div>
              <div>ลงชื่อผู้ปกครอง</div>
            </div>
          </td>
          <td style="vertical-align:top; line-height:1.65;">
            <div>1. ใบมอบตัวที่กรอกข้อมูลถูกต้องชัดเจน &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>2. หลักฐานแสดงการจบหลักสูตร ป.6 / ม.3 &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>3. สำเนาทะเบียนบ้านของนักเรียน &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>4. สำเนาทะเบียนบ้านของบิดา &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>5. สำเนาทะเบียนบ้านของมารดา &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>6. สำเนาบัตรประจำตัวประชาชนของนักเรียน &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>7. สำเนาบัตรประจำตัวประชาชนของบิดา &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>8. สำเนาบัตรประจำตัวประชาชนของมารดา &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>9. สำเนาสูติบัตร &nbsp; ${chk(false)} มี ${chk(false)} ไม่มี</div>
            <div>10. อื่น ๆ ....................................................................</div>
          </td>
        </tr>
      </tbody>
    </table>

    <div style="font-size:12px; margin-top:6px;">
      <strong>หมายเหตุ การกรอกเอกสารในข้อที่ 2 ใบมอบตัวนักเรียน :</strong>
      1. คำนำหน้าบิดา, มารดา ให้ถือตาม ท.ร.14 (สำเนาทะเบียนบ้าน) &nbsp;
      2. ผู้ที่มียศตำแหน่งให้เขียนยศเต็ม ไม่ใช้อักษรย่อ &nbsp;
      3. นักเรียนต้องทราบหมู่เลือดก่อนมอบตัว
    </div>

    <table class="a4-table" style="margin-top:8px; text-align:center;">
      <tr>
        <th style="width:34%;">บันทึกของผู้ตรวจสอบหลักฐาน</th>
        <th style="width:33%;">บันทึกของเจ้าหน้าที่การเงิน</th>
        <th style="width:33%;">บันทึกของหัวหน้าชุดมอบตัว</th>
      </tr>
      <tr>
        <td style="height:75px; vertical-align:bottom;">
          <div>ลงชื่อ........................................</div>
          <div>(........................................)</div>
          <div>ผู้ตรวจ/รับหลักฐาน</div>
        </td>
        <td style="height:75px; vertical-align:bottom;">
          <div style="margin-bottom:8px;">${chk(false)} ชำระเงินแล้ว &nbsp; ${chk(false)} ยังไม่ได้ชำระเงิน</div>
          <div>ลงชื่อ........................................</div>
          <div>ผู้รับเงิน</div>
        </td>
        <td style="height:75px; vertical-align:bottom;">
          <div>ลงชื่อ........................................</div>
          <div>(........................................)</div>
          <div>หัวหน้าชุดมอบตัว</div>
        </td>
      </tr>
    </table>
  </div>

  <!-- หน้าที่ 2: ใบมอบตัวนักเรียน (หน้า 1) -->
  <div class="a4-sheet">
    <div style="display:flex; align-items:center; gap:12px; margin-bottom:4px;">
      ${LOGO_HTML}
      <div>
        <div style="font-weight:bold; font-size:16px;">ใบมอบตัวนักเรียน ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา</div>
        <div>
          ชื่อนักเรียน (${r.prefix}) ${v(`${r.firstName} ${r.lastName}`, '225px', 'left')}
          ระดับชั้น ${chk(!isM4)} ม.1 &nbsp; ${chk(isM4)} ม.4 &nbsp; ${chk(false)} ม.อื่น ๆ
        </div>
        <div>เพื่อเป็นนักเรียนโรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
      </div>
    </div>

    <div style="text-align:right;">วันที่ ${v(td.d, '30px')} เดือน ${v(td.m, '75px')} พ.ศ. ${v(td.y, '45px')}</div>
    <div>
      ข้าพเจ้า (${r.guardianPrefix}) ${v(`${r.guardianFirstName} ${r.guardianLastName}`, '235px', 'left')} เกี่ยวข้องกับนักเรียนเป็น ${v(r.guardianRel, '110px')}
    </div>
    <div>ขอทำใบมอบตัวนักเรียนให้ไว้ต่อผู้อำนวยการโรงเรียนภัทรญาณวิทยา ดังนี้</div>
    <div>
      ด้วย (${r.prefix}) ชื่อ ${v(r.firstName, '155px', 'left')} นามสกุล ${v(r.lastName, '165px', 'left')} ชื่อเล่น ${v(r.nickName, '75px')}
    </div>
    <div>
      เลขประจำตัวประชาชน (13 หลัก) ${v(r.idNumber, '150px')} วัน เดือน ปีเกิด ${v(`${bd.d} ${bd.m} ${bd.y}`, '140px')} เพศ ${chk(r.gender === 'ชาย')} ชาย ${chk(r.gender === 'หญิง')} หญิง
    </div>
    <div>
      เชื้อชาติ ${v(r.race, '75px')} สัญชาติ ${v(r.nationality, '75px')} ศาสนา ${v(r.religion, '75px')}
      หมู่เลือด ${chk(r.bloodGroup === 'เอ')} เอ ${chk(r.bloodGroup === 'บี')} บี ${chk(r.bloodGroup === 'เอบี')} เอบี ${chk(r.bloodGroup === 'โอ')} โอ ${chk(false)} อื่นๆ
    </div>
    <div>
      น้ำหนัก ${v(r.weight, '55px')} กิโลกรัม ส่วนสูง ${v(r.height, '55px')} เซนติเมตร
      ความพิการของนักเรียน ${chk(r.disabilityStatus !== 'มี')} ไม่มี ${chk(r.disabilityStatus === 'มี')} มี ระบุ ${v(r.disabilityType, '135px')}
    </div>
    <div>ความสามารถพิเศษ ${v(r.specialSkill, '430px', 'left')}</div>
    <div>
      ก่อนเข้ามาเรียนที่โรงเรียนภัทรญาณวิทยา สถานศึกษาเดิมชื่อ โรงเรียน ${v(r.oldSchool, '220px', 'left')} จังหวัด ${v(r.oldSchoolProvince, '105px')}
    </div>
    <div>
      รหัสประจำบ้าน ${v(r.houseCode, '125px')} ชื่อหมู่บ้าน ${v(r.villageName, '145px')} บ้านเลขที่ ${v(r.regHouseNo, '60px')} หมู่ที่ ${v(r.regMoo, '35px')}
    </div>
    <div>
      ซอย ${v(r.regSoi, '100px')} ถนน ${v(r.regRoad, '110px')} ตำบล ${v(r.regSubDistrict, '115px')} อำเภอ ${v(r.regDistrict, '110px')}
    </div>
    <div>
      จังหวัด ${v(r.regProvince, '115px')} รหัสไปรษณีย์ ${v(r.regZipcode, '75px')} โทรศัพท์มือถือ ${v(r.phone, '135px')}
    </div>
    <div>
      ระยะทางจากบ้านถึงโรงเรียน ${v(r.distanceKm, '55px')} กิโลเมตร พาหนะที่ใช้เดินทาง ${v(r.transportMode, '135px')}
      ค่าใช้จ่าย ${chk(r.transportCostType !== 'เสียค่าเดินทาง')} ฟรี ${chk(r.transportCostType === 'เสียค่าเดินทาง')} เสียค่าเดินทาง ${v(r.transportCostAmount, '45px')} บาท
    </div>
    <div>
      ตำบลที่เกิดตามสูติบัตร ${v(r.birthSubDistrict, '130px')} อำเภอที่เกิดตามสูติบัตร ${v(r.birthDistrict, '130px')}
    </div>
    <div>
      จังหวัดที่เกิดตามสูติบัตร ${v(r.birthProvince, '130px')} โรงพยาบาลที่เกิดตามสูติบัตร ${v(r.birthHospital, '210px', 'left')}
    </div>
    <div>
      จำนวนพี่น้องบิดามารดาเดียวกัน ${v(r.siblingTotal, '35px')} คน (ไม่นับตัวนักเรียน) พี่ชาย ${v(r.siblingBrothers, '30px')} คน พี่สาว ${v(r.siblingSisters, '30px')} คน
      น้องชาย ${v(r.siblingYoungerBrothers, '30px')} คน น้องสาว ${v(r.siblingYoungerSisters, '30px')} คน
      และเฉพาะที่อยู่โรงเรียนนี้ ${v(r.siblingInSchool, '35px')} คน
    </div>
    <div>
      ขณะที่เรียนอยู่โรงเรียนภัทรญาณวิทยานักเรียนพักอาศัยอยู่กับ
      ${chk(r.liveWith === 'บิดา-มารดา')} บิดา-มารดา ${chk(r.liveWith === 'บิดา')} บิดา ${chk(r.liveWith === 'มารดา')} มารดา ${chk(r.liveWith === 'ญาติ')} ญาติ ${chk(r.liveWith === 'อื่นๆ')} อื่นๆ ระบุ ${v(r.liveWithOther, '90px')}
    </div>
    <div>
      ที่อยู่ปัจจุบันที่ติดต่อได้สะดวก ${v(`บ้านเลขที่ ${r.curHouseNo} หมู่ ${r.curMoo} ต.${r.curSubDistrict} อ.${r.curDistrict} จ.${r.curProvince} ${r.curZipcode}`, '430px', 'left')}
    </div>
    <div>
      เบอร์โทรศัพท์ผู้ปกครองที่สามารถติดต่อได้สะดวก ${v(r.guardianPhone, '150px')} เกี่ยวข้องกับนักเรียนเป็น ${v(r.guardianRel, '130px')}
    </div>
  </div>

  <!-- หน้าที่ 3: ใบมอบตัวนักเรียน (หน้า 2) -->
  <div class="a4-sheet">
    <div>
      ชื่อ - นามสกุลบิดา ${v(`${r.fatherPrefix}${r.fatherFirstName} ${r.fatherLastName}`, '235px', 'left')} ประกอบอาชีพ ${v(r.fatherJob, '155px')}
    </div>
    <div>
      สถานที่ทำงาน ${v(r.fatherWorkplace, '215px', 'left')} รายได้เดือนละ ${v(r.fatherIncome, '80px')} บาท เบอร์โทร ${v(r.fatherPhone, '105px')} หมู่เลือด ${v(r.fatherBlood, '35px')}
    </div>
    <div>เลขประจำตัวประชาชน (13 หลัก) ${v(r.fatherIdCard, '180px')}</div>

    <div style="margin-top:4px;">
      ชื่อ - นามสกุลมารดา ${v(`${r.motherPrefix}${r.motherFirstName} ${r.motherLastName}`, '230px', 'left')} ประกอบอาชีพ ${v(r.motherJob, '155px')}
    </div>
    <div>
      สถานที่ทำงาน ${v(r.motherWorkplace, '215px', 'left')} รายได้เดือนละ ${v(r.motherIncome, '80px')} บาท เบอร์โทร ${v(r.motherPhone, '105px')} หมู่เลือด ${v(r.motherBlood, '35px')}
    </div>
    <div>
      เลขประจำตัวประชาชน (13 หลัก) ${v(r.motherIdCard, '180px')} &nbsp;&nbsp; รายได้รวมของบิดา - มารดา ${v(r.parentsTotalIncome, '95px')} บาท/เดือน
    </div>

    <div style="margin-top:4px;"><strong>กรณีผู้ปกครองมิใช่บิดา - มารดา</strong></div>
    <div>
      ชื่อ - นามสกุลผู้ปกครอง ${v(`${r.guardianPrefix}${r.guardianFirstName} ${r.guardianLastName}`, '210px', 'left')} ประกอบอาชีพ ${v(r.guardianJob, '155px')}
    </div>
    <div>
      เกี่ยวข้องกับนักเรียนเป็น ${v(r.guardianRel, '120px')} รายได้เดือนละ ${v(r.guardianIncome, '80px')} บาท เบอร์โทร ${v(r.guardianPhone, '115px')}
    </div>
    <div>เลขประจำตัวประชาชน (13 หลัก) ${v(r.guardianIdCard, '180px')}</div>

    <div style="margin-top:6px;">
      <div><strong>สถานภาพ บิดา - มารดา (ตอบได้มากกว่า 1 ข้อ)</strong></div>
      <div>
        ${chk(st.includes('มีทะเบียนสมรส'))} อยู่ด้วยกัน (มีทะเบียนสมรส) &nbsp;&nbsp;
        ${chk(st.includes('ไม่มีทะเบียนสมรส'))} อยู่ด้วยกัน (ไม่มีทะเบียนสมรส) &nbsp;&nbsp;
        ${chk(st.includes('หย่าร้าง'))} หย่าร้าง &nbsp;&nbsp;
        ${chk(st.includes('แยกกันอยู่'))} แยกกันอยู่
      </div>
      <div>
        ${chk(st.includes('บิดาถึงแก่กรรม'))} บิดาถึงแก่กรรม &nbsp;&nbsp;
        ${chk(st.includes('มารดาถึงแก่กรรม'))} มารดาถึงแก่กรรม &nbsp;&nbsp;
        ${chk(st.includes('บิดาสมรสใหม่'))} บิดาสมรสใหม่ &nbsp;&nbsp;
        ${chk(st.includes('มารดาสมรสใหม่'))} มารดาสมรสใหม่ &nbsp;&nbsp;
        ${chk(st.includes('ไม่สามารถติดต่อได้'))} ไม่สามารถติดต่อได้
      </div>
    </div>

    <div style="margin-top:10px; text-indent:40px; text-align:justify;">
      ข้าพเจ้าขอมอบนักเรียนเข้าศึกษาต่อระดับชั้นมัธยมศึกษาปีที่ ${v(isM4 ? '4' : '1', '40px')} ณ โรงเรียนภัทรญาณวิทยา ตั้งแต่วันนี้เป็นต้นไป ถ้านักเรียนในความปกครองของข้าพเจ้า ประพฤติผิดระเบียบของโรงเรียน ข้าพเจ้าขอมอบให้ทางโรงเรียนว่ากล่าวตักเตือนและลงโทษตามระเบียบของโรงเรียน ในกรณีที่นักเรียนในความปกครองของข้าพเจ้าได้กระทำให้ทรัพย์สินของโรงเรียนเสียหายในขณะที่อยู่โรงเรียน ข้าพเจ้าจะเป็นผู้รับผิดชอบ ชดใช้ค่าเสียหายให้ทั้งหมด
    </div>
    <div style="margin-top:6px; text-indent:40px; text-align:justify;">
      ข้าพเจ้าขอให้คำรับรองว่า ข้าพเจ้าจะเป็นผู้ปกครองคอยตักเตือนนักเรียนในความปกครองของข้าพเจ้าให้หมั่นศึกษาเล่าเรียนและประพฤติตนตามคำสั่งสอนของครู ข้อบังคับระเบียบวินัยของโรงเรียนทุกประการ ทั้งจะเป็นผู้อุปถัมภ์ค่าเล่าเรียน วัสดุอุปกรณ์การเรียนที่จำเป็นต้องใช้ในการเรียน และดูแลเรื่องการแต่งกาย ทรงผมของนักเรียนให้ถูกต้องตามระเบียบและข้อบังคับของโรงเรียนนี้
    </div>

    <div style="display:flex; justify-content:space-around; text-align:center; margin-top:34px;">
      <div>
        <div>ลงชื่อ......................................................ผู้ปกครองนักเรียน</div>
        <div>(${r.guardianPrefix}${r.guardianFirstName} ${r.guardianLastName})</div>
      </div>
      <div>
        <div>ลงชื่อ......................................................นักเรียนใหม่</div>
        <div>(${r.prefix}${r.firstName} ${r.lastName})</div>
      </div>
    </div>

    <div style="text-align:center; margin-top:36px;">
      <div>ลงชื่อ......................................................ผู้อำนวยการโรงเรียนภัทรญาณวิทยา</div>
      <div>(นางสาวภควรรณ ภัทรพงศ์กร)</div>
    </div>
  </div>
  `;
}
