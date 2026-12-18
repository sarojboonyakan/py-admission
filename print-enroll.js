/**
 * เทมเพลตสั่งพิมพ์ชุดเอกสารมอบตัวนักเรียน ปีการศึกษา 2570 (4 แผ่น A4)
 * โรงเรียนภัทรญาณวิทยา (ตรงตามแบบฟอร์มต้นฉบับทุกหน้า)
 */

function eEscape(val) {
  if (typeof pEsc === 'function') return pEsc(val);
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function eDot(val, minWidthPx = 60, alignLeft = false) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? eEscape(raw) : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function eFlexDot(val, alignLeft = false, flexGrow = 1) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? eEscape(raw) : '&nbsp;';
  return `<span style="flex:${flexGrow}; min-width:24px; border-bottom:1px dotted #000; padding:0 4px; text-align:${alignLeft ? 'left' : 'center'}; line-height:1.25; font-weight:500; white-space:nowrap;">${text}</span>`;
}

function eChk(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function eRadio(checked) {
  return `<span style="display:inline-flex; align-items:center; justify-content:center; width:13px; height:13px; border:1px solid #000; border-radius:50%; font-size:10px; line-height:1; margin-right:3px; vertical-align:middle;">${checked ? '✓' : '&nbsp;'}</span>`;
}

function eIdBoxes(idStr) {
  const upper = String(idStr || '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '');
  let chars = '';
  if (/^G\d{12}$/.test(upper)) {
    chars = upper;
  } else if (/^\d{10,12}$/.test(upper)) {
    chars = upper.padStart(13, '0');
  } else {
    chars = upper;
  }
  const boxes = chars.padEnd(13, ' ').slice(0, 13).split('');
  return `<span style="display:inline-flex; align-items:center; vertical-align:middle; flex-shrink:0;">${
    boxes.map(d => `<span style="display:inline-flex; align-items:center; justify-content:center; width:16px; height:18px; border:1px solid #000; margin-right:-1px; font-size:11.5px; font-weight:600;">${d === ' ' ? '&nbsp;' : eEscape(d)}</span>`).join('')
  }</span>`;
}

function eFormatId(id, idType = '') {
  const raw = String(id || '').trim();
  if (!raw) return '';
  if (idType === 'PASSPORT') return raw;

  const clean = raw.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
  if (/^G\d{12}$/.test(clean)) {
    return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 12)}-${clean[12]}`;
  }
  if (/^\d{10,12}$/.test(clean)) {
    const padded = clean.padStart(13, '0');
    return `${padded[0]}-${padded.slice(1, 5)}-${padded.slice(5, 10)}-${padded.slice(10, 12)}-${padded[12]}`;
  }
  if (clean.length === 13 && /^\d+$/.test(clean)) {
    return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 12)}-${clean[12]}`;
  }
  return raw;
}

function ePhone(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function eFormatMoney(val, fallback = '0') {
  if (val === undefined || val === null) return fallback;
  const raw = String(val).replace(/,/g, '').trim();
  if (raw === '') return fallback;
  const num = Number(raw);
  return isNaN(num) ? raw : num.toLocaleString('th-TH');
}

function eThaiDate(isoDate) {
  if (!isoDate) return '';
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const raw = String(isoDate).trim();

  let match = raw.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (match) {
    const y = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const d = parseInt(match[3], 10);
    const thaiYear = y < 2400 ? y + 543 : y;
    return `${d} ${months[m - 1] || ''} ${thaiYear}`;
  }

  match = raw.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (match) {
    const d = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const y = parseInt(match[3], 10);
    const thaiYear = y < 2400 ? y + 543 : y;
    return `${d} ${months[m - 1] || ''} ${thaiYear}`;
  }

  return raw;
}

function eSplitThaiAddress(text, maxLen = 34) {
  const clean = String(text || '').trim();
  if (!clean) return ['', ''];
  if (clean.length <= maxLen) return [clean, ''];
  let cut = clean.lastIndexOf(' ', maxLen);
  if (cut < 12) {
    cut = clean.indexOf(' ', maxLen);
  }
  if (cut === -1) return [clean.slice(0, maxLen), clean.slice(maxLen).trim()];
  return [clean.slice(0, cut).trim(), clean.slice(cut + 1).trim()];
}

function eNormalizePhotoUrl(r) {
  if (!r) return '';
  if (typeof resolvePhotoDisplayUrl === 'function') {
    const resolved = resolvePhotoDisplayUrl(r.photoUrl);
    if (resolved) return resolved;
  }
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

function eBuildPhotoBox(r) {
  const photoUrl = eNormalizePhotoUrl(r);
  const baseStyle = 'border:1px solid #000; width:25mm; height:32mm; display:flex; align-items:center; justify-content:center; text-align:center; font-size:10.5px; line-height:1.25; overflow:hidden; background:#fff; flex-shrink:0; box-sizing:border-box;';

  if (!photoUrl) {
    return `<div style="${baseStyle}">ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1.5 นิ้ว</div>`;
  }

  return `
    <div style="${baseStyle}">
      <img
        src="${eEscape(photoUrl)}"
        alt="รูปถ่ายผู้สมัคร"
        referrerpolicy="no-referrer"
        style="width:100%; height:100%; object-fit:cover; object-position:top center; display:block;"
        onerror="this.style.display='none'; if(this.nextElementSibling){this.nextElementSibling.style.display='flex';}"
      />
      <span style="display:none; width:100%; height:100%; align-items:center; justify-content:center; text-align:center;">ติดรูปถ่าย<br/>ชุดนักเรียน<br/>ขนาด 1.5 นิ้ว</span>
    </div>
  `;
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
  const isStandardBlood = ['A', 'B', 'AB', 'O'].includes(blood);
  const liveWith = String(r.liveWith || '').trim();
  const statusStr = String(r.parentsStatus || '');
  const hasStatus = (label) => statusStr.includes(label);
  const isOtherGuardian = r.guardianRel && r.guardianRel !== 'บิดา' && r.guardianRel !== 'มารดา';

  const stripPrefix = (val, re) => String(val || '').replace(re, '').trim();
  const curAddrParts = [];
  if (r.curHouseNo) curAddrParts.push(`บ้านเลขที่ ${String(r.curHouseNo).trim()}`);
  if (r.curMoo && String(r.curMoo).trim() !== '-') curAddrParts.push(`หมู่ที่ ${stripPrefix(r.curMoo, /^หมู่ที่\s*|^ม\.\s*/)}`);
  if (r.curSoi && String(r.curSoi).trim() !== '-') curAddrParts.push(`ซอย ${stripPrefix(r.curSoi, /^ซอย\s*|^ซ\.\s*/)}`);
  if (r.curRoad && String(r.curRoad).trim() !== '-') curAddrParts.push(`ถนน ${stripPrefix(r.curRoad, /^ถนน\s*|^ถ\.\s*/)}`);
  if (r.curSubDistrict) curAddrParts.push(`ต.${stripPrefix(r.curSubDistrict, /^ตำบล\s*|^ต\.\s*/)}`);
  if (r.curDistrict) curAddrParts.push(`อ.${stripPrefix(r.curDistrict, /^อำเภอ\s*|^อ\.\s*/)}`);
  if (r.curProvince) curAddrParts.push(`จ.${stripPrefix(r.curProvince, /^จังหวัด\s*|^จ\.\s*/)}`);
  if (r.curZipcode) curAddrParts.push(String(r.curZipcode).trim());
  const [curAddrLine1, curAddrLine2] = eSplitThaiAddress(curAddrParts.join(' '), 34);

  // ================= แผ่นที่ 1: ใบปะหน้าเอกสารประกอบการมอบตัวนักเรียน =================
  const page1 = `
    <div class="a4-sheet" style="padding:15mm 18mm; font-size:14.2px; line-height:1.68; color:#000;">
      <div style="text-align:center; margin-bottom:14px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:66px; height:66px; object-fit:contain; margin:0 auto 6px auto; display:block; flex-shrink:0;"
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
    <div class="a4-sheet" style="padding:8mm 11mm; font-size:11.8px; line-height:1.38; color:#000;">
      <!-- ส่วนหัวกระดาษ -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:4px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:54px; height:54px; object-fit:contain; flex-shrink:0;"
        />
        <div style="text-align:center; flex:1; padding-top:2px;">
          <div style="font-size:15.5px; font-weight:700;">เอกสารสรุปการมอบตัว ปีการศึกษา 2570</div>
          <div style="font-size:14.5px; font-weight:700;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="margin-top:3px; font-size:13px; font-weight:700;">
            ${eChk(!isM4)} ม.ต้น &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${eChk(isM4)} ม.ปลาย
          </div>
        </div>
        ${eBuildPhotoBox(r)}
      </div>

      <!-- ข้อมูลนักเรียน -->
      <div style="margin-bottom:2px;">
        ชื่อ - นามสกุลนักเรียน ${eDot(fullName, 225, true)}
        เข้าเรียนระดับชั้นมัธยมศึกษาปีที่ ${eDot(levelDigit, 30)}
        เลขประจำตัวนักเรียน ${eDot(isM3Old ? r.oldStudentId : '', 95)}
      </div>
      <div style="font-size:11px; text-align:center; margin-bottom:5px;">
        (นักเรียน ม.3 เดิมกรอกเลขประจำตัวนักเรียนเดิม นักเรียนใหม่ให้เจ้าหน้าที่ทะเบียนกรอกเลขประจำตัวใหม่ให้)
      </div>

      <!-- ตาราง 2 คอลัมน์ตรงตามต้นฉบับ -->
      <table class="a4-table" style="font-size:11.5px; line-height:1.36;">
        <tr style="background:#f8fafc;">
          <th style="width:48%; padding:4px 7px; text-align:left; vertical-align:top;">
            ผู้ปกครองจัดเอกสารทั้งฉบับจริงและถ่ายเอกสาร<br/>เรียงลำดับ ดังนี้
          </th>
          <th style="width:52%; padding:4px 7px; text-align:left; vertical-align:top;">
            ครูทำหน้าที่ตรวจหลักฐานและรับไว้ตามลำดับ ดังนี้<br/>
            <span style="font-weight:400; font-size:10.8px;">ทำเครื่องหมาย ✓ ลงในช่อง [ &nbsp; ] หน้ารายการที่ตรวจ/รับเอกสาร</span>
          </th>
        </tr>
        <tr>
          <!-- คอลัมน์ซ้าย: ผู้ปกครอง + หมายเหตุ + บันทึกของเจ้าหน้าที่การเงิน -->
          <td style="padding:6px 8px; vertical-align:top;">
            <div style="line-height:1.52;">
              ${parentDocList.map(item => `<div>${item}</div>`).join('')}
            </div>

            <div style="margin-top:6px; font-size:11px; line-height:1.35;">
              - เอกสารทุกฉบับให้ผู้ปกครอง<span style="text-decoration:underline;">ลงชื่อรับรองสำเนาถูกต้อง</span> ลงในฉบับถ่ายเอกสารพร้อมทั้งนำเอกสารต้นฉบับ (ตัวจริง) มาให้ตรวจสอบด้วย
            </div>

            <div style="display:flex; justify-content:flex-end; margin-top:14px; margin-bottom:8px; padding-right:8px;">
              <div style="text-align:center;">
                <div>ลงชื่อ ............................................................</div>
                <div>(${eEscape(guardianFullName) || '............................................................'})</div>
                <div>ลงชื่อผู้ปกครอง</div>
              </div>
            </div>

            <div style="font-size:10.8px; line-height:1.38; margin-bottom:8px;">
              <div style="text-decoration:underline; font-weight:700;">หมายเหตุ การกรอกเอกสารในข้อที่ 2 ใบมอบตัวนักเรียน</div>
              <div>1. คำนำหน้าบิดา, มารดา ให้ถือตาม ท.ร.14 (สำเนาทะเบียนบ้าน)</div>
              <div>2. สำหรับผู้ที่มียศตำแหน่งให้เขียนยศเต็ม โดยไม่ใช้อักษรย่อ</div>
              <div>3. นักเรียนต้องทราบหมู่เลือดก่อนมอบตัว</div>
            </div>

            <!-- เส้นคั่นกลางคอลัมน์ซ้าย ตามต้นฉบับ -->
            <div style="border-top:1.2px solid #000; padding-top:8px;">
              <div style="font-weight:700; text-decoration:underline; margin-bottom:4px;">บันทึกของเจ้าหน้าที่การเงิน</div>
              <div style="padding-left:24px; line-height:1.55;">
                <div><span class="chk-box">&nbsp;</span> ชำระเงินแล้ว</div>
                <div><span class="chk-box">&nbsp;</span> ยังไม่ได้ชำระเงิน</div>
              </div>
              <div style="margin-top:8px;">........................................................................................................</div>
              <div style="display:flex; justify-content:flex-end; margin-top:14px; padding-right:8px;">
                <div style="text-align:center;">
                  <div>ลงชื่อ ............................................................</div>
                  <div>(............................................................)</div>
                  <div>ผู้รับเงิน</div>
                </div>
              </div>
            </div>
          </td>

          <!-- คอลัมน์ขวา: ครูตรวจหลักฐาน + บันทึกผู้ตรวจสอบ + บันทึกหัวหน้าชุดมอบตัว -->
          <td style="padding:6px 8px; vertical-align:top;">
            <div style="line-height:1.38;">
              ${teacherCheckList.map(item => `
                <div style="margin-bottom:2px;">
                  <div>${item}</div>
                  <div style="padding-left:18px;">
                    <span class="chk-box">&nbsp;</span> มี &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span class="chk-box">&nbsp;</span> ไม่มี
                  </div>
                </div>
              `).join('')}
              <div style="margin-top:2px;">
                <div>10. อื่น ๆ .....................................................................................</div>
                <div style="padding-left:22px;">.....................................................................................</div>
              </div>
            </div>

            <!-- บันทึกของผู้ตรวจสอบหลักฐาน -->
            <div style="margin-top:8px;">
              <div style="font-weight:700;">บันทึกของผู้ตรวจสอบหลักฐาน</div>
              <div>............................................................................................................</div>
              <div>............................................................................................................</div>
              <div style="display:flex; justify-content:flex-end; margin-top:12px; padding-right:6px;">
                <div style="text-align:center;">
                  <div>ลงชื่อ ......................................................</div>
                  <div>(......................................................)</div>
                  <div>ผู้ตรวจ/รับหลักฐาน</div>
                </div>
              </div>
            </div>

            <!-- บันทึกของหัวหน้าชุดมอบตัว (ไม่มีคำระบุตำแหน่งใต้ช่องวงเล็บ ตามต้นฉบับ) -->
            <div style="margin-top:8px;">
              <div style="font-weight:700;">บันทึกของหัวหน้าชุดมอบตัว</div>
              <div>............................................................................................................</div>
              <div>............................................................................................................</div>
              <div style="display:flex; justify-content:flex-end; margin-top:12px; padding-right:6px;">
                <div style="text-align:center;">
                  <div>ลงชื่อ ......................................................</div>
                  <div>(......................................................)</div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      </table>
    </div>
  `;

  // ================= แผ่นที่ 3: ใบมอบตัวนักเรียน ปีการศึกษา 2570 (หน้า 1/2 - กรอบมน + 2 คอลัมน์) =================
  const row2Col = (leftHtml, rightHtml) => `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; align-items:baseline;">
      <div style="display:flex; align-items:baseline; gap:4px; overflow:hidden; min-width:0;">${leftHtml}</div>
      <div style="display:flex; align-items:baseline; gap:4px; overflow:hidden; min-width:0;">${rightHtml}</div>
    </div>
  `;

  const page3 = `
    <div class="a4-sheet" style="padding:8mm 11mm; font-size:12px; line-height:1.46; color:#000;">
      <!-- กรอบสี่เหลี่ยมมุมมนส่วนหัวกระดาษตามต้นฉบับ -->
      <div style="border:1.5px solid #000; border-radius:18px; padding:8px 16px; margin-bottom:6px; display:flex; align-items:center; gap:14px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:62px; height:62px; object-fit:contain; flex-shrink:0;"
        />
        <div style="flex:1; line-height:1.45;">
          <div style="font-size:16px; font-weight:700;">ใบมอบตัวนักเรียน ปีการศึกษา 2570 โรงเรียนภัทรญาณวิทยา</div>
          <div style="display:flex; align-items:baseline; gap:6px;">
            <span style="white-space:nowrap;">ชื่อนักเรียน (เด็กชาย,เด็กหญิง,นาย,นางสาว)</span>
            ${eFlexDot(fullName, true)}
          </div>
          <div>
            ระดับชั้น &nbsp;&nbsp;${eRadio(!isM4)} ม.1 &nbsp;&nbsp;&nbsp;${eRadio(isM4)} ม.4 &nbsp;&nbsp;&nbsp;${eRadio(false)} ม.อื่น ๆ
          </div>
          <div style="font-size:13px;">เพื่อเป็นนักเรียนโรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
        </div>
      </div>

      <!-- วันที่และผู้ทำใบมอบตัว -->
      <div style="text-align:right; margin-bottom:2px; padding-right:6px;">
        วันที่ ${eDot('', 38)} เดือน ${eDot('', 85)} พ.ศ. ${eDot('2570', 48)}
      </div>
      <div style="display:flex; align-items:baseline; gap:6px; margin-bottom:2px;">
        <span style="white-space:nowrap;">ข้าพเจ้า (นาย,นาง,นางสาว)</span>
        ${eFlexDot(guardianFullName, true)}
        <span style="white-space:nowrap;">เกี่ยวข้องกับนักเรียนเป็น</span>
        ${eDot(r.guardianRel, 120)}
      </div>
      <div style="text-indent:28px; margin-bottom:4px;">
        ขอทำใบมอบตัวนักเรียนให้ไว้ต่อผู้อำนวยการโรงเรียนภัทรญาณวิทยา ดังนี้
      </div>

      <!-- ตารางข้อมูล 2 คอลัมน์ซ้าย-ขวา ตามต้นฉบับ -->
      <div style="display:flex; flex-direction:column; gap:2px;">
        ${row2Col(
          `<span style="white-space:nowrap;">ด้วย (เด็กชาย,เด็กหญิง,นาย,นางสาว) ชื่อ</span>${eFlexDot(`${r.prefix || ''}${r.firstName || ''}`, true)}`,
          `<span style="white-space:nowrap;">นามสกุล</span>${eFlexDot(r.lastName, true)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">ชื่อเล่น</span>${eFlexDot(r.nickName || '-')}<span style="white-space:nowrap;">เลขบัตรฯ / รหัส G (13 หลัก)</span>`,
          `${eIdBoxes(r.idNumber)}`
        )}

        ${row2Col(
          `<span>เพศ &nbsp;&nbsp;${eRadio(r.gender === 'ชาย')} ชาย &nbsp;&nbsp;${eRadio(r.gender === 'หญิง')} หญิง</span>`,
          `<span style="white-space:nowrap;">เชื้อชาติ</span>${eFlexDot(r.race)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">สัญชาติ</span>${eFlexDot(r.nationality)}`,
          `<span style="white-space:nowrap;">ศาสนา</span>${eFlexDot(r.religion)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">วัน เดือน ปีเกิด</span>${eFlexDot(eThaiDate(r.birthDate))}`,
          `<span style="white-space:nowrap;">หมู่เลือด ${eRadio(blood === 'A')} เอ ${eRadio(blood === 'AB')} เอบี ${eRadio(blood === 'B')} บี ${eRadio(blood === 'O')} โอ ${eRadio(!isStandardBlood && blood !== '' && blood !== 'ไม่ทราบ')} อื่นๆ ระบุ</span>${eFlexDot(!isStandardBlood && blood !== 'ไม่ทราบ' ? blood : '')}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">น้ำหนัก</span>${eFlexDot(r.weight || '-')}<span style="white-space:nowrap;">กิโลกรัม</span>`,
          `<span style="white-space:nowrap;">ส่วนสูง</span>${eFlexDot(r.height || '-')}<span style="white-space:nowrap;">เซนติเมตร</span>`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">ความพิการของนักเรียน &nbsp;${eRadio(r.disabilityStatus !== 'มี')} ไม่มี &nbsp;${eRadio(r.disabilityStatus === 'มี')} มี ระบุ</span>${eFlexDot(r.disabilityStatus === 'มี' ? r.disabilityType : '')}`,
          `<span style="white-space:nowrap;">ความสามารถพิเศษ</span>${eFlexDot(r.specialSkill || '-', true)}`
        )}

        ${row2Col(
          `<span>ก่อนเข้ามาเรียนที่โรงเรียนภัทรญาณวิทยา สถานศึกษาเดิมชื่อ</span>`,
          `<span style="white-space:nowrap;">โรงเรียน</span>${eFlexDot(r.oldSchool, true)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">สถานศึกษาเดิมอยู่จังหวัด</span>${eFlexDot(r.oldSchoolProvince)}`,
          `<span>&nbsp;</span>`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">รหัสประจำบ้าน</span>${eFlexDot(r.houseCode || '-')}`,
          `<span style="white-space:nowrap;">ชื่อหมู่บ้าน</span>${eFlexDot(r.villageName || '-', true)}<span style="white-space:nowrap;">(ถ้ามี)</span>`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">ชื่อบ้าน</span>${eFlexDot(r.houseName || '-', true)}<span style="white-space:nowrap;">(ถ้ามี)</span>`,
          `<span style="white-space:nowrap;">บ้านเลขที่</span>${eFlexDot(r.regHouseNo)}<span style="white-space:nowrap;">หมู่ที่</span>${eFlexDot(r.regMoo || '-')}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">ซอย</span>${eFlexDot(r.regSoi || '-')}`,
          `<span style="white-space:nowrap;">ถนน</span>${eFlexDot(r.regRoad || '-')}<span style="white-space:nowrap;">ตำบล</span>${eFlexDot(r.regSubDistrict)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">อำเภอ</span>${eFlexDot(r.regDistrict)}`,
          `<span style="white-space:nowrap;">จังหวัด</span>${eFlexDot(r.regProvince)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">รหัสไปรษณีย์</span>${eFlexDot(r.regZipcode)}`,
          `<span style="white-space:nowrap;">โทรศัพท์บ้าน</span>${eFlexDot(ePhone(r.homePhone) || '-')}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">โทรศัพท์มือถือ</span>${eFlexDot(ePhone(r.phone))}`,
          `<span style="white-space:nowrap;">ระยะทางจากบ้านถึงโรงเรียน</span>${eFlexDot(r.distanceKm || '-')}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">กิโลเมตร (โดยประมาณ) พาหนะที่ใช้เดินทางมาโรงเรียนคือ</span>`,
          `${eFlexDot(r.transportMode || '-', true)}`
        )}

        ${row2Col(
          `<span>ค่าใช้จ่ายในการเดินทาง &nbsp;${eRadio(r.transportCostType !== 'เสียค่าเดินทาง')} ฟรี &nbsp;${eRadio(r.transportCostType === 'เสียค่าเดินทาง')} เสียค่าเดินทาง</span>`,
          `<span style="white-space:nowrap;">ค่าใช้จ่ายในการเดินทาง</span>${eFlexDot(r.transportCostType === 'เสียค่าเดินทาง' ? r.transportCostAmount : '-')}<span style="white-space:nowrap;">บาท</span>`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">ตำบลที่เกิดตามสูติบัตร</span>${eFlexDot(r.birthSubDistrict || '-')}`,
          `<span style="white-space:nowrap;">อำเภอที่เกิดตามสูติบัตร</span>${eFlexDot(r.birthDistrict || '-')}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">จังหวัดที่เกิดตามสูติบัตร</span>${eFlexDot(r.birthProvince || '-')}`,
          `<span style="white-space:nowrap;">โรงพยาบาลที่เกิดตามสูติบัตร</span>${eFlexDot(r.birthHospital || '-', true)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">จำนวนพี่น้องบิดามารดาเดียวกัน</span>${eFlexDot(r.siblingTotal ?? 0)}<span style="white-space:nowrap;">คน (ไม่นับตัวนักเรียน)</span>`,
          `<span style="white-space:nowrap;">พี่ชาย</span>${eFlexDot(r.siblingBrothers ?? 0)}<span style="white-space:nowrap;">คน &nbsp;พี่สาว</span>${eFlexDot(r.siblingSisters ?? 0)}<span style="white-space:nowrap;">คน</span>`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">น้องชาย</span>${eFlexDot(r.siblingYoungerBrothers ?? 0)}<span style="white-space:nowrap;">คน &nbsp;น้องสาว</span>${eFlexDot(r.siblingYoungerSisters ?? 0)}<span style="white-space:nowrap;">คน</span>`,
          `<span style="white-space:nowrap;">และเฉพาะที่อยู่โรงเรียนนี้</span>${eFlexDot(r.siblingInSchool ?? 0)}<span style="white-space:nowrap;">คน (ไม่นับตัวนักเรียน)</span>`
        )}

        ${row2Col(
          `<span>ขณะที่เรียนอยู่โรงเรียนภัทรญาณวิทยานักเรียนพักอาศัยอยู่กับ</span>`,
          `<span style="white-space:nowrap;">${eRadio(liveWith === 'บิดา-มารดา' || !liveWith)} บิดา-มารดา ${eRadio(liveWith === 'บิดา')} บิดา ${eRadio(liveWith === 'มารดา')} มารดา ${eRadio(liveWith === 'ญาติ')} ญาติ ${eRadio(liveWith === 'อื่นๆ')} อื่นๆ ระบุ</span>${eFlexDot(liveWith === 'อื่นๆ' ? r.liveWithOther : '')}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">ที่อยู่ปัจจุบันที่สามารถติดต่อได้สะดวก</span>${eFlexDot(curAddrLine1, true)}`,
          `${eFlexDot(curAddrLine2, true)}`
        )}

        ${row2Col(
          `<span style="white-space:nowrap;">เบอร์โทรศัพท์ผู้ปกครองที่สามารถติดต่อได้สะดวก</span>${eFlexDot(ePhone(r.guardianPhone))}`,
          `<span style="white-space:nowrap;">เกี่ยวข้องกับนักเรียนเป็น</span>${eFlexDot(r.guardianRel)}`
        )}
      </div>
    </div>
  `;

  // ================= แผ่นที่ 4: ใบมอบตัวนักเรียน ปีการศึกษา 2570 (หน้า 2/2 - จัดเรียง 3 บรรทัดต่อคน ไม่ตัดคำขาดครึ่ง) =================
  const flexLine = (innerHtml, extraStyle = '') => `
    <div style="display:flex; align-items:baseline; gap:6px; ${extraStyle}">
      ${innerHtml}
    </div>
  `;

  const page4 = `
    <div class="a4-sheet" style="padding:10mm 13mm; font-size:12.6px; line-height:1.54; color:#000;">
      <!-- ข้อมูลบิดา (3 บรรทัดเต็มแนวหน้ากระดาษ) -->
      <div style="display:flex; flex-direction:column; gap:2px;">
        ${flexLine(`
          <span style="white-space:nowrap;">ชื่อ - นามสกุลบิดา</span>
          ${eFlexDot(fatherFullName, true, 1.4)}
          <span style="white-space:nowrap;">ประกอบอาชีพ</span>
          ${eFlexDot(r.fatherJob || '-', false, 1)}
        `)}
        ${flexLine(`
          <span style="white-space:nowrap;">สถานที่ทำงาน</span>
          ${eFlexDot(r.fatherWorkplace || '-', true, 1)}
          <span style="white-space:nowrap;">รายได้เดือนละ</span>
          ${eDot(eFormatMoney(r.fatherIncome, '0'), 80)}
          <span style="white-space:nowrap;">บาท</span>
          <span style="white-space:nowrap;">หมู่เลือด</span>
          ${eDot(r.fatherBlood || '-', 50)}
        `)}
        ${flexLine(`
          <span style="white-space:nowrap;">เบอร์โทรศัพท์มือถือหรือโทรศัพท์บ้าน</span>
          ${eFlexDot(ePhone(r.fatherPhone) || '-', false, 1)}
          <span style="white-space:nowrap;">เลขประจำตัวประชาชน (13 หลัก)</span>
          ${eFlexDot(eFormatId(r.fatherIdCard) || '-', false, 1.15)}
        `)}
      </div>

      <!-- ข้อมูลมารดา (3 บรรทัดเต็มแนวหน้ากระดาษ) -->
      <div style="display:flex; flex-direction:column; gap:2px; margin-top:7px;">
        ${flexLine(`
          <span style="white-space:nowrap;">ชื่อ - นามสกุลมารดา</span>
          ${eFlexDot(motherFullName, true, 1.4)}
          <span style="white-space:nowrap;">ประกอบอาชีพ</span>
          ${eFlexDot(r.motherJob || '-', false, 1)}
        `)}
        ${flexLine(`
          <span style="white-space:nowrap;">สถานที่ทำงาน</span>
          ${eFlexDot(r.motherWorkplace || '-', true, 1)}
          <span style="white-space:nowrap;">รายได้เดือนละ</span>
          ${eDot(eFormatMoney(r.motherIncome, '0'), 80)}
          <span style="white-space:nowrap;">บาท</span>
          <span style="white-space:nowrap;">หมู่เลือด</span>
          ${eDot(r.motherBlood || '-', 50)}
        `)}
        ${flexLine(`
          <span style="white-space:nowrap;">เบอร์โทรศัพท์มือถือหรือโทรศัพท์บ้าน</span>
          ${eFlexDot(ePhone(r.motherPhone) || '-', false, 1)}
          <span style="white-space:nowrap;">เลขประจำตัวประชาชน (13 หลัก)</span>
          ${eFlexDot(eFormatId(r.motherIdCard) || '-', false, 1.15)}
        `)}
      </div>

      ${flexLine(`
        <span style="white-space:nowrap;">รายได้รวมของบิดา – มารดา</span>
        ${eDot(eFormatMoney(r.parentsTotalIncome, '0'), 120)}
        <span style="white-space:nowrap;">บาท/เดือน</span>
      `, 'margin-top:6px;')}

      <!-- กรณีผู้ปกครองมิใช่บิดา - มารดา (3 บรรทัดเต็มแนวหน้ากระดาษ) -->
      <div style="margin-top:8px; font-weight:700;">กรณีผู้ปกครองมิใช่บิดา – มารดา</div>
      <div style="display:flex; flex-direction:column; gap:2px;">
        ${flexLine(`
          <span style="white-space:nowrap;">ชื่อ - นามสกุลผู้ปกครอง</span>
          ${eFlexDot(isOtherGuardian ? guardianFullName : '', true, 1.4)}
          <span style="white-space:nowrap;">ประกอบอาชีพ</span>
          ${eFlexDot(isOtherGuardian ? r.guardianJob : '', false, 1)}
        `)}
        ${flexLine(`
          <span style="white-space:nowrap;">เกี่ยวข้องกับนักเรียนเป็น</span>
          ${eFlexDot(isOtherGuardian ? r.guardianRel : '', false, 1)}
          <span style="white-space:nowrap;">รายได้เดือนละ</span>
          ${eDot(isOtherGuardian ? eFormatMoney(r.guardianIncome, '') : '', 80)}
          <span style="white-space:nowrap;">บาท</span>
          <span style="white-space:nowrap;">หมู่เลือด</span>
          ${eDot(isOtherGuardian ? r.guardianBlood : '', 50)}
        `)}
        ${flexLine(`
          <span style="white-space:nowrap;">เบอร์โทรศัพท์มือถือหรือโทรศัพท์บ้าน</span>
          ${eFlexDot(isOtherGuardian ? ePhone(r.guardianPhone) : '', false, 1)}
          <span style="white-space:nowrap;">เลขประจำตัวประชาชน (13 หลัก)</span>
          ${eFlexDot(isOtherGuardian ? eFormatId(r.guardianIdCard) : '', false, 1.15)}
        `)}
      </div>

      <!-- สถานภาพ บิดา - มารดา -->
      <div style="margin-top:8px;">
        <div style="font-weight:700;">สถานภาพ บิดา – มารดา (ตอบได้มากกว่า 1 ข้อ)</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:2px 16px; padding-left:14px; line-height:1.62;">
          <div>${eChk(hasStatus('อยู่ด้วยกัน (มีทะเบียนสมรส)'))} อยู่ด้วยกัน (มีทะเบียนสมรส)</div>
          <div>${eChk(hasStatus('อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)'))} อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)</div>
          <div>${eChk(hasStatus('หย่าร้าง'))} หย่าร้าง</div>
          <div>${eChk(hasStatus('แยกกันอยู่'))} แยกกันอยู่</div>
          <div>${eChk(hasStatus('บิดาถึงแก่กรรม'))} บิดาถึงแก่กรรม</div>
          <div>${eChk(hasStatus('มารดาถึงแก่กรรม'))} มารดาถึงแก่กรรม</div>
          <div>${eChk(hasStatus('บิดาสมรสใหม่'))} บิดาสมรสใหม่</div>
          <div>${eChk(hasStatus('มารดาสมรสใหม่'))} มารดาสมรสใหม่</div>
          <div>${eChk(hasStatus('ไม่สามารถติดต่อได้'))} ไม่สามารถติดต่อได้</div>
          <div style="display:flex; align-items:baseline; gap:4px;">
            <span style="white-space:nowrap;">${eChk(hasStatus('อื่นๆ'))} อื่นๆ ระบุ</span>
            ${eFlexDot(r.parentsStatusOther || '', true)}
          </div>
        </div>
      </div>

      <!-- คำรับรองของผู้ปกครองในการมอบตัว -->
      <div style="margin-top:10px; text-indent:36px; text-align:left;">
        ข้าพเจ้าขอมอบนักเรียนเข้าศึกษาต่อระดับชั้นมัธยมศึกษาปีที่ ${eDot(levelDigit, 55)} ณ โรงเรียนภัทรญาณวิทยา ตั้งแต่วันนี้เป็นต้นไป ถ้านักเรียนในความปกครองของข้าพเจ้า ประพฤติผิดระเบียบของโรงเรียน ข้าพเจ้าขอมอบให้ทางโรงเรียนว่ากล่าวตักเตือนและลงโทษตามระเบียบของโรงเรียน ในกรณีที่นักเรียนในความปกครองของข้าพเจ้าได้กระทำให้ทรัพย์สินของโรงเรียนเสียหายในขณะที่อยู่โรงเรียน ข้าพเจ้าจะเป็นผู้รับผิดชอบ ชดใช้ค่าเสียหายให้ทั้งหมด
      </div>

      <div style="margin-top:8px; text-indent:36px; text-align:left;">
        ข้าพเจ้าขอให้คำรับรองว่า ข้าพเจ้าจะเป็นผู้ปกครองคอยตักเตือนนักเรียนในความปกครองของข้าพเจ้าให้หมั่นศึกษาเล่าเรียนและประพฤติตนตามคำสั่งสอนของครู ข้อบังคับระเบียบวินัยของโรงเรียนทุกประการ ทั้งจะเป็นผู้อุปถัมภ์ค่าเล่าเรียน วัสดุอุปกรณ์การเรียนที่จำเป็นต้องใช้ในการเรียน และดูแลเรื่องการแต่งกาย ทรงผมของนักเรียนให้ถูกต้องตามระเบียบและข้อบังคับของโรงเรียนนี้
      </div>

      <!-- ส่วนลงนามท้ายใบมอบตัว: จัดเรียงซ้อนลงมาทางฝั่งขวา 3 ชุด ตรงตามต้นฉบับเป๊ะ -->
      <div style="margin-top:18px; margin-left:34%; display:flex; flex-direction:column; gap:18px; line-height:1.5;">
        <div>
          <div>ลงชื่อ............................................................ผู้ปกครองนักเรียน</div>
          <div style="width:235px; text-align:center; padding-left:24px;">(${eEscape(guardianFullName) || '......................................................'})</div>
        </div>

        <div>
          <div>ลงชื่อ............................................................นักเรียนใหม่โรงเรียนภัทรญาณวิทยา</div>
          <div style="width:235px; text-align:center; padding-left:24px;">(${eEscape(fullName) || '......................................................'})</div>
        </div>

        <div>
          <div>ลงชื่อ............................................................ผู้อำนวยการโรงเรียนภัทรญาณวิทยา</div>
          <div style="width:235px; text-align:center; padding-left:24px;">(นางสาวภควรรณ ภัทรพงศ์กร)</div>
        </div>
      </div>
    </div>
  `;

  return page1 + page2 + page3 + page4;
}
