/**
 * เทมเพลตสั่งพิมพ์ใบสมัครปีการศึกษา 2570
 * นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม)
 * โรงเรียนภัทรญาณวิทยา (ตรงตามต้นฉบับ 2 หน้า A4)
 */

function qDot(val, minWidthPx = 70, alignLeft = false) {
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

function qSplitThaiBirthDate(isoDate) {
  if (!isoDate) return { day: '', month: '', year: '' };
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return { day: '', month: '', year: '' };
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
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

  const bd = qSplitThaiBirthDate(r.birthDate);
  const isCreditBank = r.creditBank === 'ใช่' || r.creditBank === true;

  // ใช้ที่อยู่ปัจจุบันเป็นหลัก หากว่างให้ดึงที่อยู่ตามทะเบียนบ้านมาแสดง
  const houseNo = r.curHouseNo || r.regHouseNo || '';
  const moo = r.curMoo || r.regMoo || '';
  const road = r.curRoad || r.regRoad || '-';
  const subDistrict = r.curSubDistrict || r.regSubDistrict || '';
  const district = r.curDistrict || r.regDistrict || '';
  const province = r.curProvince || r.regProvince || '';

  const plans = [r.plan1, r.plan2, r.plan3, r.plan4, r.plan5];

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

  // ================= แผ่นที่ 1 =================
  const page1 = `
    <div class="a4-sheet" style="padding:10mm 13mm; font-size:13.2px; line-height:1.52; color:#000;">
      <!-- ส่วนหัวกระดาษ 3 คอลัมน์ -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <!-- กล่องซ้ายบน: สำหรับเจ้าหน้าที่กรอก -->
        <div style="border:1px solid #000; padding:6px 9px; width:175px; font-size:12.5px; line-height:1.55;">
          <div style="text-align:center; font-weight:700;">(สำหรับเจ้าหน้าที่กรอก)</div>
          <div>วันที่สมัคร ............................</div>
          <div>ลำดับสมัคร ........${r.appNo ? `<strong>${r.appNo}</strong>` : '......'}............</div>
        </div>

        <!-- ตรงกลาง: ตราโรงเรียน + ชื่อแบบฟอร์ม -->
        <div style="text-align:center; flex:1; padding-top:2px;">
          <img
            src="logo.png"
            onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
            style="width:58px; height:58px; object-fit:contain; margin:0 auto 3px auto; display:block;"
          />
          <div style="font-size:16px; font-weight:700; line-height:1.3;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-size:15px; font-weight:700; line-height:1.3;">ใบสมัครปีการศึกษา 2570</div>
          <div style="font-size:13.8px; font-weight:700; line-height:1.35;">นักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 (นักเรียนชั้นมัธยมศึกษาปีที่ 3 เดิม)</div>
        </div>

        <!-- กล่องขวาบน: ติดรูปถ่ายขนาด 1 นิ้ว -->
        <div style="border:1px solid #000; width:25mm; height:32mm; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11.5px; line-height:1.3; shrink:0;">
          ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1 นิ้ว
        </div>
      </div>

      <!-- วันที่เขียนใบสมัคร -->
      <div style="text-align:right; margin-top:6px; margin-bottom:6px; padding-right:18px;">
        วันที่ ${qDot('', 38)} เดือน ${qDot('', 85)} พ.ศ. ${qDot('', 45)}
      </div>

      <!-- ส่วนข้อมูลผู้สมัคร -->
      <div style="text-indent:36px;">
        ข้าพเจ้า ${qDot(fullName, 255, true)} เลขประจำตัวนักเรียน ${qDot(r.oldStudentId, 115)}
      </div>
      <div>
        นักเรียนชั้น ม.3/${qDot(roomOnly, 40)} เลขที่ ${qDot(r.oldRoomNo, 45)} โรงเรียนภัทรญาณวิทยา
      </div>
      <div>
        เกิดวันที่ ${qDot(bd.day, 35)} เดือน ${qDot(bd.month, 85)} พ.ศ. ${qDot(bd.year, 48)}
        อายุ ${qDot(r.age, 32)} ปี เลขประจำตัวประชาชน ${qDot(qFormatId(r.idNumber), 155)}
      </div>
      <div>
        ชื่อ-สกุลบิดา ${qDot(fatherFullName, 250, true)} เลขประจำตัวประชาชน ${qDot(qFormatId(r.fatherIdCard), 165)}
      </div>
      <div>
        ชื่อ-สกุลมารดา ${qDot(motherFullName, 245, true)} เลขประจำตัวประชาชน ${qDot(qFormatId(r.motherIdCard), 165)}
      </div>
      <div>
        ที่อยู่ปัจจุบัน บ้านเลขที่ ${qDot(houseNo, 85)} หมู่ที่ ${qDot(moo, 55)} ถนน ${qDot(road, 235, true)}
      </div>
      <div>
        ตำบล ${qDot(subDistrict, 145)} อำเภอ ${qDot(district, 145)} จังหวัด ${qDot(province, 145)}
      </div>
      <div>
        โทรศัพท์ผู้ปกครอง ${qDot(qPhone(r.guardianPhone), 175)} โทรศัพท์นักเรียน ${qDot(qPhone(r.phone), 175)}
      </div>

      <!-- ข้อ 2 ผลการเรียน + กล่องกรรมการตรวจเกรด -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-top:6px;">
        <div style="flex:1;">
          <div style="text-indent:24px;">
            2. ข้าพเจ้ามีผลการเรียนสะสมในระดับชั้นมัธยมศึกษาปีที่ 1 – 3
          </div>
          <div>
            เฉลี่ยสะสม (GPA) 5 ภาคเรียน เท่ากับ ${qDot(r.gpa5, 55)}
          </div>
          <div>
            วิทย์ ${qDot(r.gpaSci, 48)} คณิต ${qDot(r.gpaMath, 48)} ภาษาต่างประเทศ ${qDot(r.gpaEng, 48)}
          </div>
        </div>

        <div style="border:1px solid #000; padding:6px 10px; width:245px; font-size:12.2px; text-align:center; shrink:0;">
          <div style="font-weight:700;">สำหรับกรรมการผู้ตรวจสอบความถูกต้องของเกรด</div>
          <div style="margin-top:16px;">ลงชื่อตัวบรรจง....................................................</div>
        </div>
      </div>

      <!-- เลือกแผนการเรียน -->
      <div style="margin-top:4px;">โดยเลือกแผนการเรียน ดังนี้</div>
      <div style="padding-left:28px; line-height:1.62;">
        ${plans.map((p, idx) => `
          <div>
            ${qChk(Boolean(p))} อันดับที่ ${idx + 1} แผนการเรียน ${qDot(p || '', 340, true)}
          </div>
        `).join('')}
      </div>

      <!-- ข้อ 3 เครดิตแบงก์ + ลงชื่อนักเรียนผู้สมัคร -->
      <div style="margin-top:6px; text-indent:24px;">
        ${qChk(isCreditBank)} 3. ขอสมัครเข้าร่วมโครงการธนาคารหน่วยกิต (เครดิตแบงก์)
      </div>

      <div style="display:flex; justify-content:flex-end; margin-top:6px; padding-right:16px;">
        <div style="text-align:center;">
          <div>ลงชื่อ ............................................................ นักเรียนผู้สมัคร</div>
          <div>(${fullName || '............................................................'})</div>
        </div>
      </div>

      <!-- ส่วนตรวจสอบเอกสารประกอบการสมัคร -->
      <div style="margin-top:8px; border-top:1px solid #000; padding-top:6px;">
        <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:2px;">
          <div>ข้าพเจ้าส่งเอกสารประกอบการสมัคร พร้อมรับรองสำเนาถูกต้องทุกฉบับ ดังนี้</div>
          <div style="width:275px; text-align:left;">สำหรับกรรมการ</div>
        </div>

        <div style="line-height:1.58; font-size:12.8px;">
          ${docItems.map(item => `
            <div style="display:flex; justify-content:space-between; align-items:baseline;">
              <div style="padding-left:14px;">${item}</div>
              <div style="width:275px; shrink:0;">
                <span class="chk-box">&nbsp;</span> มี &nbsp;&nbsp;
                <span class="chk-box">&nbsp;</span> ไม่มี เพราะ......................................
              </div>
            </div>
          `).join('')}
        </div>

        <!-- หมายเหตุ + ลงชื่อกรรมการตรวจเอกสาร -->
        <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:12px; margin-top:8px;">
          <div style="flex:1; font-size:11.5px; line-height:1.38;">
            <strong>หมายเหตุ :</strong> ผู้สมัครและผู้ปกครองต้องตรวจสอบและรับรองความถูกต้องของเอกสารหลักฐานทุกฉบับ หากโรงเรียนตรวจพบ เอกสารหลักฐานที่ได้รับไม่ตรง หรือเป็นเท็จ ให้ถือว่าการสมัครเป็นโมฆะ และถือว่ามีความผิดทางกฎหมาย
          </div>
          <div style="width:275px; text-align:center; font-size:12.5px; shrink:0;">
            <div>ลงชื่อตัวบรรจง ............................................. กรรมการตรวจเอกสาร</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // ================= แผ่นที่ 2 =================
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
