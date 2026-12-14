/**
 * เทมเพลตสั่งพิมพ์ชุดเอกสารมอบตัวนักเรียน ปีการศึกษา 2570 (4 แผ่น A4)
 * โรงเรียนภัทรญาณวิทยา (ตรงตามต้นฉบับทุกหน้า)
 */

function eDot(val, minWidthPx = 65, alignLeft = false) {
  const text = (val !== undefined && val !== null && String(val).trim() !== '')
    ? String(val).trim()
    : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function eChk(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function ePhone(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function eFormatId(id) {
  const clean = String(id || '').replace(/[^0-9A-Za-z]/g, '');
  if (clean.length === 13 && /^\d+$/.test(clean)) {
    return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 12)}-${clean[12]}`;
  }
  return clean;
}

function eThaiDate(isoDate) {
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

function renderEnrollmentSetHTML(r) {
  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || 'M1_General';
  const isM4 = round.startsWith('M4');
  const isM3Old = round === 'M4_Quota' || r.studentType === 'M3_OLD';
  const levelDigit = isM4 ? '4' : '1';

  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();

  const blood = String(r.bloodGroup || '').trim().toUpperCase();
  const liveWith = String(r.liveWith || '').trim();
  const statusStr = String(r.parentsStatus || '');
  const hasStatus = (label) => statusStr.includes(label);

  // ตรวจสอบว่าผู้ปกครองเป็นบุคคลอื่นที่ไม่ใช่บิดาหรือมารดาหรือไม่
  const isOtherGuardian = r.guardianRel && r.guardianRel !== 'บิดา' && r.guardianRel !== 'มารดา';

  const curAddrParts = [];
  if (r.curHouseNo) curAddrParts.push(`บ้านเลขที่ ${r.curHouseNo}`);
  if (r.curMoo) curAddrParts.push(`หมู่ที่ ${r.curMoo}`);
  if (r.curSoi && r.curSoi !== '-') curAddrParts.push(`ซอย ${r.curSoi}`);
  if (r.curRoad && r.curRoad !== '-') curAddrParts.push(`ถนน ${r.curRoad}`);
  if (r.curSubDistrict) curAddrParts.push(`ตำบล${r.curSubDistrict}`);
  if (r.curDistrict) curAddrParts.push(`อำเภอ${r.curDistrict}`);
  if (r.curProvince) curAddrParts.push(`จังหวัด${r.curProvince}`);
  if (r.curZipcode) curAddrParts.push(r.curZipcode);
  const curAddrFull = curAddrParts.join(' ');

  // ================= แผ่นที่ 1: ใบปะหน้าเอกสารประกอบการมอบตัวนักเรียน =================
  const page1 = `
    <div class="a4-sheet" style="padding:15mm 18mm; font-size:14.2px; line-height:1.68; color:#000;">
      <div style="text-align:center; margin-bottom:14px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:66px; height:66px; object-fit:contain; margin:0 auto 6px auto; display:block;"
        />
        <div style="font-size:17px; font-weight:700;">เอกสารประกอบการมอบตัวนักเรียน</div>
        <div style="font-size:15.5px; font-weight:700;">ระดับชั้นมัธยมศึกษาปีที่ 1 และระดับชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2570</div>
        <div style="font-size:15.5px; font-weight:700;">โรงเรียนภัทรญาณวิทยา</div>
      </div>

      <div style="padding-left:14px; margin-bottom:16px;">
        <div>1. เอกสารสรุปการมอบตัว ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา</div>
        <div>2. ใบมอบตัวนักเรียน ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา</div>
        <div>3. สำเนาหลักฐานการจบหลักสูตรการศึกษา (สำหรับนักเรียนระดับชั้นมัธยมศึกษาปีที่ 1 คือ ปพ.1:ป และสำหรับนักเรียนระดับชั้นมัธยมศึกษาปีที่ 4 คือ ปพ.1:บ)</div>
        <div>4. สำเนาทะเบียนบ้านของนักเรียน</div>
        <div>5. สำเนาทะเบียนบ้านของบิดา</div>
        <div>6. สำเนาทะเบียนบ้านของมารดา</div>
        <div>7. สำเนาบัตรประจำตัวประชาชนของนักเรียน</div>
        <div>8. สำเนาบัตรประจำตัวประชาชนของบิดา</div>
        <div>9. สำเนาบัตรประจำตัวประชาชนของมารดา</div>
        <div>10. สำเนาใบสูติบัตรของนักเรียน</div>
        <div>11. สำเนาหลักฐานการเปลี่ยนชื่อ/ชื่อสกุล (นักเรียน/บิดา/มารดา ถ้ามี)</div>
        <div>12. รูปถ่ายชุดนักเรียน ขนาด 1.5 นิ้ว จำนวน 1 รูป (ติดลงในเอกสารสรุปการมอบตัว ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยาให้เรียบร้อย)</div>
      </div>

      <div style="border-top:1.5px solid #000; padding-top:12px;">
        <div style="font-weight:700; text-decoration:underline; margin-bottom:6px;">หมายเหตุ</div>
        <div style="padding-left:14px;">
          <div style="margin-bottom:6px;">
            1. ขอให้ผู้ปกครองกรอกข้อมูลลงในเอกสารสรุปการมอบตัว ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา ติดรูปถ่ายของนักเรียน (ชุดนักเรียน) ขนาด 1.5 นิ้ว พร้อมทั้งลงชื่อผู้ปกครองให้เรียบร้อย
          </div>
          <div style="margin-bottom:6px;">
            2. ขอให้ผู้ปกครองกรอกข้อมูลลงในใบมอบตัวนักเรียน ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา ให้ถูกต้องและครบถ้วน พร้อมทั้งให้ผู้ปกครองและนักเรียนลงชื่อให้เรียบร้อย
          </div>
          <div>
            3. ขอให้ผู้ปกครองจัดเรียงเอกสารประกอบการมอบตัวตามหมายเลขข้างต้น โดยเอกสารที่เป็นฉบับสำเนาทุกฉบับ ให้ผู้ปกครองลงชื่อรับรองสำเนาถูกต้องทุกฉบับและขอให้นำเอกสารฉบับจริงมาให้ตรวจสอบด้วย
          </div>
        </div>
      </div>
    </div>
  `;

  // ================= แผ่นที่ 2: เอกสารสรุปการมอบตัว ปีการศึกษา 2570 =================
  const parentDocList = [
    '1. เอกสารสรุปการมอบตัว',
    '2. ใบมอบตัวนักเรียน',
    '3. สำเนาหลักฐานการจบหลักสูตร (ปพ.1:ป หรือ ปพ.1:บ)',
    '4. สำเนาทะเบียนบ้านของนักเรียน',
    '5. สำเนาทะเบียนบ้านของบิดา',
    '6. สำเนาทะเบียนบ้านของมารดา',
    '7. สำเนาบัตรประจำตัวประชาชนของนักเรียน',
    '8. สำเนาบัตรประจำตัวประชาชนของบิดา',
    '9. สำเนาบัตรประจำตัวประชาชนของมารดา',
    '10. สำเนาใบสูติบัตรของนักเรียน',
    '11. สำเนาหลักฐานการเปลี่ยนชื่อ/ชื่อสกุล (นร./บิดา/มารดาถ้ามี)'
  ];

  const teacherCheckList = [
    '1. ใบมอบตัวที่กรอกข้อมูลถูกต้องชัดเจน',
    '2. หลักฐานแสดงการจบหลักสูตร ป.6 หรือ ม.3 (ฉบับถ่ายเอกสาร ปพ.1:ป หรือ ปพ.1:บ)',
    '3. สำเนาทะเบียนบ้านของนักเรียน',
    '4. สำเนาทะเบียนบ้านของบิดา',
    '5. สำเนาทะเบียนบ้านของมารดา',
    '6. สำเนาบัตรประจำตัวประชาชนของนักเรียน',
    '7. สำเนาบัตรประจำตัวประชาชนของบิดา',
    '8. สำเนาบัตรประจำตัวประชาชนของมารดา',
    '9. สำเนาสูติบัตร'
  ];

  const page2 = `
    <div class="a4-sheet" style="padding:10mm 12mm; font-size:12.4px; line-height:1.45; color:#000;">
      <!-- ส่วนหัวกระดาษ 3 คอลัมน์ -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:58px; height:58px; object-fit:contain; shrink:0;"
        />
        <div style="text-align:center; flex:1; padding-top:2px;">
          <div style="font-size:16px; font-weight:700;">เอกสารสรุปการมอบตัว ปีการศึกษา 2570</div>
          <div style="font-size:15px; font-weight:700;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="margin-top:4px; font-size:13.5px; font-weight:700;">
            ${eChk(!isM4)} ม.ต้น &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${eChk(isM4)} ม.ปลาย
          </div>
        </div>
        <div style="border:1px solid #000; width:26mm; height:33mm; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11px; line-height:1.25; shrink:0;">
          ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1.5 นิ้ว
        </div>
      </div>

      <!-- ข้อมูลนักเรียน -->
      <div style="margin-bottom:2px;">
        ชื่อ - นามสกุลนักเรียน ${eDot(fullName, 225, true)}
        เข้าเรียนระดับชั้นมัธยมศึกษาปีที่ ${eDot(levelDigit, 32)}
        เลขประจำตัวนักเรียน ${eDot(isM3Old ? r.oldStudentId : '', 95)}
      </div>
      <div style="font-size:11.2px; text-align:center; margin-bottom:6px;">
        (นักเรียน ม.3 เดิมกรอกเลขประจำตัวนักเรียนเดิม นักเรียนใหม่ให้เจ้าหน้าที่ทะเบียนกรอกเลขประจำตัวใหม่ให้)
      </div>

      <!-- ตาราง 2 คอลัมน์: ผู้ปกครองจัดเอกสาร / ครูตรวจหลักฐาน -->
      <table class="a4-table" style="font-size:11.8px; line-height:1.42;">
        <tr style="background:#f8fafc;">
          <th style="width:48%; padding:5px 7px; text-align:left; vertical-align:top;">
            ผู้ปกครองจัดเอกสารทั้งฉบับจริงและถ่ายเอกสาร<br/>เรียงลำดับ ดังนี้
          </th>
          <th style="width:52%; padding:5px 7px; text-align:left; vertical-align:top;">
            ครูทำหน้าที่ตรวจหลักฐานและรับไว้ตามลำดับ ดังนี้<br/>
            <span style="font-weight:400; font-size:11.2px;">ทำเครื่องหมาย ✓ ลงในช่อง [ &nbsp; ] หน้ารายการที่ตรวจ/รับเอกสาร</span>
          </th>
        </tr>
        <tr>
          <!-- คอลัมน์ซ้าย: สำหรับผู้ปกครอง -->
          <td style="padding:7px 8px; vertical-align:top;">
            <div style="line-height:1.62;">
              ${parentDocList.map(item => `<div>${item}</div>`).join('')}
            </div>

            <div style="margin-top:8px; font-size:11.2px; line-height:1.38;">
              * เอกสารทุกฉบับให้ผู้ปกครองลงชื่อรับรองสำเนาถูกต้อง ลงในฉบับถ่ายเอกสารพร้อมทั้งนำเอกสารต้นฉบับ (ตัวจริง) มาให้ตรวจสอบด้วย
            </div>

            <div style="text-align:center; margin-top:20px; margin-bottom:12px;">
              <div>ลงชื่อ ............................................................</div>
              <div>(${guardianFullName || '............................................................'})</div>
              <div style="font-weight:700;">ลงชื่อผู้ปกครอง</div>
            </div>

            <div style="border-top:1px solid #000; padding-top:6px; font-size:11.2px; line-height:1.42;">
              <div style="font-weight:700; text-decoration:underline;">หมายเหตุ การกรอกเอกสารในข้อที่ 2 ใบมอบตัวนักเรียน</div>
              <div>1. คำนำหน้าบิดา, มารดา ให้ถือตาม ท.ร.14 (สำเนาทะเบียนบ้าน)</div>
              <div>2. สำหรับผู้ที่มียศตำแหน่งให้เขียนยศเต็ม โดยไม่ใช้อักษรย่อ</div>
              <div>3. นักเรียนต้องทราบหมู่เลือดก่อนมอบตัว</div>
            </div>
          </td>

          <!-- คอลัมน์ขวา: สำหรับครูตรวจรับเอกสาร -->
          <td style="padding:7px 8px; vertical-align:top;">
            <div style="line-height:1.48;">
              ${teacherCheckList.map(item => `
                <div style="margin-bottom:3px;">
                  <div>${item}</div>
                  <div style="padding-left:16px;">
                    <span class="chk-box">&nbsp;</span> มี &nbsp;&nbsp;&nbsp;&nbsp; <span class="chk-box">&nbsp;</span> ไม่มี
                  </div>
                </div>
              `).join('')}
              <div>10. อื่น ๆ ............................................................................</div>
            </div>

            <!-- ช่องบันทึกเจ้าหน้าที่ 3 ส่วน -->
            <div style="border-top:1px solid #000; margin-top:8px; padding-top:6px; text-align:center;">
              <div style="font-weight:700; text-align:left;">บันทึกของผู้ตรวจสอบหลักฐาน</div>
              <div style="margin-top:14px;">ลงชื่อ ............................................................</div>
              <div>(............................................................)</div>
              <div>ผู้ตรวจ/รับหลักฐาน</div>
            </div>

            <div style="border-top:1px solid #000; margin-top:8px; padding-top:6px;">
              <div style="font-weight:700;">บันทึกของเจ้าหน้าที่การเงิน</div>
              <div style="margin-top:2px;">
                <span class="chk-box">&nbsp;</span> ชำระเงินแล้ว &nbsp;&nbsp;&nbsp; <span class="chk-box">&nbsp;</span> ยังไม่ได้ชำระเงิน
              </div>
              <div style="text-align:center; margin-top:14px;">
                <div>ลงชื่อ ............................................................ ผู้รับเงิน</div>
              </div>
            </div>

            <div style="border-top:1px solid #000; margin-top:8px; padding-top:6px;">
              <div style="font-weight:700;">บันทึกของหัวหน้าชุดมอบตัว</div>
              <div style="text-align:center; margin-top:16px;">
                <div>ลงชื่อ ............................................................</div>
              </div>
            </div>
          </td>
        </tr>
      </table>
    </div>
  `;

  // ================= แผ่นที่ 3: ใบมอบตัวนักเรียน ปีการศึกษา 2570 (หน้า 1/2) =================
  const page3 = `
    <div class="a4-sheet" style="padding:10mm 13mm; font-size:12.8px; line-height:1.58; color:#000;">
      <!-- หัวกระดาษ -->
      <div style="display:flex; align-items:center; gap:12px; border-bottom:1.5px solid #000; padding-bottom:6px; margin-bottom:6px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:56px; height:56px; object-fit:contain; shrink:0;"
        />
        <div style="text-align:center; flex:1;">
          <div style="font-size:16.5px; font-weight:700;">ใบมอบตัวนักเรียน ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-size:13.8px; font-weight:700;">เพื่อเป็นนักเรียนโรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
        </div>
      </div>

      <!-- ชื่อนักเรียนและระดับชั้น -->
      <div>
        ชื่อนักเรียน (เด็กชาย, เด็กหญิง, นาย, นางสาว) ${eDot(fullName, 235, true)}
        ระดับชั้น &nbsp;${eChk(!isM4)} ม.1 &nbsp;${eChk(isM4)} ม.4 &nbsp;${eChk(false)} ม.อื่น ๆ ${eDot('', 35)}
      </div>

      <!-- วันที่ -->
      <div style="text-align:right; margin-top:3px; margin-bottom:4px; padding-right:10px;">
        วันที่ ${eDot('', 38)} เดือน ${eDot('', 90)} พ.ศ. ${eDot('2570', 48)}
      </div>

      <!-- ผู้ทำใบมอบตัว -->
      <div style="text-indent:30px;">
        ข้าพเจ้า (นาย, นาง, นางสาว) ${eDot(guardianFullName, 255, true)}
        เกี่ยวข้องกับนักเรียนเป็น ${eDot(r.guardianRel, 120)}
      </div>
      <div>
        ขอทำใบมอบตัวนักเรียนให้ไว้ต่อผู้อำนวยการโรงเรียนภัทรญาณวิทยา ดังนี้
      </div>

      <!-- รายละเอียดนักเรียน -->
      <div style="text-indent:30px;">
        ด้วย (เด็กชาย, เด็กหญิง, นาย, นางสาว) ชื่อ ${eDot(`${r.prefix || ''}${r.firstName || ''}`, 175, true)}
        นามสกุล ${eDot(r.lastName, 175, true)}
        ชื่อเล่น ${eDot(r.nickName || '-', 65)}
      </div>

      <div>
        เลขประจำตัวประชาชน (13 หลัก) ${eDot(eFormatId(r.idNumber), 165)}
        เพศ &nbsp;${eChk(r.gender === 'ชาย')} ชาย &nbsp;${eChk(r.gender === 'หญิง')} หญิง
        เชื้อชาติ ${eDot(r.race, 65)}
        สัญชาติ ${eDot(r.nationality, 65)}
        ศาสนา ${eDot(r.religion, 65)}
      </div>

      <div>
        วัน เดือน ปีเกิด ${eDot(eThaiDate(r.birthDate), 140)}
        หมู่เลือด
        &nbsp;${eChk(blood === 'A')} เอ
        &nbsp;${eChk(blood === 'B')} บี
        &nbsp;${eChk(blood === 'AB')} เอบี
        &nbsp;${eChk(blood === 'O')} โอ
        &nbsp;${eChk(false)} อื่นๆ ระบุ ${eDot('', 40)}
      </div>

      <div>
        น้ำหนัก ${eDot(r.weight || '-', 55)} กิโลกรัม
        ส่วนสูง ${eDot(r.height || '-', 55)} เซนติเมตร
        ความพิการของนักเรียน
        &nbsp;${eChk(r.disabilityStatus !== 'มี')} ไม่มี
        &nbsp;${eChk(r.disabilityStatus === 'มี')} มี ระบุ ${eDot(r.disabilityStatus === 'มี' ? r.disabilityType : '', 120, true)}
      </div>

      <div>
        ความสามารถพิเศษ ${eDot(r.specialSkill || '-', 495, true)}
      </div>

      <div>
        ก่อนเข้ามาเรียนที่โรงเรียนภัทรญาณวิทยา สถานศึกษาเดิมชื่อ โรงเรียน ${eDot(r.oldSchool, 240, true)}
      </div>

      <div>
        สถานศึกษาเดิมอยู่จังหวัด ${eDot(r.oldSchoolProvince, 165)}
        รหัสประจำบ้าน ${eDot(r.houseCode || '-', 175)}
      </div>

      <div>
        ชื่อหมู่บ้าน ${eDot(r.villageName || '-', 185, true)} (ถ้ามี)
        ชื่อบ้าน ${eDot(r.houseName || '-', 185, true)} (ถ้ามี)
      </div>

      <div>
        บ้านเลขที่ ${eDot(r.regHouseNo, 70)}
        หมู่ที่ ${eDot(r.regMoo || '-', 45)}
        ถนน ${eDot(r.regRoad || '-', 135)}
        ซอย ${eDot(r.regSoi || '-', 115)}
        ตำบล ${eDot(r.regSubDistrict, 115)}
      </div>

      <div>
        อำเภอ ${eDot(r.regDistrict, 125)}
        จังหวัด ${eDot(r.regProvince, 125)}
        รหัสไปรษณีย์ ${eDot(r.regZipcode, 70)}
        โทรศัพท์บ้าน ${eDot(ePhone(r.homePhone) || '-', 110)}
      </div>

      <div>
        โทรศัพท์มือถือ ${eDot(ePhone(r.phone), 135)}
        ระยะทางจากบ้านถึงโรงเรียน ${eDot(r.distanceKm || '-', 55)} กิโลเมตร (โดยประมาณ)
      </div>

      <div>
        พาหนะที่ใช้เดินทางมาโรงเรียนคือ ${eDot(r.transportMode || '-', 210)}
        ค่าใช้จ่ายในการเดินทาง
        &nbsp;${eChk(r.transportCostType !== 'เสียค่าเดินทาง')} ฟรี
        &nbsp;${eChk(r.transportCostType === 'เสียค่าเดินทาง')} เสียค่าเดินทาง
      </div>

      <div>
        ค่าใช้จ่ายในการเดินทาง ${eDot(r.transportCostType === 'เสียค่าเดินทาง' ? r.transportCostAmount : '-', 75)} บาท
        ตำบลที่เกิดตามสูติบัตร ${eDot(r.birthSubDistrict || '-', 135)}
        อำเภอที่เกิดตามสูติบัตร ${eDot(r.birthDistrict || '-', 135)}
      </div>

      <div>
        จังหวัดที่เกิดตามสูติบัตร ${eDot(r.birthProvince || '-', 140)}
        โรงพยาบาลที่เกิดตามสูติบัตร ${eDot(r.birthHospital || '-', 285, true)}
      </div>

      <div>
        จำนวนพี่น้องบิดามารดาเดียวกัน ${eDot(r.siblingTotal ?? 0, 40)} คน (ไม่นับตัวนักเรียน)
        พี่ชาย ${eDot(r.siblingBrothers ?? 0, 35)} คน
        พี่สาว ${eDot(r.siblingSisters ?? 0, 35)} คน
        น้องชาย ${eDot(r.siblingYoungerBrothers ?? 0, 35)} คน
        น้องสาว ${eDot(r.siblingYoungerSisters ?? 0, 35)} คน
      </div>

      <div>
        และเฉพาะที่อยู่โรงเรียนนี้ ${eDot(r.siblingInSchool ?? 0, 45)} คน (ไม่นับตัวนักเรียน)
      </div>

      <div>
        ขณะที่เรียนอยู่โรงเรียนภัทรญาณวิทยานักเรียนพักอาศัยอยู่กับ
        &nbsp;${eChk(liveWith === 'บิดา-มารดา' || !liveWith)} บิดา-มารดา
        &nbsp;${eChk(liveWith === 'บิดา')} บิดา
        &nbsp;${eChk(liveWith === 'มารดา')} มารดา
        &nbsp;${eChk(liveWith === 'ญาติ')} ญาติ
        &nbsp;${eChk(liveWith === 'อื่นๆ')} อื่นๆ ระบุ ${eDot(liveWith === 'อื่นๆ' ? r.liveWithOther : '', 95, true)}
      </div>

      <div>
        ที่อยู่ปัจจุบันที่สามารถติดต่อได้สะดวก ${eDot(curAddrFull, 435, true)}
      </div>

      <div>
        เบอร์โทรศัพท์ผู้ปกครองที่สามารถติดต่อได้สะดวก ${eDot(ePhone(r.guardianPhone), 165)}
        เกี่ยวข้องกับนักเรียนเป็น ${eDot(r.guardianRel, 145)}
      </div>
    </div>
  `;

  // ================= แผ่นที่ 4: ใบมอบตัวนักเรียน ปีการศึกษา 2570 (หน้า 2/2) =================
  const page4 = `
    <div class="a4-sheet" style="padding:12mm 13mm; font-size:12.8px; line-height:1.62; color:#000;">
      <!-- ข้อมูลบิดา -->
      <div>
        ชื่อ - นามสกุลบิดา ${eDot(fatherFullName, 235, true)}
        ประกอบอาชีพ ${eDot(r.fatherJob || '-', 145)}
        สถานที่ทำงาน ${eDot(r.fatherWorkplace || '-', 145)}
      </div>
      <div>
        รายได้เดือนละ ${eDot(r.fatherIncome ? Number(r.fatherIncome).toLocaleString() : '0', 75)} บาท
        เบอร์โทรศัพท์มือถือหรือโทรศัพท์บ้าน ${eDot(ePhone(r.fatherPhone) || '-', 120)}
        หมู่เลือด ${eDot(r.fatherBlood || '-', 45)}
        เลขประจำตัวประชาชน (13 หลัก) ${eDot(eFormatId(r.fatherIdCard) || '-', 150)}
      </div>

      <!-- ข้อมูลมารดา -->
      <div style="margin-top:6px;">
        ชื่อ - นามสกุลมารดา ${eDot(motherFullName, 230, true)}
        ประกอบอาชีพ ${eDot(r.motherJob || '-', 145)}
        สถานที่ทำงาน ${eDot(r.motherWorkplace || '-', 145)}
      </div>
      <div>
        รายได้เดือนละ ${eDot(r.motherIncome ? Number(r.motherIncome).toLocaleString() : '0', 75)} บาท
        เบอร์โทรศัพท์มือถือหรือโทรศัพท์บ้าน ${eDot(ePhone(r.motherPhone) || '-', 120)}
        หมู่เลือด ${eDot(r.motherBlood || '-', 45)}
        เลขประจำตัวประชาชน (13 หลัก) ${eDot(eFormatId(r.motherIdCard) || '-', 150)}
      </div>

      <div style="margin-top:4px;">
        รายได้รวมของบิดา – มารดา ${eDot(r.parentsTotalIncome ? Number(r.parentsTotalIncome).toLocaleString() : '0', 110)} บาท/เดือน
      </div>

      <!-- กรณีผู้ปกครองมิใช่บิดา - มารดา -->
      <div style="margin-top:8px; font-weight:700;">กรณีผู้ปกครองมิใช่บิดา – มารดา</div>
      <div>
        ชื่อ - นามสกุลผู้ปกครอง ${eDot(isOtherGuardian ? guardianFullName : '', 225, true)}
        ประกอบอาชีพ ${eDot(isOtherGuardian ? r.guardianJob : '', 140)}
        เกี่ยวข้องกับนักเรียนเป็น ${eDot(isOtherGuardian ? r.guardianRel : '', 110)}
      </div>
      <div>
        รายได้เดือนละ ${eDot(isOtherGuardian && r.guardianIncome ? Number(r.guardianIncome).toLocaleString() : '', 75)} บาท
        เบอร์โทรศัพท์มือถือหรือโทรศัพท์บ้าน ${eDot(isOtherGuardian ? ePhone(r.guardianPhone) : '', 120)}
        หมู่เลือด ${eDot(isOtherGuardian ? r.guardianBlood : '', 45)}
        เลขประจำตัวประชาชน (13 หลัก) ${eDot(isOtherGuardian ? eFormatId(r.guardianIdCard) : '', 150)}
      </div>

      <!-- สถานภาพ บิดา - มารดา -->
      <div style="margin-top:8px;">
        <div style="font-weight:700;">สถานภาพ บิดา – มารดา (ตอบได้มากกว่า 1 ข้อ)</div>
        <div style="padding-left:10px; line-height:1.7;">
          <div>
            ${eChk(hasStatus('อยู่ด้วยกัน (มีทะเบียนสมรส)'))} อยู่ด้วยกัน (มีทะเบียนสมรส)
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)'))} อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('หย่าร้าง'))} หย่าร้าง
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('แยกกันอยู่'))} แยกกันอยู่
          </div>
          <div>
            ${eChk(hasStatus('บิดาถึงแก่กรรม'))} บิดาถึงแก่กรรม
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('มารดาถึงแก่กรรม'))} มารดาถึงแก่กรรม
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('บิดาสมรสใหม่'))} บิดาสมรสใหม่
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('มารดาสมรสใหม่'))} มารดาสมรสใหม่
          </div>
          <div>
            ${eChk(hasStatus('ไม่สามารถติดต่อได้'))} ไม่สามารถติดต่อได้
            &nbsp;&nbsp;&nbsp;${eChk(hasStatus('อื่นๆ'))} อื่นๆ ระบุ ${eDot(r.parentsStatusOther || '', 260, true)}
          </div>
        </div>
      </div>

      <!-- คำรับรองของผู้ปกครองในการมอบตัว -->
      <div style="margin-top:12px; text-indent:36px; text-align:justify;">
        ข้าพเจ้าขอมอบนักเรียนเข้าศึกษาต่อระดับชั้นมัธยมศึกษาปีที่ ${eDot(levelDigit, 32)} ณ โรงเรียนภัทรญาณวิทยา ตั้งแต่วันนี้เป็นต้นไป ถ้านักเรียนในความปกครองของข้าพเจ้า ประพฤติผิดระเบียบของโรงเรียน ข้าพเจ้าขอมอบให้ทางโรงเรียนว่ากล่าวตักเตือนและลงโทษตามระเบียบของโรงเรียน ในกรณีที่นักเรียนในความปกครองของข้าพเจ้าได้กระทำให้ทรัพย์สินของโรงเรียนเสียหายในขณะที่อยู่โรงเรียน ข้าพเจ้าจะเป็นผู้รับผิดชอบ ชดใช้ค่าเสียหายให้ทั้งหมด
      </div>

      <div style="margin-top:8px; text-indent:36px; text-align:justify;">
        ข้าพเจ้าขอให้คำรับรองว่า ข้าพเจ้าจะเป็นผู้ปกครองคอยตักเตือนนักเรียนในความปกครองของข้าพเจ้าให้หมั่นศึกษาเล่าเรียนและประพฤติตนตามคำสั่งสอนของครู ข้อบังคับระเบียบวินัยของโรงเรียนทุกประการ ทั้งจะเป็นผู้อุปถัมภ์ค่าเล่าเรียนวัสดุอุปกรณ์การเรียนที่จำเป็นต้องใช้ในการเรียน และดูแลเรื่องการแต่งกาย ทรงผมของนักเรียนให้ถูกต้องตามระเบียบและข้อบังคับของโรงเรียนนี้
      </div>

      <!-- ส่วนลงนามผู้ปกครอง และ นักเรียน -->
      <div style="display:flex; justify-content:space-around; text-align:center; margin-top:26px;">
        <div>
          <div>ลงชื่อ ............................................................ ผู้ปกครองนักเรียน</div>
          <div style="margin-top:3px;">(${guardianFullName || '............................................................'})</div>
        </div>
        <div>
          <div>ลงชื่อ ............................................................ นักเรียนใหม่โรงเรียนภัทรญาณวิทยา</div>
          <div style="margin-top:3px;">(${fullName || '............................................................'})</div>
        </div>
      </div>

      <!-- ส่วนลงนามผู้อำนวยการโรงเรียน -->
      <div style="text-align:center; margin-top:34px;">
        <div>ลงชื่อ ............................................................</div>
        <div style="margin-top:3px;">(นางสาวภควรรณ ภัทรพงศ์กร)</div>
        <div>ผู้อำนวยการโรงเรียนภัทรญาณวิทยา</div>
      </div>
    </div>
  `;

  return page1 + page2 + page3 + page4;
}
