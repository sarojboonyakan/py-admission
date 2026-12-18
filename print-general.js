/**
 * เทมเพลตสั่งพิมพ์ใบสมัครเข้าศึกษาต่อระดับชั้น ม.1 และ ม.4 (ประเภททั่วไป / เงื่อนไขพิเศษ)
 * โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570 (ตรงตามต้นฉบับทั้ง 4 แบบใน 1 หน้า A4)
 */

function gEscape(val) {
  if (typeof pEsc === 'function') return pEsc(val);
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function gDot(val, minWidthPx = 65, alignLeft = false) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? gEscape(raw) : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function gFlexDot(val, alignLeft = false, minWidthPx = 45) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? gEscape(raw) : '&nbsp;';
  return `<span style="flex:1; border-bottom:1px dotted #000; padding:0 4px; text-align:${alignLeft ? 'left' : 'center'}; line-height:1.25; font-weight:500; min-width:${minWidthPx}px; white-space:nowrap;">${text}</span>`;
}

function gChk(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function gPhone(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function gCleanDistrict(d) {
  return String(d || '').replace(/^อำเภอ\s*/, '').trim();
}

function gFormatId(id, idType = '') {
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

function gSplitThaiBirthDate(isoDate) {
  if (!isoDate) return { day: '', month: '', year: '' };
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
    return {
      day: String(d),
      month: months[m - 1] || '',
      year: String(y < 2400 ? y + 543 : y)
    };
  }

  match = raw.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (match) {
    const d = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const y = parseInt(match[3], 10);
    return {
      day: String(d),
      month: months[m - 1] || '',
      year: String(y < 2400 ? y + 543 : y)
    };
  }

  return { day: '', month: '', year: '' };
}

function gSplitThaiCreatedDate(createdAt) {
  if (!createdAt) return { day: '', month: '', year: '2570' };
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const raw = String(createdAt).trim();

  // กรณี ISO timestamp ที่มีโซนเวลา ให้แปลงตามเวลาไทย (Asia/Bangkok)
  if (/T.*(Z|[+-]\d{2}:?\d{2})$/i.test(raw)) {
    const dt = new Date(raw);
    if (!isNaN(dt.getTime())) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Bangkok',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(dt).split('-');
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      return {
        day: String(d),
        month: months[m - 1] || '',
        year: String(y < 2400 ? y + 543 : y)
      };
    }
  }

  const parsed = gSplitThaiBirthDate(raw);
  return {
    day: parsed.day,
    month: parsed.month,
    year: parsed.year || '2570'
  };
}

function gNormalizePhotoUrl(r) {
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

function gBuildPhotoBox(r) {
  const photoUrl = gNormalizePhotoUrl(r);
  const baseStyle = 'border:1px solid #000; width:24mm; height:30mm; display:flex; align-items:center; justify-content:center; text-align:center; font-size:11px; line-height:1.25; overflow:hidden; background:#fff; flex-shrink:0; box-sizing:border-box;';

  if (!photoUrl) {
    return `<div style="${baseStyle}">ติดรูปถ่าย<br/>ขนาด 1 นิ้ว</div>`;
  }

  return `
    <div style="${baseStyle}">
      <img
        src="${gEscape(photoUrl)}"
        alt="รูปถ่ายผู้สมัคร"
        referrerpolicy="no-referrer"
        style="width:100%; height:100%; object-fit:cover; object-position:top center; display:block;"
        onerror="this.style.display='none'; if(this.nextElementSibling){this.nextElementSibling.style.display='flex';}"
      />
      <span style="display:none; width:100%; height:100%; align-items:center; justify-content:center; text-align:center;">ติดรูปถ่าย<br/>ขนาด 1 นิ้ว</span>
    </div>
  `;
}

function renderGeneralApplicationHTML(r) {
  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || 'M1_General';
  const subType = r.subType || (state.selectedMenu && state.selectedMenu.subType) || 'ทั่วไป';
  const isM4 = round.startsWith('M4');
  const isSpecial = subType === 'เงื่อนไขพิเศษ';

  const studentNameOnly = `${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();

  const bd = gSplitThaiBirthDate(r.birthDate);
  const created = gSplitThaiCreatedDate(r.createdAt);
  const pfx = String(r.prefix || '').trim();
  const isCreditBank = r.creditBank === 'ใช่' || r.creditBank === true;
  const m4SpecialPlan = String(r.plan1 || '').trim() || 'พหุศักยภาพ (อาหาร ดนตรี กีฬา ศิลปะ)';

  const regAddrLine = `
    <div style="display:flex; align-items:baseline; gap:3px; white-space:nowrap;">
      <span>ที่อยู่ตามทะเบียนบ้าน บ้านเลขที่</span>${gDot(r.regHouseNo || '', 40)}
      <span>หมู่ที่</span>${gDot(r.regMoo || '-', 22)}
      <span>ตำบล</span>${gFlexDot(r.regSubDistrict, false, 52)}
      <span>อำเภอ</span>${gFlexDot(gCleanDistrict(r.regDistrict), false, 52)}
      <span>จังหวัด</span>${gFlexDot(r.regProvince, false, 52)}
    </div>
  `;

  const curAddrLine = `
    <div style="display:flex; align-items:baseline; gap:3px; white-space:nowrap;">
      <span>ที่อยู่ที่ติดต่อได้สะดวก บ้านเลขที่</span>${gDot(r.curHouseNo || '', 40)}
      <span>หมู่ที่</span>${gDot(r.curMoo || '-', 22)}
      <span>ตำบล</span>${gFlexDot(r.curSubDistrict, false, 52)}
      <span>อำเภอ</span>${gFlexDot(gCleanDistrict(r.curDistrict), false, 52)}
      <span>จังหวัด</span>${gFlexDot(r.curProvince, false, 52)}
    </div>
  `;

  const levelHeading = isM4
    ? 'เข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 โรงเรียนภัทรญาณวิทยา <span style="white-space:nowrap;">ปีการศึกษา 2570</span>'
    : 'เข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 โรงเรียนภัทรญาณวิทยา <span style="white-space:nowrap;">ปีการศึกษา 2570</span>';

  const typeHeading = isSpecial ? 'ใบสมัคร (ประเภทเงื่อนไขพิเศษ)' : 'ใบสมัคร (ประเภททั่วไป)';

  return `
    <div class="a4-sheet" style="padding:9mm 12mm; font-size:12.6px; line-height:1.48; color:#000;">
      <!-- ส่วนหัวกระดาษ 3 คอลัมน์ -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <!-- กล่องซ้ายบน: สำหรับเจ้าหน้าที่ -->
        <div style="border:1px solid #000; padding:5px 8px; width:185px; font-size:11.8px; line-height:1.45; flex-shrink:0;">
          <div style="display:flex; justify-content:space-between; font-weight:700;">
            <span>ยื่นใบสมัคร</span>
            <span>สำหรับเจ้าหน้าที่</span>
          </div>
          <div>ลำดับเลขที่สมัคร ${gDot(r.officialNo || '', 72)}</div>
          <div>วันที่ 17 - 21 มีนาคม 2570</div>
          <div>ที่โรงเรียนภัทรญาณวิทยา</div>
        </div>

        <!-- ตรงกลาง: ตราโรงเรียน + ชื่อแบบฟอร์ม -->
        <div style="text-align:center; flex:1; padding-top:1px;">
          <img
            src="logo.png"
            onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
            style="width:52px; height:52px; object-fit:contain; margin:0 auto 2px auto; display:block; flex-shrink:0;"
          />
          <div style="font-size:15.5px; font-weight:700; line-height:1.28;">โรงเรียนภัทรญาณวิทยา</div>
          <div style="font-size:14.5px; font-weight:700; line-height:1.28;">${typeHeading}</div>
          <div style="font-size:13px; font-weight:700; line-height:1.32;">${levelHeading}</div>
        </div>

        <!-- ขวาบน: ลำดับกรอกใบสมัคร + กรอบรูปถ่าย 1 นิ้ว -->
        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">
          <div style="font-size:12px;">
            ลำดับกรอกใบสมัคร ${gDot(r.appNo || '', 45)}
          </div>
          ${gBuildPhotoBox(r)}
        </div>
      </div>

      <!-- แถบข้อมูลนักเรียน (เขตพื้นที่บริการ / ม.3 เดิม) -->
      <div style="margin-top:6px; padding:4px 8px; border:1px solid #000; background:#f8fafc; font-size:12.4px;">
        <strong>ข้อมูลนักเรียน</strong>
        ${!isM4 ? `
          &nbsp;&nbsp;&nbsp;${gChk(r.serviceArea === 'IN_AREA')} อยู่ในเขตพื้นที่บริการของโรงเรียน
          &nbsp;&nbsp;&nbsp;&nbsp;${gChk(r.serviceArea !== 'IN_AREA')} อยู่นอกเขตพื้นที่บริการของโรงเรียน
        ` : `
          &nbsp;&nbsp;&nbsp;${gChk(r.studentType === 'M3_OLD')} นร. ม.3 เดิมจบ ปี 69 เลขประจำตัว ${gDot(r.studentType === 'M3_OLD' ? r.oldStudentId : '', 75)}
          &nbsp;&nbsp;&nbsp;${gChk(r.studentType !== 'M3_OLD')} นอกเขตพื้นที่บริการของโรงเรียน (เด็กใหม่)
        `}
      </div>

      <!-- วันที่เขียนใบสมัคร (ดึงจาก createdAt) -->
      <div style="text-align:right; margin-top:5px; margin-bottom:4px; padding-right:10px;">
        วันที่ ${gDot(created.day, 38)} เดือน ${gDot(created.month, 85)} พ.ศ. ${gDot(created.year, 45)}
      </div>

      <!-- ข้อ 1 ข้อมูลส่วนตัวและผู้ปกครอง -->
      <div style="line-height:1.58;">
        <div>
          1. ชื่อ-นามสกุล นักเรียน
          ${!isM4 && !isSpecial ? `
            &nbsp;${gChk(pfx === 'ด.ช.' || pfx === 'เด็กชาย')} ด.ช.
            &nbsp;${gChk(pfx === 'ด.ญ.' || pfx === 'เด็กหญิง')} ด.ญ.
          ` : `
            &nbsp;${gChk(pfx === 'ด.ช.' || pfx === 'เด็กชาย')} ด.ช.
            &nbsp;${gChk(pfx === 'ด.ญ.' || pfx === 'เด็กหญิง')} ด.ญ.
            &nbsp;${gChk(pfx === 'นาย')} นาย
            &nbsp;${gChk(pfx === 'นางสาว')} นางสาว
          `}
          &nbsp;${gDot(studentNameOnly, !isM4 && !isSpecial ? 355 : 275, true)}
        </div>

        <div>
          เลขประจำตัวประชาชน / รหัส G ${gDot(gFormatId(r.idNumber, r.idType), 195)}
          &nbsp;&nbsp;โทรศัพท์ ${gDot(gPhone(r.phone), 160)}
        </div>

        <div>
          เกิดวันที่ ${gDot(bd.day, 45)} เดือน ${gDot(bd.month, 110)} พ.ศ. ${gDot(bd.year, 60)}
          &nbsp;&nbsp;อายุ ${gDot(r.age, 45)} ปี
        </div>

        <div>
          ชื่อ-นามสกุล บิดา ${gDot(fatherFullName, 245, true)}
          &nbsp;เลขประจำตัวประชาชน ${gDot(gFormatId(r.fatherIdCard), 170)}
        </div>

        <div>
          ชื่อ-นามสกุล มารดา ${gDot(motherFullName, 240, true)}
          &nbsp;เลขประจำตัวประชาชน ${gDot(gFormatId(r.motherIdCard), 170)}
        </div>

        <div>
          ชื่อ-นามสกุล ผู้ปกครอง ${gDot(guardianFullName, 230, true)}
          &nbsp;เลขประจำตัวประชาชน ${gDot(gFormatId(r.guardianIdCard), 170)}
        </div>

        <div>
          ความสัมพันธ์กับนักเรียน ${gDot(r.guardianRel, 165)}
          &nbsp;&nbsp;โทรศัพท์ ${gDot(gPhone(r.guardianPhone), 195)}
        </div>

        ${regAddrLine}

        ${curAddrLine}

        <div>
          กำลังศึกษาหรือจบชั้น${isM4 ? 'มัธยมศึกษาปีที่ 3' : 'ประถมศึกษาปีที่ 6'}
          จากโรงเรียน ${gDot(r.oldSchool, 240, true)}
          จังหวัด ${gDot(r.oldSchoolProvince, 125)}
        </div>
      </div>

      <!-- ส่วนข้อความสมัคร ผลการเรียน และเลือกแผนการเรียน -->
      <div style="margin-top:6px; line-height:1.54;">
        ${!isM4 ? `
          <div style="text-indent:28px;">
            ข้าพเจ้าขอสมัครเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570
          </div>
          ${!isSpecial ? `
            <div>โดยเลือกแผนการเรียน ดังนี้</div>
            <div style="padding-left:28px; display:flex; flex-direction:column; gap:2px;">
              <div>${gChk(Boolean(r.plan1))} อันดับที่ 1 แผนการเรียน ${gDot(r.plan1 || '', 240, true)}</div>
              <div>${gChk(Boolean(r.plan2))} อันดับที่ 2 แผนการเรียน ${gDot(r.plan2 || '', 240, true)}</div>
            </div>
            <div style="text-indent:28px; margin-top:3px;">
              2. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 ปีการศึกษา 2570 ทุกประการ
            </div>
          ` : `
            <div>โดยเลือกแผนการเรียน ดังนี้</div>
            <div style="padding-left:28px;">
              ${gChk(Boolean(r.plan1))} อันดับที่ 1 แผนการเรียน ${gDot(r.plan1 || '', 260, true)}
            </div>
            <div style="margin-top:2px;">
              โดยสมัครประเภทเงื่อนไขพิเศษ ตามหลักเกณฑ์ข้อที่ (2) นักเรียนที่เป็นผู้ยากไร้ และด้อยโอกาส โดยเป็นนักเรียนที่มีความบกพร่อง ทางด้าน ${gDot(r.disabilityType || '', 245, true)}
            </div>
            <div style="text-indent:28px; margin-top:2px;">
              2. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 1 ปีการศึกษา 2570 ประเภทเงื่อนไขพิเศษ ทุกประการ
            </div>
          `}
        ` : `
          <div style="text-indent:28px;">
            ข้าพเจ้าขอสมัครเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570 โดยมีผลการเรียนเฉลี่ยสะสม (GPA) 5 ภาคเรียน เท่ากับ ${gDot(r.gpa5, 45)}
            วิทย์ ${gDot(r.gpaSci, 45)} คณิต ${gDot(r.gpaMath, 45)} ภาษาต่างประเทศ ${gDot(r.gpaEng, 45)}
          </div>
          ${!isSpecial ? `
            <div>โดยเลือกแผนการเรียน ดังนี้</div>
            <div style="padding-left:28px; display:flex; flex-direction:column; gap:1px; line-height:1.44;">
              <div>${gChk(Boolean(r.plan1))} อันดับที่ 1 แผนการเรียน ${gDot(r.plan1 || '', 340, true)}</div>
              <div>${gChk(Boolean(r.plan2))} อันดับที่ 2 แผนการเรียน ${gDot(r.plan2 || '', 340, true)}</div>
              <div>${gChk(Boolean(r.plan3))} อันดับที่ 3 แผนการเรียน ${gDot(r.plan3 || '', 340, true)}</div>
              <div>${gChk(Boolean(r.plan4))} อันดับที่ 4 แผนการเรียน ${gDot(r.plan4 || '', 340, true)}</div>
              <div>${gChk(Boolean(r.plan5))} อันดับที่ 5 แผนการเรียน ${gDot(r.plan5 || '', 340, true)}</div>
            </div>
            <div style="text-indent:28px; margin-top:3px;">
              ${gChk(isCreditBank)} 2. ขอสมัครเข้าร่วมโครงการธนาคารหน่วยกิต (เครดิตแบงก์)
            </div>
            <div style="text-indent:28px;">
              3. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2570 ทุกประการ
            </div>
          ` : `
            <div>โดยเลือกแผนการเรียน ดังนี้</div>
            <div style="padding-left:28px; display:flex; flex-direction:column; gap:2px;">
              <div>${gChk(Boolean(m4SpecialPlan))} อันดับที่ 1 แผนการเรียน ${gDot(m4SpecialPlan, 340, true)}</div>
            </div>
            <div style="margin-top:2px;">
              โดยสมัครประเภทเงื่อนไขพิเศษ ตามหลักเกณฑ์ข้อที่ (2) นักเรียนที่เป็นผู้ยากไร้ และด้อยโอกาส โดยเป็นนักเรียนที่มีความบกพร่อง ทางด้าน ${gDot(r.disabilityType || '', 245, true)}
            </div>
            <div style="text-indent:28px; margin-top:2px;">
              2. ข้าพเจ้ามีคุณสมบัติครบถ้วนตามประกาศของโรงเรียนภัทรญาณวิทยา เรื่อง การรับนักเรียนเข้าศึกษาต่อชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2570 ประเภทเงื่อนไขพิเศษ ทุกประการ
            </div>
          `}
        `}
      </div>

      <!-- รายการเอกสารและหลักฐานประกอบการสมัคร 3 คอลัมน์ -->
      <div style="margin-top:6px; border-top:1px solid #000; padding-top:5px;">
        <div style="font-weight:700; margin-bottom:3px;">ข้าพเจ้าได้เสนอเอกสารและหลักฐานประกอบการสมัคร ดังนี้</div>

        <div style="display:grid; grid-template-columns:1.45fr 1fr 1.05fr; gap:8px; font-size:12px; line-height:1.48;">
          <!-- คอลัมน์ซ้าย: ปพ.1 / สูติบัตร / รูปถ่าย -->
          <div>
            ${!isM4 ? `
              <div style="font-weight:600;">มีอย่างใดอย่างหนึ่ง</div>
              <div><span class="chk-box">&nbsp;</span> สำเนาใบ ปพ.1 : ป (ฉบับจบ ป.6)</div>
              <div><span class="chk-box">&nbsp;</span> ใบรับรอง ปพ.7 แสดงว่ากำลังศึกษาอยู่ ป.6</div>
            ` : `
              <div style="font-weight:600;">สำเนาใบ ปพ.1 : บ (มีอย่างใดอย่างหนึ่ง)</div>
              <div><span class="chk-box">&nbsp;</span> ฉบับจบ ชั้น ม. 3</div>
              <div><span class="chk-box">&nbsp;</span> ฉบับ 5 ภาคเรียน (กำลังศึกษา ชั้น ม. 3)</div>
            `}
            <div><span class="chk-box">&nbsp;</span> สำเนาใบสูติบัตรของนักเรียน</div>
            <div><span class="chk-box">&nbsp;</span> รูปถ่าย ขนาด 1 นิ้ว จำนวน 3 รูป</div>
            ${isSpecial ? `<div><span class="chk-box">&nbsp;</span> ใบรับรองแพทย์ระบุความบกพร่อง</div>` : ''}
            <div><span class="chk-box">&nbsp;</span> อื่น ๆ (เอกสารที่ส่งมาเพิ่มเติม) ....................</div>
          </div>

          <!-- คอลัมน์กลาง: สำเนาทะเบียนบ้าน -->
          <div>
            <div style="font-weight:600;">สำเนาทะเบียนบ้านของ</div>
            <div><span class="chk-box">&nbsp;</span> นักเรียน</div>
            <div><span class="chk-box">&nbsp;</span> บิดาผู้ให้กำเนิด</div>
            <div><span class="chk-box">&nbsp;</span> มารดาผู้ให้กำเนิด</div>
          </div>

          <!-- คอลัมน์ขวา: สำเนาบัตรประจำตัวประชาชน -->
          <div>
            <div style="font-weight:600;">สำเนาบัตรประจำตัวประชาชนของ</div>
            <div><span class="chk-box">&nbsp;</span> นักเรียน</div>
            <div><span class="chk-box">&nbsp;</span> บิดาผู้ให้กำเนิด</div>
            <div><span class="chk-box">&nbsp;</span> มารดาผู้ให้กำเนิด</div>
          </div>
        </div>

        <!-- ส่วนลงนาม ผู้สมัคร และ ผู้ตรวจหลักฐาน -->
        <div style="display:flex; justify-content:space-around; text-align:center; margin-top:14px; font-size:12.4px;">
          <div>
            <div>(ลงชื่อ) .................................................... ผู้สมัคร</div>
            <div>(${gEscape(fullName) || '....................................................'})</div>
          </div>
          <div>
            <div>(ลงชื่อ) .................................................... ผู้ตรวจหลักฐาน</div>
            <div>............ / ............ / ............</div>
          </div>
        </div>

        <!-- หมายเหตุท้ายหน้า -->
        <div style="margin-top:8px; font-size:12px;">
          <strong>หมายเหตุ</strong> ................................................................................................................................................................................
        </div>
      </div>
    </div>
  `;
}
