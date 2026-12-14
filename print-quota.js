/**
 * เทมเพลตสั่งพิมพ์ใบสมัครเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (รอบโควตา นักเรียน ม.3 เดิม)
 * โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570 (รูปแบบ 2 หน้ากระดาษ A4)
 */

function qDot(val, minWidthPx = 90, alignLeft = false) {
  const text = (val !== undefined && val !== null && String(val).trim() !== '')
    ? String(val).trim()
    : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function qChk(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function qPhone(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function qFormatId(id) {
  const clean = String(id || '').replace(/[^0-9A-Za-z]/g, '');
  if (clean.length === 13 && /^\d+$/.test(clean)) {
    return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 12)}-${clean[12]}`;
  }
  return clean;
}

function qThaiDate(isoDate) {
  if (!isoDate) return '';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  const thaiYear = y < 2400 ? y + 543 : y;
  return `${d} ${months[m - 1] || ''} ${thaiYear}`;
}

function renderM4QuotaApplicationHTML(r) {
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();

  const statusStr = String(r.parentsStatus || '');
  const hasStatus = (label) => statusStr.includes(label);
  const isCreditBank = r.creditBank === 'ใช่' || r.creditBank === true;

  const plans = [r.plan1, r.plan2, r.plan3, r.plan4, r.plan5];

  const page1 = `
    <div class="a4-sheet" style="font-size:13.2px; line-height:1.48; position:relative;">
      <!-- แถบเลขที่ใบสมัครมุมขวาบน -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
        <div style="font-size:12px; color:#334155;">
          <div><strong>รอบการรับสมัคร:</strong> ม.4 โควตานักเรียนชั้น ม.3 เดิม</div>
          <div><strong>ลำดับกรอกออนไลน์ที่:</strong> ${qDot(r.appNo, 55)}</div>
        </div>
        <table class="a4-table" style="width:auto; font-size:12px;">
          <tr>
            <td style="padding:3px 8px; background:#f8fafc;"><strong>เลขประจำตัวผู้สมัคร (จนท.กรอก)</strong></td>
            <td style="padding:3px 10px; min-width:95px; text-align:center; font-weight:bold;">${r.officialNo || '&nbsp;'}</td>
          </tr>
          <tr>
            <td style="padding:3px 8px; background:#f8fafc;"><strong>ห้องสอบ / เลขที่นั่งสอบ</strong></td>
            <td style="padding:3px 10px; text-align:center;">${r.examRoom ? `${r.examRoom} / ${r.examSeatNo || '-'}` : '&nbsp;'}</td>
          </tr>
        </table>
      </div>

      <!-- หัวกระดาษตราโรงเรียน + กรอบรูปถ่าย -->
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:10px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:66px; height:66px; object-fit:contain;"
        />
        <div style="text-align:center; flex:1;">
          <div style="font-size:16.5px; font-weight:700;">ใบสมัครเข้าศึกษาต่อระดับชั้นมัธยมศึกษาปีที่ 4 (รอบโควตา นักเรียน ม.3 เดิม)</div>
          <div style="font-size:14.5px; font-weight:700;">โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
          <div style="font-size:13px; font-weight:600;">สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานครปฐม ประจำปีการศึกษา 2570</div>
        </div>
        <div style="width:27mm; height:34mm; border:1px solid #000; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11px; line-height:1.25; shrink:0;">
          ติดรูปถ่าย<br/>ขนาด 1.5 นิ้ว<br/>(ถ่ายไม่เกิน 6 เดือน)
        </div>
      </div>

      <!-- ส่วนที่ 1: ข้อมูลส่วนตัวของผู้สมัคร -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ส่วนที่ 1 ข้อมูลส่วนตัวของผู้สมัคร
      </div>
      <div style="padding:0 4px; margin-bottom:8px;">
        <div>
          1. ชื่อ - นามสกุล ผู้สมัคร ${qDot(fullName, 255, true)}
          ชื่อเล่น ${qDot(r.nickName, 75)}
          เพศ ${qDot(r.gender, 55)}
        </div>
        <div style="margin-top:4px;">
          2. เลขประจำตัวประชาชน / Passport ${qDot(qFormatId(r.idNumber), 175)}
          เกิดวันที่ ${qDot(qThaiDate(r.birthDate), 145)}
          อายุ ${qDot(r.age, 35)} ปี
        </div>
        <div style="margin-top:4px;">
          3. เชื้อชาติ ${qDot(r.race, 75)}
          สัญชาติ ${qDot(r.nationality, 75)}
          ศาสนา ${qDot(r.religion, 75)}
          หมู่เลือด ${qDot(r.bloodGroup, 45)}
          น้ำหนัก ${qDot(r.weight, 40)} กก.
          ส่วนสูง ${qDot(r.height, 40)} ซม.
        </div>
        <div style="margin-top:4px;">
          4. โทรศัพท์มือถือผู้สมัคร ${qDot(qPhone(r.phone), 130)}
          โทรศัพท์บ้าน ${qDot(qPhone(r.homePhone) || '-', 120)}
          ความสามารถพิเศษ ${qDot(r.specialSkill || '-', 145, true)}
        </div>
      </div>

      <!-- ส่วนที่ 2: ข้อมูลการศึกษาเดิมและผลการเรียน 5 ภาคเรียน -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ส่วนที่ 2 ข้อมูลการศึกษาเดิม (ชั้นมัธยมศึกษาปีที่ 3) และผลการเรียนเฉลี่ยสะสม 5 ภาคเรียน
      </div>
      <div style="padding:0 4px; margin-bottom:8px;">
        <div>
          กำลังศึกษาอยู่ชั้นมัธยมศึกษาปีที่ 3 (ปีการศึกษา 2569) โรงเรียนภัทรญาณวิทยา
          เลขประจำตัวนักเรียนเดิม ${qDot(r.oldStudentId, 85)}
          ชั้น/ห้อง ${qDot(r.oldClassRoom, 65)}
          เลขที่ ${qDot(r.oldRoomNo, 40)}
        </div>
        <table class="a4-table" style="margin-top:6px; font-size:12.5px; text-align:center;">
          <tr style="background:#f8fafc;">
            <th style="padding:4px;">เกรดเฉลี่ยสะสมรวม 5 ภาคเรียน (GPAX)</th>
            <th style="padding:4px;">เฉลี่ยกลุ่มสาระฯ วิทยาศาสตร์และเทคโนโลยี</th>
            <th style="padding:4px;">เฉลี่ยกลุ่มสาระฯ คณิตศาสตร์</th>
            <th style="padding:4px;">เฉลี่ยกลุ่มสาระฯ ภาษาต่างประเทศ</th>
          </tr>
          <tr>
            <td style="padding:5px; font-weight:700; font-size:14px;">${r.gpa5 || '-'}</td>
            <td style="padding:5px; font-weight:700; font-size:14px;">${r.gpaSci || '-'}</td>
            <td style="padding:5px; font-weight:700; font-size:14px;">${r.gpaMath || '-'}</td>
            <td style="padding:5px; font-weight:700; font-size:14px;">${r.gpaEng || '-'}</td>
          </tr>
        </table>
      </div>

      <!-- ส่วนที่ 3: แผนการเรียนที่ประสงค์จะสมัคร -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ส่วนที่ 3 แผนการเรียนที่ประสงค์สมัครเข้าศึกษาต่อ (เรียงตามลำดับความต้องการ)
      </div>
      <div style="padding:0 4px; margin-bottom:8px;">
        <table class="a4-table" style="font-size:12.8px;">
          <tr style="background:#f8fafc;">
            <th style="padding:4px; width:95px;">อันดับที่เลือก</th>
            <th style="padding:4px; text-align:left; padding-left:10px;">ชื่อแผนการเรียนที่ประสงค์สมัคร</th>
          </tr>
          ${plans.map((p, i) => `
            <tr>
              <td style="padding:4px; text-align:center; font-weight:600;">อันดับที่ ${i + 1}</td>
              <td style="padding:4px 10px; font-weight:${p ? '600' : '400'};">${p || '- (ไม่ได้เลือกอันดับนี้) -'}</td>
            </tr>
          `).join('')}
        </table>
        <div style="margin-top:6px;">
          <strong>ความประสงค์เข้าร่วมโครงการธนาคารหน่วยกิต (Credit Bank):</strong>
          &nbsp;&nbsp;${qChk(isCreditBank)} ประสงค์เข้าร่วมโครงการ
          &nbsp;&nbsp;&nbsp;&nbsp;${qChk(!isCreditBank)} ไม่ประสงค์เข้าร่วมโครงการ
        </div>
      </div>

      <!-- ส่วนที่ 4: ที่อยู่ตามทะเบียนบ้าน และที่อยู่ปัจจุบัน -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ส่วนที่ 4 ที่อยู่ตามทะเบียนบ้าน และที่อยู่ปัจจุบันที่ติดต่อได้สะดวก
      </div>
      <div style="padding:0 4px;">
        <div>
          <strong>ที่อยู่ตามทะเบียนบ้าน:</strong>
          บ้านเลขที่ ${qDot(r.regHouseNo, 65)}
          หมู่ที่ ${qDot(r.regMoo, 40)}
          หมู่บ้าน/อาคาร ${qDot(r.villageName || r.houseName || '-', 120)}
          ซอย ${qDot(r.regSoi || '-', 75)}
          ถนน ${qDot(r.regRoad || '-', 85)}
        </div>
        <div style="margin-top:4px;">
          ตำบล/แขวง ${qDot(r.regSubDistrict, 125)}
          อำเภอ/เขต ${qDot(r.regDistrict, 125)}
          จังหวัด ${qDot(r.regProvince, 125)}
          รหัสไปรษณีย์ ${qDot(r.regZipcode, 65)}
        </div>

        <div style="margin-top:7px;">
          <strong>ที่อยู่ปัจจุบันที่ติดต่อได้:</strong>
          บ้านเลขที่ ${qDot(r.curHouseNo, 65)}
          หมู่ที่ ${qDot(r.curMoo, 40)}
          ซอย ${qDot(r.curSoi || '-', 95)}
          ถนน ${qDot(r.curRoad || '-', 110)}
        </div>
        <div style="margin-top:4px;">
          ตำบล/แขวง ${qDot(r.curSubDistrict, 125)}
          อำเภอ/เขต ${qDot(r.curDistrict, 125)}
          จังหวัด ${qDot(r.curProvince, 125)}
          รหัสไปรษณีย์ ${qDot(r.curZipcode, 65)}
        </div>
      </div>

      <div style="position:absolute; bottom:10mm; right:14mm; font-size:11px; color:#475569;">
        แผ่นที่ 1 / 2 (ใบสมัคร ม.4 รอบโควตา โรงเรียนภัทรญาณวิทยา)
      </div>
    </div>
  `;

  const page2 = `
    <div class="a4-sheet" style="font-size:13.2px; line-height:1.5; position:relative;">
      <!-- แถบหัวแผ่นที่ 2 ป้องกันเอกสารสลับชุด -->
      <div style="display:flex; justify-content:space-between; border-bottom:1.5px solid #000; padding-bottom:5px; margin-bottom:10px; font-size:12.5px;">
        <div><strong>ใบสมัครเข้าศึกษาต่อชั้น ม.4 (รอบโควตา) ปีการศึกษา 2570</strong> — โรงเรียนภัทรญาณวิทยา</div>
        <div><strong>ผู้สมัคร:</strong> ${fullName} (ลำดับที่ ${r.appNo || '-'})</div>
      </div>

      <!-- ส่วนที่ 5: ข้อมูลบิดา มารดา และผู้ปกครอง -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:8px;">
        ส่วนที่ 5 ข้อมูลบิดา มารดา และผู้ปกครอง
      </div>
      <div style="padding:0 4px; margin-bottom:10px;">
        <div>
          <strong>1. ข้อมูลบิดา:</strong> ชื่อ - นามสกุล ${qDot(fatherFullName, 220, true)}
          เลขบัตรประชาชน ${qDot(qFormatId(r.fatherIdCard) || '-', 155)}
        </div>
        <div style="margin-top:4px;">
          อาชีพ ${qDot(r.fatherJob || '-', 140)}
          สถานที่ทำงาน ${qDot(r.fatherWorkplace || '-', 145)}
          รายได้/เดือน ${qDot(r.fatherIncome ? Number(r.fatherIncome).toLocaleString() : '0', 70)} บาท
          โทร ${qDot(qPhone(r.fatherPhone) || '-', 105)}
        </div>

        <div style="margin-top:8px;">
          <strong>2. ข้อมูลมารดา:</strong> ชื่อ - นามสกุล ${qDot(motherFullName, 215, true)}
          เลขบัตรประชาชน ${qDot(qFormatId(r.motherIdCard) || '-', 155)}
        </div>
        <div style="margin-top:4px;">
          อาชีพ ${qDot(r.motherJob || '-', 140)}
          สถานที่ทำงาน ${qDot(r.motherWorkplace || '-', 145)}
          รายได้/เดือน ${qDot(r.motherIncome ? Number(r.motherIncome).toLocaleString() : '0', 70)} บาท
          โทร ${qDot(qPhone(r.motherPhone) || '-', 105)}
        </div>

        <div style="margin-top:8px;">
          <strong>3. สถานภาพบิดา - มารดา:</strong>
          &nbsp;${qChk(hasStatus('อยู่ด้วยกัน (มีทะเบียนสมรส)'))} อยู่ด้วยกัน (มีทะเบียนสมรส)
          &nbsp;&nbsp;${qChk(hasStatus('อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)'))} อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)
          &nbsp;&nbsp;${qChk(hasStatus('หย่าร้าง'))} หย่าร้าง
          &nbsp;&nbsp;${qChk(hasStatus('แยกกันอยู่'))} แยกกันอยู่
          <div style="margin-top:3px; padding-left:18px;">
            ${qChk(hasStatus('บิดาถึงแก่กรรม'))} บิดาถึงแก่กรรม
            &nbsp;&nbsp;${qChk(hasStatus('มารดาถึงแก่กรรม'))} มารดาถึงแก่กรรม
            &nbsp;&nbsp;${qChk(hasStatus('อื่นๆ'))} อื่นๆ ${qDot(r.parentsStatusOther || '', 150, true)}
          </div>
        </div>

        <div style="margin-top:8px;">
          <strong>4. ข้อมูลผู้ปกครอง (ผู้รับรองการสมัคร):</strong> ชื่อ - นามสกุล ${qDot(guardianFullName, 210, true)}
          เกี่ยวข้องเป็น ${qDot(r.guardianRel, 85)}
        </div>
        <div style="margin-top:4px;">
          เลขบัตรประชาชน ${qDot(qFormatId(r.guardianIdCard) || '-', 155)}
          อาชีพ ${qDot(r.guardianJob || '-', 145)}
          โทรศัพท์ติดต่อผู้ปกครอง ${qDot(qPhone(r.guardianPhone), 120)}
        </div>
      </div>

      <!-- ส่วนที่ 6: คำรับรองของผู้สมัครและผู้ปกครอง -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:8px;">
        ส่วนที่ 6 คำรับรองของผู้สมัครและผู้ปกครอง
      </div>
      <div style="border:1px solid #000; padding:10px 12px; margin-bottom:12px;">
        <p style="text-indent:28px; margin:0 0 14px 0; text-align:justify;">
          ข้าพเจ้าขอรับรองว่าข้อมูลทั้งหมดที่กรอกในใบสมัครฉบับนี้ รวมถึงผลการเรียนเฉลี่ยสะสม 5 ภาคเรียน เป็นความจริงทุกประการ หากตรวจสอบพบภายหลังว่าข้อมูลหรือหลักฐานไม่ถูกต้องตามความเป็นจริง หรือขาดคุณสมบัติตามประกาศรับสมัครของโรงเรียนภัทรญาณวิทยา ข้าพเจ้ายินยอมให้ถือว่าการสมัครและการเข้าศึกษาต่อครั้งนี้เป็นโมฆะโดยไม่มีเงื่อนไขใดๆ ทั้งสิ้น
        </p>
        <div style="display:flex; justify-content:space-around; text-align:center; margin-top:16px;">
          <div>
            <div>ลงชื่อ ............................................................ ผู้สมัคร</div>
            <div style="margin-top:3px;">(${fullName})</div>
            <div style="margin-top:3px;">วันที่ .......... / .................... / 2570</div>
          </div>
          <div>
            <div>ลงชื่อ ............................................................ ผู้ปกครอง</div>
            <div style="margin-top:3px;">(${guardianFullName})</div>
            <div style="margin-top:3px;">วันที่ .......... / .................... / 2570</div>
          </div>
        </div>
      </div>

      <!-- ส่วนที่ 7: สำหรับเจ้าหน้าที่รับสมัคร -->
      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:8px;">
        ส่วนที่ 7 สำหรับเจ้าหน้าที่รับสมัคร โรงเรียนภัทรญาณวิทยา (ผู้สมัครไม่ต้องกรอกส่วนนี้)
      </div>
      <div style="border:1px solid #000; padding:10px 12px;">
        <div style="font-weight:700; margin-bottom:6px;">1. รายการตรวจสอบเอกสารหลักฐานประกอบการสมัคร:</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:10px; padding-left:8px;">
          <div><span class="chk-box">&nbsp;</span> ใบสมัครเข้าศึกษาต่อ ม.4 (รอบโควตา) ติดรูปถ่าย</div>
          <div><span class="chk-box">&nbsp;</span> ใบรับรองผลการเรียน 5 ภาคเรียน (ปพ.1)</div>
          <div><span class="chk-box">&nbsp;</span> สำเนาทะเบียนบ้านของนักเรียน (รับรองสำเนาถูกต้อง)</div>
          <div><span class="chk-box">&nbsp;</span> สำเนาบัตรประจำตัวประชาชนของนักเรียน (รับรองสำเนาถูกต้อง)</div>
        </div>

        <div style="font-weight:700; margin-bottom:6px;">2. ผลการตรวจสอบคุณสมบัติและเกรดเฉลี่ยตามเกณฑ์แผนการเรียน:</div>
        <div style="padding-left:8px; margin-bottom:14px;">
          <span class="chk-box">&nbsp;</span> <strong>ผ่านเกณฑ์คุณสมบัติครบถ้วน</strong> (ออกเลขประจำตัวผู้สมัครเรียบร้อยแล้ว)
          &nbsp;&nbsp;&nbsp;&nbsp;
          <span class="chk-box">&nbsp;</span> <strong>ไม่ผ่านเกณฑ์ / เอกสารไม่ครบ</strong> ระบุ ..............................
        </div>

        <div style="display:flex; justify-content:space-around; text-align:center; margin-top:16px;">
          <div>
            <div>ลงชื่อ ............................................................ เจ้าหน้าที่ตรวจหลักฐาน</div>
            <div style="margin-top:3px;">(............................................................)</div>
            <div style="margin-top:3px;">วันที่ .......... / .................... / 2570</div>
          </div>
          <div>
            <div>ลงชื่อ ............................................................ เจ้าหน้าที่รับสมัคร/ออกเลขประจำตัว</div>
            <div style="margin-top:3px;">(............................................................)</div>
            <div style="margin-top:3px;">วันที่ .......... / .................... / 2570</div>
          </div>
        </div>
      </div>

      <div style="position:absolute; bottom:10mm; right:14mm; font-size:11px; color:#475569;">
        แผ่นที่ 2 / 2 (ใบสมัคร ม.4 รอบโควตา โรงเรียนภัทรญาณวิทยา)
      </div>
    </div>
  `;

  return page1 + page2;
}
