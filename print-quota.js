/**
- เทมเพลตสั่งพิมพ์ใบสมัครปีการศึกษา 2570
- นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม)
- โรงเรียนภัทรญาณวิทยา (ตรงตามต้นฉบับ 2 หน้า A4)
- อัปเดต: รองรับรูปถ่ายผู้สมัคร (pPhotoBox), รหัส G ในกล่อง 13 ช่อง, ป้องกัน HTML เพี้ยน,
-         แก้ CSS flex-shrink, วันที่กรอกใบสมัครอิง createdAt (วัน-เดือนไทยเต็ม-ปี พ.ศ.)
 */

function qEsc(val) {
  if (typeof pEsc === 'function') return pEsc(val);
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function qDot(val, minWidthPx = 70, alignLeft = false) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? qEsc(raw) : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function qFlexDot(val, alignLeft = false) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? qEsc(raw) : '&nbsp;';
  return `<span style="flex:1; border-bottom:1px dotted #000; padding:0 4px; text-align:${alignLeft ? 'left' : 'center'}; line-height:1.25; font-weight:500; min-width:24px;">${text}</span>`;
}

function qChk(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function qIdBoxes(idStr) {
  const upper = String(idStr || '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '');
  let chars = '';
  if (/^G\d{12}$/.test(upper)) {
    chars = upper;
  } else if (/^\d{10,12}$/.test(upper)) {
    chars = upper.padStart(13, '0');
  } else {
    chars = upper.replace(/[^0-9A-Z]/g, '');
  }
  const boxes = chars.padEnd(13, ' ').slice(0, 13).split('');
  return `<span style="display:inline-flex; align-items:center; vertical-align:middle; flex-shrink:0;">${
    boxes.map(d => `<span style="display:inline-flex; align-items:center; justify-content:center; width:17px; height:19px; border:1px solid #000; margin-right:-1px; font-size:11.5px; font-weight:600;">${d === ' ' ? '&nbsp;' : qEsc(d)}</span>`).join('')
  }</span>`;
}

function qPhone(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function qSplitThaiBirthDate(isoDate) {
  if (!isoDate) return { day: '', month: '', year: '' };
  const datePart = String(isoDate).trim().split(/[T\s]/)[0];
  const parts = datePart.split('-');
  if (parts.length !== 3) return { day: '', month: '', year: '' };
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  if (isNaN(y) || isNaN(m) || isNaN(d) || m < 1 || m > 12) return { day: '', month: '', year: '' };
  const thaiYear = y < 2400 ? y + 543 : y;
  return {
    day: String(d),
    month: months[m - 1] || '',
    year: String(thaiYear)
  };
}

function renderM4QuotaApplicationHTML(r) {
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();

  // ตัดคำว่า ม.3/ ออกหากผู้สมัครพิมพ์ติดมา เพื่อไม่ให้ซ้ำกับข้อความ "นักเรียนชั้น ม.3/" ในแบบฟอร์ม
  const roomOnly = String(r.oldClassRoom || '').replace(/^(ม\.?\s*3\/|3\/)/i, '').trim();

  const applyDate = (typeof pThaiDateParts === 'function')
    ? pThaiDateParts(r.createdAt)
    : qSplitThaiBirthDate(r.createdAt);
  const bd = qSplitThaiBirthDate(r.birthDate);
  const isCreditBank = r.creditBank === 'ใช่' || r.creditBank === true || r.creditBank === 'เข้าร่วม';
  const creditBankText = isCreditBank ? 'เข้าร่วม' : 'ไม่เข้าร่วม';

  // ใช้ที่อยู่ปัจจุบันเป็นหลัก หากว่างให้ดึงที่อยู่ตามทะเบียนบ้านมาแสดง
  const houseNo = r.curHouseNo || r.regHouseNo || '';
  const moo = r.curMoo || r.regMoo || '';
  const road = r.curRoad || r.regRoad || '-';
  const subDistrict = r.curSubDistrict || r.regSubDistrict || '';
  const district = r.curDistrict || r.regDistrict || '';
  const province = r.curProvince || r.regProvince || '';

  const docItems = [
    '1. สำเนาใบ ปพ.1 : บ จำนวน 1 ฉบับ',
    '2. สำเนาทะเบียนบ้านของนักเรียน 1 ฉบับ',
    '3. สำเนาทะเบียนบ้านของบิดาผู้ให้กำเนิด 1 ฉบับ',
    '4. สำเนาทะเบียนบ้านของมารดาผู้ให้กำเนิด 1 ฉบับ',
    '5. สำเนาบัตรประจำตัวประชาชนของนักเรียน 1 ฉบับ',
    '6. สำเนาบัตรประจำตัวประชาชนของบิดาผู้ให้กำเนิด 1 ฉบับ',
    '7. สำเนาบัตรประจำตัวประชาชนของมารดาผู้ให้กำเนิด 1 ฉบับ',
    '8. สำเนาใบสูติบัตร จำนวน 1 ฉบับ'
  ];

  const photoHtml = (typeof pPhotoBox === 'function')
    ? pPhotoBox(r, 24, 30, 'ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1 นิ้ว')
    : `<div style="border:1px solid #000; width:24mm; height:30mm; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11px; line-height:1.25; flex-shrink:0;">
         ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1 นิ้ว
       </div>`;

  // ================= แผ่นที่ 1 (ตรงตามต้นฉบับ) =================
  const page1 = `
    <div class="a4-sheet" style="padding:8mm 11mm; font-size:12.2px; line-height:1.48; color:#000;">
      <!-- ส่วนหัวกระดาษ 3 ส่วน (ไม่มีกรอบซ้าย, ตราโรงเรียนตรงกลาง, กรอบรูปถ่ายขวา) -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
        <div style="width:195px; padding-top:8px; font-size:11.8px; line-height:1.55;">
          <div>(สำหรับเจ้าหน้าที่กรอก)</div>
          <div>วันที่สมัคร .............................................</div>
          <div>ลำดับสมัคร ${qDot(r.appNo || '', 120)}</div>
        </div>

        <div style="text-align:center; padding-top:2px;">
          <img
            src="logo.png"
            onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
            style="width:68px; height:68px; object-fit:contain; display:block; margin:0 auto; flex-shrink:0;"
          />
        </div>

        ${photoHtml}
      </div>

      <!-- กรอบสี่เหลี่ยมชื่อแบบฟอร์มเต็มความกว้าง -->
      <div style="border:1.2px solid #000; padding:6px 10px; text-align:center; margin-bottom:6px;">
        <div style="font-size:15.5px; font-weight:700; line-height:1.35;">ใบสมัครปีการศึกษา 2570</div>
        <div style="font-size:14.2px; font-weight:700; line-height:1.35;">นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม)</div>
      </div>

      <!-- วันที่เขียนใบสมัคร (อิง createdAt วันแรกที่สมัคร) -->
      <div style="text-align:right; margin-bottom:3px; padding-right:6px;">
        วันที่ ${qDot(applyDate.day, 42)}เดือน ${qDot(applyDate.month, 95)} พ.ศ. ${qDot(applyDate.year, 45)}
      </div>

      <!-- ข้อ 1 ข้อมูลส่วนตัว -->
      <div style="display:flex; flex-direction:column; gap:3px;">
        <div style="display:flex; align-items:baseline; gap:4px; padding-left:22px;">
          <span style="white-space:nowrap;">1. ข้าพเจ้า</span>
          ${qFlexDot(fullName, true)}
          <span style="white-space:nowrap;">เลขประจำตัวนักเรียน</span>
          ${qDot(r.oldStudentId || '', 95)}
        </div>

        <div style="display:flex; align-items:baseline; gap:4px;">
          <span style="white-space:nowrap;">นักเรียนชั้น ม.3/</span>
          ${qDot(roomOnly, 42)}
          <span style="white-space:nowrap;">เลขที่</span>
          ${qDot(r.oldRoomNo || '', 38)}
          <span style="white-space:nowrap;">โรงเรียนภัทรญาณวิทยา &nbsp;&nbsp;เกิดวันที่</span>
          ${qDot(bd.day, 38)}
          <span style="white-space:nowrap;">เดือน</span>
          ${qFlexDot(bd.month)}
          <span style="white-space:nowrap;">พ.ศ.</span>
          ${qDot(bd.year, 52)}
        </div>

        <div style="display:flex; align-items:center; gap:6px;">
          <span style="white-space:nowrap;">อายุ</span>
          ${qDot(r.age, 48)}
          <span style="white-space:nowrap;">ปี &nbsp;&nbsp;เลขประจำตัวประชาชน / รหัส G</span>
          ${qIdBoxes(r.idNumber)}
        </div>

        <div style="display:flex; align-items:center; gap:4px;">
          <span style="white-space:nowrap;">ชื่อ-สกุลบิดา</span>
          ${qFlexDot(fatherFullName, true)}
          <span style="white-space:nowrap;">เลขประจำตัวประชาชน</span>
          ${qIdBoxes(r.fatherIdCard)}
        </div>

        <div style="display:flex; align-items:center; gap:4px;">
          <span style="white-space:nowrap;">ชื่อ-สกุลมารดา</span>
          ${qFlexDot(motherFullName, true)}
          <span style="white-space:nowrap;">เลขประจำตัวประชาชน</span>
          ${qIdBoxes(r.motherIdCard)}
        </div>

        <div style="display:flex; align-items:baseline; gap:4px;">
          <span style="white-space:nowrap;">ที่อยู่ปัจจุบัน &nbsp;บ้านเลขที่</span>
          ${qDot(houseNo, 58)}
          <span style="white-space:nowrap;">หมู่ที่</span>
          ${qDot(moo, 36)}
          <span style="white-space:nowrap;">ถนน</span>
          ${qFlexDot(road)}
          <span style="white-space:nowrap;">ตำบล</span>
          ${qFlexDot(subDistrict)}
          <span style="white-space:nowrap;">อำเภอ</span>
          ${qFlexDot(district)}
        </div>

        <div style="display:flex; align-items:baseline; gap:4px;">
          <span style="white-space:nowrap;">จังหวัด</span>
          ${qFlexDot(province)}
          <span style="white-space:nowrap;">โทรศัพท์ผู้ปกครอง</span>
          ${qFlexDot(qPhone(r.guardianPhone))}
          <span style="white-space:nowrap;">โทรศัพท์นักเรียน</span>
          ${qFlexDot(qPhone(r.phone))}
        </div>
      </div>

      <!-- ข้อ 2 ผลการเรียนและกล่องตรวจสอบเกรด -->
      <div style="margin-top:4px;">
        <div style="display:flex; align-items:baseline; gap:4px; padding-left:22px;">
          <span style="white-space:nowrap;">2. ข้าพเจ้ามีผลการเรียนสะสมในระดับชั้นมัธยมศึกษาปีที่ 1 – 3 เฉลี่ยสะสม (GPA) 5 ภาคเรียน เท่ากับ</span>
          ${qFlexDot(r.gpa5)}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-top:3px;">
          <div style="flex:1; line-height:1.6;">
            <div>
              วิทย์ ${qDot(r.gpaSci, 52)} &nbsp;คณิต ${qDot(r.gpaMath, 52)} &nbsp;ภาษาต่างประเทศ ${qDot(r.gpaEng, 65)}
            </div>
            <div>โดยเลือกแผนการเรียน ดังนี้</div>
          </div>

          <div style="border:1px solid #000; padding:4px 8px; font-size:11px; line-height:1.45; white-space:nowrap; flex-shrink:0;">
            <div>สำหรับกรรมการผู้ตรวจสอบความถูกต้องของเกรด</div>
            <div style="margin-top:4px;">ลงชื่อตัวบรรจง ......................................................</div>
          </div>
        </div>
      </div>

      <!-- แผนการเรียน 5 อันดับ (อันดับ 1 บน / อันดับ 2-4 กลาง / อันดับ 3-5 ล่าง) -->
      <div style="padding-left:18px; margin-top:3px; display:flex; flex-direction:column; gap:3px;">
        <div style="display:flex; align-items:baseline; gap:4px;">
          ${qChk(Boolean(r.plan1))}
          <span style="white-space:nowrap;">อันดับที่ 1 แผนการเรียน</span>
          ${qFlexDot(r.plan1 || '', true)}
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div style="display:flex; align-items:baseline; gap:4px; overflow:hidden;">
            ${qChk(Boolean(r.plan2))}
            <span style="white-space:nowrap;">อันดับที่ 2 แผนการเรียน</span>
            ${qFlexDot(r.plan2 || '', true)}
          </div>
          <div style="display:flex; align-items:baseline; gap:4px; overflow:hidden;">
            ${qChk(Boolean(r.plan4))}
            <span style="white-space:nowrap;">อันดับที่ 4 แผนการเรียน</span>
            ${qFlexDot(r.plan4 || '', true)}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div style="display:flex; align-items:baseline; gap:4px; overflow:hidden;">
            ${qChk(Boolean(r.plan3))}
            <span style="white-space:nowrap;">อันดับที่ 3 แผนการเรียน</span>
            ${qFlexDot(r.plan3 || '', true)}
          </div>
          <div style="display:flex; align-items:baseline; gap:4px; overflow:hidden;">
            ${qChk(Boolean(r.plan5))}
            <span style="white-space:nowrap;">อันดับที่ 5 แผนการเรียน</span>
            ${qFlexDot(r.plan5 || '', true)}
          </div>
        </div>
      </div>

      <!-- ข้อ 3 ธนาคารหน่วยกิต (เข้าร่วม / ไม่เข้าร่วม) -->
      <div style="display:flex; align-items:baseline; gap:6px; padding-left:22px; margin-top:4px;">
        <span style="white-space:nowrap;">3. ขอสมัครเข้าร่วมโครงการธนาคารหน่วยกิต(เครดิตแบงก์)</span>
        ${qDot(creditBankText, 180)}
      </div>

      <!-- ส่วนลงชื่อนักเรียนผู้สมัคร -->
      <div style="display:flex; justify-content:flex-end; margin-top:12px; margin-bottom:6px; padding-right:26px;">
        <div style="text-align:center; line-height:1.45;">
          <div>ลงชื่อ............................................................นักเรียนผู้สมัคร</div>
          <div>(${fullName ? qEsc(fullName) : '............................................................'})</div>
        </div>
      </div>

      <!-- ส่วนเอกสารประกอบการสมัคร และ กล่องสำหรับกรรมการ -->
      <div>
        <div style="display:flex; justify-content:space-between; align-items:flex-end;">
          <div style="padding-bottom:2px;">ข้าพเจ้าส่งเอกสารประกอบการสมัคร พร้อมรับรองสำเนาถูกต้องทุกฉบับ ดังนี้</div>
          <div style="border:1px solid #000; border-bottom:none; padding:1px 14px; font-size:11px; font-weight:600;">
            สำหรับกรรมการ
          </div>
        </div>

        <div style="display:grid; grid-template-columns:0.95fr 1.05fr; gap:10px; align-items:stretch;">
          <!-- ฝั่งซ้าย: รายการเอกสาร 1-8 + กล่องหมายเหตุ -->
          <div style="display:flex; flex-direction:column; justify-content:space-between; padding-top:4px;">
            <div style="padding-left:18px; line-height:1.58; font-size:11.6px;">
              ${docItems.map(item => `<div>${item}</div>`).join('')}
            </div>

            <div style="border:1px solid #000; padding:5px 7px; font-size:10.5px; line-height:1.38; margin-top:8px;">
              <strong>หมายเหตุ :</strong> ผู้สมัครและผู้ปกครองต้องตรวจสอบและรับรองความถูกต้องของเอกสารหลักฐานทุกฉบับ หากโรงเรียนตรวจพบ เอกสารหลักฐานที่ได้รับไม่ตรงหรือเป็นเท็จ &nbsp;ให้ถือว่าการสมัครเป็นโมฆะ และถือว่ามีความผิดทางกฎหมาย
            </div>
          </div>

          <!-- ฝั่งขวา: กล่องสี่เหลี่ยมใหญ่สำหรับกรรมการตรวจเอกสาร -->
          <div style="border:1px solid #000; padding:6px 9px; display:flex; flex-direction:column; justify-content:space-between;">
            <div style="line-height:1.58; font-size:11.5px;">
              ${docItems.map(() => `
                <div style="display:flex; align-items:baseline; gap:4px;">
                  <span style="white-space:nowrap;">${qChk(false)} มี &nbsp;${qChk(false)} ไม่มี เพราะ</span>
                  <span style="flex:1; border-bottom:1px dotted #000;">&nbsp;</span>
                </div>
              `).join('')}
            </div>

            <div style="margin-top:16px; padding-left:14px; font-size:11.6px; line-height:1.55;">
              <div>ลงชื่อตัวบรรจง........................................................</div>
              <div style="padding-left:62px;">..................../..................../....................</div>
              <div style="padding-left:82px;">กรรมการตรวจเอกสาร</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // ================= แผ่นที่ 2 (คงรูปแบบเดิมของครูไว้ทั้งหมด) =================
  const page2 = `
    <div class="a4-sheet" style="padding:14mm 15mm; font-size:14.2px; line-height:1.68; color:#000; display:flex; flex-direction:column; gap:18px;">
      <!-- กล่องที่ 1: คณะกรรมการพิจารณาด้านความประพฤติ -->
      <div style="border:1.2px solid #000; padding:16px 20px;">
        <div style="font-weight:700; font-size:15px; margin-bottom:8px;">
          คำรับรองของคณะกรรมการพิจารณาด้านความประพฤติ
        </div>
        <div style="text-indent:42px; text-align:justify;">
          ผู้สมัครมีความประพฤติดี มีความขยันหมั่นเพียรในการศึกษา ไม่ติดทัณฑ์บนกับทางโรงเรียน เป็นไปตามเกณฑ์ประกาศโรงเรียนภัทรญาณวิทยา เรื่องการรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม) ปีการศึกษา 2570
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:28px; padding-right:12px;">
          <div style="text-align:center;">
            <div>ลงชื่อ ............................................................ ประธานกรรมการ</div>
            <div style="margin-top:2px;">(นางสุกัณญาณี วิชิตโชติ)</div>
          </div>
        </div>
      </div>

      <!-- กล่องที่ 2: คณะกรรมการพิจารณาด้านผลการเรียน -->
      <div style="border:1.2px solid #000; padding:16px 20px;">
        <div style="font-weight:700; font-size:15px; margin-bottom:8px;">
          คำรับรองของคณะกรรมการพิจารณาด้านผลการเรียน
        </div>
        <div style="text-indent:42px; text-align:justify;">
          ผู้สมัครมีผลการเรียนเฉลี่ยเป็นไปตามเกณฑ์ประกาศโรงเรียนภัทรญาณวิทยา เรื่องการรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม) ปีการศึกษา 2570
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:28px; padding-right:12px;">
          <div style="text-align:center;">
            <div>ลงชื่อ ............................................................ ประธานกรรมการ</div>
            <div style="margin-top:2px;">(นางสาวทวิณา ไชยยงยศ)</div>
          </div>
        </div>
      </div>

      <!-- กล่องที่ 3: สรุปผลการพิจารณา -->
      <div style="border:1.2px solid #000; padding:16px 20px;">
        <div style="font-weight:700; font-size:15px; margin-bottom:10px;">
          สรุปผลการพิจารณา
        </div>
        <div style="padding-left:42px; line-height:1.9;">
          <div><span class="chk-box">&nbsp;</span> ผ่านคุณสมบัติ</div>
          <div><span class="chk-box">&nbsp;</span> ไม่ผ่านคุณสมบัติ เพราะ ..................................................................................................................</div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:28px; padding-right:12px;">
          <div style="text-align:center;">
            <div>ลงชื่อ ............................................................ ประธานกรรมการ</div>
            <div style="margin-top:2px;">(นายเทิดศักดิ์ ทองย้อย)</div>
          </div>
        </div>
      </div>
    </div>
  `;

  return page1 + page2;
}
