/**
- ระบบสั่งพิมพ์เอกสารขนาด A4 (ใบสมัครทั่วไป/เงื่อนไขพิเศษ, บัตรประจำตัวสอบ, เอกสารมอบตัว 3 แผ่น)
- โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570
- อัปเดต: รองรับรหัส G, แสดงรูปถ่ายผู้สมัคร (pPhotoBox), ย่อ/ขยายพรีวิว A4 พอดีจอมือถือ,
-         ป้องกันอักขระ HTML เพี้ยน, วันที่กรอกใบสมัครอิง createdAt (วัน-เดือนไทยเต็ม-ปี พ.ศ.)
 */

function openPrintPreview(docType) {
  const r = state.currentRecordForPrint || state.existingRecord;
  if (!r) {
    alert('ไม่พบข้อมูลผู้สมัครสำหรับสั่งพิมพ์ กรุณาตรวจสอบข้อมูลอีกครั้ง');
    return;
  }

  const target = document.getElementById('a4-render-target');
  if (!target) return;

  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || '';
  let html = '';
  if (docType === 'application') {
    const isQuota = round === 'M4_Quota';
    if (isQuota && typeof renderM4QuotaApplicationHTML === 'function') {
      html = renderM4QuotaApplicationHTML(r);
    } else {
      html = renderGeneralApplicationHTML(r);
    }
  } else if (docType === 'examCard') {
    html = renderExamCardHTML(r);
  } else if (docType === 'enrollment') {
    html = renderEnrollmentSetHTML(r);
  }

  const btnMap = {
    application: 'btn-preview-app',
    examCard: 'btn-preview-card',
    enrollment: 'btn-preview-enroll'
  };
  Object.keys(btnMap).forEach(k => {
    const btn = document.getElementById(btnMap[k]);
    if (!btn) return;
    if (k === docType) {
      btn.classList.add('ring-2', 'ring-white', 'ring-offset-1', 'ring-offset-slate-900');
    } else {
      btn.classList.remove('ring-2', 'ring-white', 'ring-offset-1', 'ring-offset-slate-900');
    }
  });

  if (typeof resetPrintPreviewZoom === 'function') {
    resetPrintPreviewZoom();
  }

  target.innerHTML = html;
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('print-wrapper').classList.remove('hidden');

  if (typeof applyPrintPreviewScale === 'function') {
    applyPrintPreviewScale();
    requestAnimationFrame(() => applyPrintPreviewScale());
    setTimeout(() => applyPrintPreviewScale(), 180);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closePrintPreview() {
  if (typeof resetPrintPreviewZoom === 'function') {
    resetPrintPreviewZoom();
  }
  document.getElementById('print-wrapper').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= ฟังก์ชันช่วยจัดรูปแบบเอกสาร =================

function pEsc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pDot(val, minWidthPx = 85, alignLeft = false) {
  const raw = (val !== undefined && val !== null) ? String(val).trim() : '';
  const text = raw !== '' ? pEsc(raw) : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function pChk(checked) {
  return `<span class="chk-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

function pPhone(p) {
  const digits = String(p || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 9 && /^[689]/.test(digits)) return '0' + digits;
  if (digits.length === 8 && /^[23457]/.test(digits)) return '0' + digits;
  return digits;
}

function pMoney(val) {
  const num = Number(String(val ?? '').replace(/,/g, '').trim());
  if (!isFinite(num) || num === 0) return '0';
  return num.toLocaleString('th-TH');
}

function pFormatId(id, idType = '') {
  const raw = String(id || '').trim();
  if (!raw) return '';
  if (idType === 'PASSPORT') return raw;

  const upper = raw.toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (/^G\d{12}$/.test(upper)) {
    return upper;
  }
  if (/^\d{10,12}$/.test(upper)) {
    const padded = upper.padStart(13, '0');
    return `${padded[0]}-${padded.slice(1, 5)}-${padded.slice(5, 10)}-${padded.slice(10, 12)}-${padded[12]}`;
  }
  if (upper.length === 13 && /^\d+$/.test(upper)) {
    return `${upper[0]}-${upper.slice(1, 5)}-${upper.slice(5, 10)}-${upper.slice(10, 12)}-${upper[12]}`;
  }
  return raw;
}

function pThaiDate(isoDate) {
  if (!isoDate) return '';
  const datePart = String(isoDate).trim().split(/[T\s]/)[0];
  const parts = datePart.split('-');
  if (parts.length !== 3) return String(isoDate).trim();
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  if (isNaN(y) || isNaN(m) || isNaN(d) || m < 1 || m > 12) return String(isoDate).trim();
  const thaiYear = y < 2400 ? y + 543 : y;
  return `${d} ${months[m - 1] || ''} ${thaiYear}`;
}

function pThaiDateParts(isoDate) {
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
  if (isNaN(y) || isNaN(m) || isNaN(d) || m < 1 || m > 12) {
    return { day: '', month: '', year: '' };
  }
  const thaiYear = y < 2400 ? y + 543 : y;
  return {
    day: String(d),
    month: months[m - 1] || '',
    year: String(thaiYear)
  };
}

function pResolvePhotoSrc(url) {
  if (typeof resolvePhotoDisplayUrl === 'function') {
    return resolvePhotoDisplayUrl(url);
  }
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

function pPhotoBox(r, widthMm = 25, heightMm = 32, fallbackHtml = 'ติดรูปถ่าย<br/>1.5 นิ้ว<br/>(ไม่เกิน 6 เดือน)') {
  const src = pResolvePhotoSrc(r && r.photoUrl);
  const isSafeUrl = src && (src.startsWith('data:image/') || src.startsWith('https://') || src.startsWith('http://'));
  const boxStyle = `width:${widthMm}mm; height:${heightMm}mm; border:1px solid #000; display:flex; align-items:center; justify-content:center; text-align:center; font-size:10.5px; line-height:1.22; flex-shrink:0; overflow:hidden; background:#fff; box-sizing:border-box;`;

  if (isSafeUrl) {
    return `
      <div style="${boxStyle}">
        <img
          src="${pEsc(src)}"
          alt="รูปถ่ายผู้สมัคร"
          referrerpolicy="no-referrer"
          style="width:100%; height:100%; object-fit:cover; object-position:top center; display:block;"
          onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';"
        />
        <div style="display:none; width:100%; height:100%; align-items:center; justify-content:center; text-align:center; padding:2px; font-size:10.5px; line-height:1.22;">
          ${fallbackHtml}
        </div>
      </div>
    `;
  }

  return `<div style="${boxStyle}">${fallbackHtml}</div>`;
}

function getLevelLabel(r) {
  const round = (r && r.round) || (state.selectedMenu && state.selectedMenu.key) || '';
  return round.startsWith('M4') ? 'มัธยมศึกษาปีที่ 4' : 'มัธยมศึกษาปีที่ 1';
}

function getRoundDisplayTitle(r) {
  const round = (r && r.round) || (state.selectedMenu && state.selectedMenu.key) || '';
  const subType = (r && r.subType) || (state.selectedMenu && state.selectedMenu.subType) || '';
  if (round === 'M4_Quota') return 'ระดับชั้นมัธยมศึกษาปีที่ 4 (รอบโควตา นักเรียน ม.3 เดิม)';
  if (round === 'M4_General') return `ระดับชั้นมัธยมศึกษาปีที่ 4 (ประเภท${pEsc(subType || 'ทั่วไป')})`;
  return `ระดับชั้นมัธยมศึกษาปีที่ 1 (ประเภท${pEsc(subType || 'ทั่วไป')})`;
}

// ================= 1. ใบสมัคร ม.1 และ ม.4 (ทั่วไป / เงื่อนไขพิเศษ) =================

function renderGeneralApplicationHTML(r) {
  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || '';
  const isM4 = round.startsWith('M4');
  const isSpecial = r.subType === 'เงื่อนไขพิเศษ';
  const applyDate = pThaiDateParts(r.createdAt);
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();

  const planList = isM4
    ? (isSpecial ? [r.plan1, r.plan2] : [r.plan1, r.plan2, r.plan3, r.plan4, r.plan5])
    : (isSpecial ? [r.plan1] : [r.plan1, r.plan2]);

  return `
    <div class="a4-sheet" style="font-size:12.8px; line-height:1.42; position:relative;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
        <div style="font-size:11.5px; color:#334155;">
          <div><strong>ประเภทการสมัคร:</strong> ${getRoundDisplayTitle(r)}</div>
          <div><strong>ลำดับกรอกออนไลน์ที่:</strong> ${pDot(r.appNo, 50)}</div>
        </div>
        <table class="a4-table" style="width:auto; font-size:11.5px;">
          <tr>
            <td style="padding:2px 8px; background:#f8fafc;"><strong>เลขประจำตัวผู้สมัคร (จนท.)</strong></td>
            <td style="padding:2px 10px; min-width:90px; text-align:center; font-weight:bold;">${r.officialNo ? pEsc(r.officialNo) : '&nbsp;'}</td>
          </tr>
          <tr>
            <td style="padding:2px 8px; background:#f8fafc;"><strong>ห้องสอบ / เลขที่นั่งสอบ</strong></td>
            <td style="padding:2px 10px; text-align:center;">${r.examRoom ? `${pEsc(r.examRoom)} / ${pEsc(r.examSeatNo || '-')}` : '&nbsp;'}</td>
          </tr>
        </table>
      </div>

      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; border-bottom:2px solid #000; padding-bottom:6px; margin-bottom:6px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:60px; height:60px; object-fit:contain; flex-shrink:0;"
        />
        <div style="text-align:center; flex:1;">
          <div style="font-size:15.5px; font-weight:700;">ใบสมัครเข้าศึกษาต่อ${getRoundDisplayTitle(r)}</div>
          <div style="font-size:14px; font-weight:700;">โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
          <div style="font-size:12.5px; font-weight:600;">สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานครปฐม ประจำปีการศึกษา 2570</div>
        </div>
        ${pPhotoBox(r, 25, 32, 'ติดรูปถ่าย<br/>1.5 นิ้ว<br/>(ไม่เกิน 6 เดือน)')}
      </div>

      <div style="text-align:right; font-size:12.5px; margin-bottom:4px;">
        วันที่ ${pDot(applyDate.day, 38)} เดือน ${pDot(applyDate.month, 95)} พ.ศ. ${pDot(applyDate.year, 52)}
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:2px 8px; margin-bottom:5px;">
1. ข้อมูลส่วนตัวผู้สมัคร
      </div>
      <div style="padding:0 4px; margin-bottom:6px;">
        <div>
          ชื่อ - นามสกุล ${pDot(fullName, 240, true)}
          ชื่อเล่น ${pDot(r.nickName || '-', 65)}
          เพศ ${pDot(r.gender, 50)}
          หมู่เลือด ${pDot(r.bloodGroup || '-', 40)}
        </div>
        <div style="margin-top:3px;">
          เลขประจำตัวประชาชน / รหัส G / Passport ${pDot(pFormatId(r.idNumber, r.idType), 165)}
          เกิดวันที่ ${pDot(pThaiDate(r.birthDate), 130)}
          อายุ ${pDot(r.age, 32)} ปี
        </div>
        <div style="margin-top:3px;">
          เชื้อชาติ ${pDot(r.race, 70)}
          สัญชาติ ${pDot(r.nationality, 70)}
          ศาสนา ${pDot(r.religion, 70)}
          เบอร์มือถือผู้สมัคร ${pDot(pPhone(r.phone), 115)}
          ความสามารถพิเศษ ${pDot(r.specialSkill || '-', 120, true)}
        </div>
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:2px 8px; margin-bottom:5px;">
2. ข้อมูลการศึกษาเดิมและประเภทเขตพื้นที่บริการ
      </div>
      <div style="padding:0 4px; margin-bottom:6px;">
        <div>
          สำเร็จการศึกษาชั้น ${isM4 ? 'มัธยมศึกษาปีที่ 3' : 'ประถมศึกษาปีที่ 6'} จากโรงเรียน ${pDot(r.oldSchool, 235, true)}
          จังหวัด ${pDot(r.oldSchoolProvince, 115)}
        </div>
        ${!isM4 ? `
          <div style="margin-top:3px;">
            <strong>ประเภทเขตพื้นที่บริการ:</strong>
            &nbsp;&nbsp;${pChk(r.serviceArea === 'IN_AREA')} นักเรียนในเขตพื้นที่บริการ
            &nbsp;&nbsp;&nbsp;&nbsp;${pChk(r.serviceArea !== 'IN_AREA')} นักเรียนนอกเขตพื้นที่บริการ
          </div>
        ` : `
          <div style="margin-top:3px;">
            <strong>ผลการเรียนเฉลี่ย 5 ภาคเรียน:</strong>
            GPAX รวม ${pDot(r.gpa5, 50)}
            วิทย์ฯ ${pDot(r.gpaSci, 50)}
            คณิตฯ ${pDot(r.gpaMath, 50)}
            ภาษาต่างประเทศ ${pDot(r.gpaEng, 50)}
          </div>
        `}
        ${isSpecial ? `
          <div style="margin-top:3px;">
            <strong>ประเภทเงื่อนไขพิเศษ:</strong> ${pDot(r.disabilityType, 320, true)}
          </div>
        ` : ''}
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:2px 8px; margin-bottom:5px;">
3. แผนการเรียนที่ประสงค์สมัครเข้าศึกษาต่อ
      </div>
      <div style="padding:0 4px; margin-bottom:6px;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:3px 14px;">
          ${planList.map((p, idx) => `
            <div><strong>อันดับที่ ${idx + 1}:</strong> ${pDot(p || '-', 210, true)}</div>
          `).join('')}
        </div>
        ${isM4 && !isSpecial ? `
          <div style="margin-top:3px;">
            <strong>ธนาคารหน่วยกิต (Credit Bank):</strong>
            ${pChk(r.creditBank === 'ใช่')} ประสงค์เข้าร่วม &nbsp;&nbsp; ${pChk(r.creditBank !== 'ใช่')} ไม่ประสงค์เข้าร่วม
          </div>
        ` : ''}
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:2px 8px; margin-bottom:5px;">
4. ที่อยู่ตามทะเบียนบ้าน และที่อยู่ปัจจุบัน
      </div>
      <div style="padding:0 4px; margin-bottom:6px;">
        <div>
          <strong>ทะเบียนบ้าน:</strong> เลขที่ ${pDot(r.regHouseNo, 55)} หมู่ ${pDot(r.regMoo, 35)} ซอย ${pDot(r.regSoi || '-', 65)} ถนน ${pDot(r.regRoad || '-', 75)}
          ต.${pDot(r.regSubDistrict, 85)} อ.${pDot(r.regDistrict, 85)} จ.${pDot(r.regProvince, 85)} ${pDot(r.regZipcode, 50)}
        </div>
        <div style="margin-top:3px;">
          <strong>ที่อยู่ปัจจุบัน:</strong> เลขที่ ${pDot(r.curHouseNo, 55)} หมู่ ${pDot(r.curMoo, 35)} ซอย ${pDot(r.curSoi || '-', 65)} ถนน ${pDot(r.curRoad || '-', 75)}
          ต.${pDot(r.curSubDistrict, 85)} อ.${pDot(r.curDistrict, 85)} จ.${pDot(r.curProvince, 85)} ${pDot(r.curZipcode, 50)}
        </div>
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:2px 8px; margin-bottom:5px;">
5. ข้อมูลบิดา มารดา และผู้ปกครอง
      </div>
      <div style="padding:0 4px; margin-bottom:6px;">
        <div>
          <strong>บิดา:</strong> ${pDot(fatherFullName, 200, true)} อาชีพ ${pDot(r.fatherJob || '-', 120)} โทร ${pDot(pPhone(r.fatherPhone) || '-', 105)}
        </div>
        <div style="margin-top:3px;">
          <strong>มารดา:</strong> ${pDot(motherFullName, 195, true)} อาชีพ ${pDot(r.motherJob || '-', 120)} โทร ${pDot(pPhone(r.motherPhone) || '-', 105)}
        </div>
        <div style="margin-top:3px;">
          <strong>ผู้ปกครอง:</strong> ${pDot(guardianFullName, 190, true)} เกี่ยวข้องเป็น ${pDot(r.guardianRel, 75)} โทร ${pDot(pPhone(r.guardianPhone), 105)}
        </div>
      </div>

      <div style="border:1px solid #000; padding:7px 10px; margin-bottom:6px;">
        <div style="font-size:12px;">
          ข้าพเจ้าขอรับรองว่าข้อความข้างต้นเป็นความจริงทุกประการ หากตรวจสอบพบว่าขาดคุณสมบัติตามประกาศรับสมัคร ยินยอมให้ถือว่าการสมัครเป็นโมฆะ
        </div>
        <div style="display:flex; justify-content:space-around; text-align:center; margin-top:12px;">
          <div>
            <div>ลงชื่อ .................................................... ผู้สมัคร</div>
            <div>(${pEsc(fullName)})</div>
          </div>
          <div>
            <div>ลงชื่อ .................................................... ผู้ปกครอง</div>
            <div>(${pEsc(guardianFullName)})</div>
          </div>
        </div>
      </div>

      <div style="border:1px solid #000; padding:7px 10px; background:#fafafa;">
        <div style="font-weight:700; margin-bottom:4px;">สำหรับเจ้าหน้าที่รับสมัคร:</div>
        <div style="font-size:12px;">
          <span class="chk-box">&nbsp;</span> ใบสมัครติดรูปถ่าย &nbsp;&nbsp;
          <span class="chk-box">&nbsp;</span> สำเนา ปพ.1 / ใบรับรอง &nbsp;&nbsp;
          <span class="chk-box">&nbsp;</span> สำเนาทะเบียนบ้าน &nbsp;&nbsp;
          <span class="chk-box">&nbsp;</span> สำเนาบัตรประชาชน
          ${isSpecial ? '&nbsp;&nbsp;<span class="chk-box">&nbsp;</span> บัตรคนพิการ/ใบรับรองแพทย์' : ''}
        </div>
        <div style="display:flex; justify-content:space-between; margin-top:12px; font-size:12px;">
          <div>ผลการตรวจ: <span class="chk-box">&nbsp;</span> ผ่าน &nbsp; <span class="chk-box">&nbsp;</span> ไม่ผ่าน .....................</div>
          <div>ลงชื่อ .................................................... เจ้าหน้าที่รับสมัคร (วันที่ ......./......./2570)</div>
        </div>
      </div>
    </div>
  `;
}

// ================= 2. บัตรประจำตัวผู้เข้าสอบ (A4 แผ่นเดียว 2 ส่วน) =================

function renderExamCardHTML(r) {
  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || '';
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const cfg = (state.config && state.config[round]) || {};
  const examDateText = cfg.examDate || 'ตามกำหนดการประกาศรับสมัคร ปีการศึกษา 2570';

  const cardBlock = (partLabel, noteText) => `
    <div style="border:1.5px solid #000; padding:12px 14px; position:relative;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #000; padding-bottom:8px; margin-bottom:10px; gap:10px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <img
            src="logo.png"
            onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
            style="width:54px; height:54px; object-fit:contain; flex-shrink:0;"
          />
          <div>
            <div style="font-size:16px; font-weight:700;">บัตรประจำตัวผู้เข้าสอบคัดเลือก ปีการศึกษา 2570</div>
            <div style="font-size:14px; font-weight:600;">โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
            <div style="font-size:12.5px; color:#be185d; font-weight:700;">${getRoundDisplayTitle(r)}</div>
          </div>
        </div>
        <div style="text-align:right; flex-shrink:0;">
          <span style="display:inline-block; border:1px solid #000; padding:2px 8px; font-size:11.5px; font-weight:700; background:#f1f5f9;">
            ${partLabel}
          </span>
          <div style="font-size:12px; margin-top:4px;">ลำดับออนไลน์: <strong>${pEsc(r.appNo || '-')}</strong></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; gap:14px;">
        <div style="flex:1; font-size:13.2px; line-height:1.55;">
          <div>
            <strong>เลขประจำตัวผู้เข้าสอบ:</strong> ${pDot(r.officialNo || '', 120)}
            &nbsp;&nbsp;<strong>ห้องสอบที่:</strong> ${pDot(r.examRoom || '', 65)}
            &nbsp;&nbsp;<strong>เลขที่นั่งสอบ:</strong> ${pDot(r.examSeatNo || '', 65)}
          </div>
          <div style="margin-top:4px;">
            <strong>ชื่อ - นามสกุล ผู้เข้าสอบ:</strong> ${pDot(fullName, 290, true)}
          </div>
          <div style="margin-top:4px;">
            <strong>เลขประจำตัวประชาชน / รหัส G / Passport:</strong> ${pDot(pFormatId(r.idNumber, r.idType), 160)}
            &nbsp;&nbsp;<strong>เบอร์โทร:</strong> ${pDot(pPhone(r.phone), 105)}
          </div>
          <div style="margin-top:4px;">
            <strong>สถานศึกษาเดิม:</strong> ${pDot(r.oldSchool, 240, true)}
            &nbsp;&nbsp;<strong>วันสอบ:</strong> ${pDot(examDateText, 120)}
          </div>
          <div style="margin-top:4px;">
            <strong>แผนการเรียนอันดับ 1:</strong> ${pDot(r.plan1 || '-', 295, true)}
          </div>
        </div>

        ${pPhotoBox(r, 27, 34, 'ติดรูปถ่าย<br/>ขนาด 1.5 นิ้ว<br/>(รูปเดียวกับ<br/>ใบสมัคร)')}
      </div>

      <div style="display:flex; justify-content:space-around; text-align:center; margin-top:18px; font-size:12.5px;">
        <div>
          <div>ลงชื่อ ............................................................ ผู้เข้าสอบ</div>
          <div>(${pEsc(fullName)})</div>
        </div>
        <div>
          <div>ลงชื่อ ............................................................ เจ้าหน้าที่รับสมัคร</div>
          <div>(............................................................)</div>
        </div>
      </div>

      <div style="margin-top:10px; padding-top:6px; border-top:1px dashed #64748b; font-size:11.5px; color:#334155;">
        ${noteText}
      </div>
    </div>
  `;

  return `
    <div class="a4-sheet" style="display:flex; flex-direction:column; justify-content:space-between;">
      ${cardBlock(
        'ส่วนที่ 1 : สำหรับผู้เข้าสอบเก็บไว้แสดงวันสอบ',
        '<strong>คำแนะนำ:</strong> 1) ผู้เข้าสอบต้องนำบัตรประจำตัวผู้เข้าสอบฉบับนี้พร้อมบัตรประจำตัวประชาชนตัวจริงมาแสดงในวันสอบ 2) แต่งกายชุดนักเรียนโรงเรียนเดิมให้เรียบร้อย และมาถึงสนามสอบก่อนเวลาเริ่มสอบอย่างน้อย 30 นาที'
      )}

      <div style="text-align:center; font-size:11px; color:#64748b; letter-spacing:2px; margin:6px 0;">
        ✂ --------------------------------------- รอยตัดสำหรับเจ้าหน้าที่รับสมัคร / กรรมการคุมสอบ --------------------------------------- ✂
      </div>

      ${cardBlock(
        'ส่วนที่ 2 : ต้นขั้วสำหรับกรรมการคุมสอบ / งานรับนักเรียน',
        '<strong>บันทึกกรรมการคุมสอบ:</strong> <span class="chk-box">&nbsp;</span> มาสอบ &nbsp;&nbsp;&nbsp; <span class="chk-box">&nbsp;</span> ขาดสอบ &nbsp;&nbsp;&nbsp;&nbsp; ลงชื่อกรรมการคุมสอบ ..........................................................'
      )}
    </div>
  `;
}

// ================= 3. ชุดเอกสารมอบตัวนักเรียน (3 แผ่น A4) =================

function renderEnrollmentSetHTML(r) {
  const levelLabel = getLevelLabel(r);
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const fatherFullName = `${r.fatherPrefix || ''}${r.fatherFirstName || ''} ${r.fatherLastName || ''}`.trim();
  const motherFullName = `${r.motherPrefix || ''}${r.motherFirstName || ''} ${r.motherLastName || ''}`.trim();
  const guardianFullName = `${r.guardianPrefix || ''}${r.guardianFirstName || ''} ${r.guardianLastName || ''}`.trim();
  const statusStr = String(r.parentsStatus || '');
  const hasStatus = (label) => statusStr.includes(label);

  const enrollPage1 = `
    <div class="a4-sheet" style="font-size:13.5px; line-height:1.52; position:relative; padding-bottom:18mm;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px; gap:8px;">
        <div style="font-size:12px;">
          <div><strong>ระดับชั้นที่มอบตัว:</strong> ${levelLabel} ปีการศึกษา 2570</div>
          <div><strong>ลำดับออนไลน์:</strong> ${pDot(r.appNo, 50)} | <strong>เลขประจำตัวผู้สมัคร:</strong> ${pDot(r.officialNo || '', 75)}</div>
        </div>
        <div style="border:1px solid #000; padding:4px 10px; font-size:12px; flex-shrink:0;">
          <strong>เลขประจำตัวนักเรียนใหม่ (งานทะเบียนกรอก):</strong> ..............................
        </div>
      </div>

      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:10px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:66px; height:66px; object-fit:contain; flex-shrink:0;"
        />
        <div style="text-align:center; flex:1;">
          <div style="font-size:18px; font-weight:700;">ใบมอบตัวนักเรียนเข้าศึกษาต่อ ปีการศึกษา 2570</div>
          <div style="font-size:15px; font-weight:700;">โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
          <div style="font-size:13px;">สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานครปฐม</div>
        </div>
        ${pPhotoBox(r, 27, 34, 'ติดรูปถ่าย<br/>เครื่องแบบ<br/>ภัทรญาณวิทยา<br/>1.5 นิ้ว')}
      </div>

      <div style="text-align:right; margin-bottom:8px;">
        เขียนที่ โรงเรียนภัทรญาณวิทยา<br/>
        วันที่ .......... เดือน .............................. พ.ศ. 2570
      </div>

      <div style="margin-bottom:8px;">
        <strong>เรื่อง</strong> ขอมอบตัวนักเรียนเข้าเป็นนักเรียนโรงเรียนภัทรญาณวิทยา<br/>
        <strong>เรียน</strong> ผู้อำนวยการโรงเรียนภัทรญาณวิทยา
      </div>

      <div style="text-indent:32px; margin-bottom:6px;">
        ข้าพเจ้า ${pDot(guardianFullName, 235, true)} อายุ ${pDot('', 35)} ปี
        เลขประจำตัวประชาชน / รหัส G ${pDot(pFormatId(r.guardianIdCard) || '', 155)}
        อาชีพ ${pDot(r.guardianJob || '-', 135)}
        รายได้/เดือน ${pDot(pMoney(r.guardianIncome), 70)} บาท
        โทรศัพท์ ${pDot(pPhone(r.guardianPhone), 115)}
        เกี่ยวข้องเป็น ${pDot(r.guardianRel, 75)} ของนักเรียน
      </div>

      <div style="text-indent:32px; margin-bottom:8px;">
        ขอมอบตัว ${pDot(fullName, 240, true)} ชื่อเล่น ${pDot(r.nickName || '-', 75)}
        เลขประจำตัวประชาชน / รหัส G / Passport ${pDot(pFormatId(r.idNumber, r.idType), 165)}
        เกิดวันที่ ${pDot(pThaiDate(r.birthDate), 135)} อายุ ${pDot(r.age, 35)} ปี
        เชื้อชาติ ${pDot(r.race, 65)} สัญชาติ ${pDot(r.nationality, 65)} ศาสนา ${pDot(r.religion, 65)}
        หมู่เลือด ${pDot(r.bloodGroup || '-', 45)} น้ำหนัก ${pDot(r.weight || '-', 40)} กก. ส่วนสูง ${pDot(r.height || '-', 40)} ซม.
        จบการศึกษาจากโรงเรียน ${pDot(r.oldSchool, 215, true)} จังหวัด ${pDot(r.oldSchoolProvince, 105)}
        เข้าศึกษาต่อในระดับชั้น <strong>${levelLabel}</strong> แผนการเรียน ${pDot(r.plan1 || '-', 220, true)}
      </div>

      <div style="border:1px solid #000; padding:10px 12px; margin-bottom:14px; background:#f8fafc;">
        <div style="font-weight:700; margin-bottom:4px;">คำรับรองของผู้ปกครองในการมอบตัวนักเรียน:</div>
        <p style="text-indent:28px; margin:0; text-align:justify;">
          ข้าพเจ้าในฐานะผู้ปกครองของนักเรียน ขอรับรองว่าจะคอยดูแล อบรม สั่งสอน และกำชับให้นักเรียนในปกครองปฏิบัติตามระเบียบ ข้อบังคับ และแนวปฏิบัติของโรงเรียนภัทรญาณวิทยาอย่างเคร่งครัด หากนักเรียนประพฤติตนฝ่าฝืนระเบียบวินัยของโรงเรียน ข้าพเจ้ายินดีให้ความร่วมมือกับทางโรงเรียนในการว่ากล่าวตักเตือน ปรับพฤติกรรม หรือดำเนินการตามระเบียบของกระทรวงศึกษาธิการทุกประการ
        </p>
      </div>

      <div style="display:flex; justify-content:space-around; text-align:center; margin-top:24px;">
        <div>
          <div>ลงชื่อ ............................................................ ผู้ปกครองผู้มอบตัว</div>
          <div style="margin-top:4px;">(${pEsc(guardianFullName)})</div>
        </div>
        <div>
          <div>ลงชื่อ ............................................................ นักเรียนผู้เข้ามอบตัว</div>
          <div style="margin-top:4px;">(${pEsc(fullName)})</div>
        </div>
      </div>

      <div style="border-top:1.5px solid #000; margin-top:24px; padding-top:10px;">
        <div style="font-weight:700; margin-bottom:6px;">สำหรับเจ้าหน้าที่รับมอบตัว โรงเรียนภัทรญาณวิทยา:</div>
        <div>
          ได้ตรวจสอบหลักฐานการมอบตัวเรียบร้อยแล้ว:
          &nbsp;&nbsp;<span class="chk-box">&nbsp;</span> หลักฐานครบถ้วน สมบูรณ์
          &nbsp;&nbsp;<span class="chk-box">&nbsp;</span> ผ่อนผันเอกสาร ..................................................
        </div>
        <div style="display:flex; justify-content:space-around; text-align:center; margin-top:22px;">
          <div>
            <div>ลงชื่อ ............................................................ ครูผู้รับมอบตัว</div>
            <div style="margin-top:3px;">(............................................................)</div>
          </div>
          <div>
            <div>ลงชื่อ ............................................................ หัวหน้างานรับนักเรียน</div>
            <div style="margin-top:3px;">(............................................................)</div>
          </div>
        </div>
      </div>

      <div style="position:absolute; bottom:10mm; right:14mm; font-size:11px; color:#475569;">
        ชุดเอกสารมอบตัว แผ่นที่ 1 / 3 — โรงเรียนภัทรญาณวิทยา
      </div>
    </div>
  `;

  const enrollPage2 = `
    <div class="a4-sheet" style="font-size:13px; line-height:1.48; position:relative; padding-bottom:18mm;">
      <div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:6px; margin-bottom:10px; gap:10px;">
        <div>
          <div style="font-size:16px; font-weight:700;">แบบบันทึกประวัตินักเรียนรายบุคคล (สำหรับระบบฐานข้อมูล DMC และงานทะเบียน)</div>
          <div style="font-size:13px;">โรงเรียนภัทรญาณวิทยา ปีการศึกษา 2570 — ระดับชั้น ${levelLabel}</div>
        </div>
        <div style="text-align:right; font-size:12px; flex-shrink:0;">
          <div><strong>ผู้สมัคร:</strong> ${pEsc(fullName)}</div>
          <div><strong>ลำดับที่:</strong> ${pEsc(r.appNo || '-')}</div>
        </div>
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ตอนที่ 1 ข้อมูลการเกิดและข้อมูลสุขภาพพื้นฐาน
      </div>
      <div style="padding:0 4px; margin-bottom:8px;">
        <div>
          สถานที่เกิดตามสูติบัตร: โรงพยาบาล/สถานที่เกิด ${pDot(r.birthHospital || '-', 230, true)}
          ตำบล/แขวง ${pDot(r.birthSubDistrict || '-', 110)}
        </div>
        <div style="margin-top:4px;">
          อำเภอ/เขต ${pDot(r.birthDistrict || '-', 125)}
          จังหวัด ${pDot(r.birthProvince || '-', 125)}
          ความพิการ/ความต้องการพิเศษ: ${pChk(r.disabilityStatus === 'ไม่มี' || !r.disabilityStatus)} ไม่มี &nbsp; ${pChk(r.disabilityStatus === 'มี')} มี (${r.disabilityStatus === 'มี' ? pEsc(r.disabilityType || '-') : '-'})
        </div>
        <div style="margin-top:4px;">
          ความสามารถพิเศษ ${pDot(r.specialSkill || '-', 230, true)}
          โทรศัพท์มือถือของนักเรียน ${pDot(pPhone(r.phone), 130)}
        </div>
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ตอนที่ 2 ข้อมูลที่อยู่ตามทะเบียนบ้าน ที่อยู่ปัจจุบัน และการเดินทางมาโรงเรียน
      </div>
      <div style="padding:0 4px; margin-bottom:8px;">
        <div>
          <strong>รหัสประจำบ้าน (11 หลัก ตามสำเนาทะเบียนบ้าน):</strong> ${pDot(r.houseCode || '-', 155)}
          ชื่อหมู่บ้าน/อาคาร ${pDot(r.villageName || r.houseName || '-', 170, true)}
        </div>
        <div style="margin-top:4px;">
          <strong>ที่อยู่ตามทะเบียนบ้าน:</strong> บ้านเลขที่ ${pDot(r.regHouseNo, 60)} หมู่ที่ ${pDot(r.regMoo, 35)} ซอย ${pDot(r.regSoi || '-', 80)} ถนน ${pDot(r.regRoad || '-', 95)}
        </div>
        <div style="margin-top:4px;">
          ตำบล/แขวง ${pDot(r.regSubDistrict, 120)} อำเภอ/เขต ${pDot(r.regDistrict, 120)} จังหวัด ${pDot(r.regProvince, 120)} รหัสไปรษณีย์ ${pDot(r.regZipcode, 65)}
        </div>
        <div style="margin-top:5px;">
          <strong>ที่อยู่ปัจจุบันที่พักอาศัย:</strong> บ้านเลขที่ ${pDot(r.curHouseNo, 60)} หมู่ที่ ${pDot(r.curMoo, 35)} ซอย ${pDot(r.curSoi || '-', 80)} ถนน ${pDot(r.curRoad || '-', 95)}
        </div>
        <div style="margin-top:4px;">
          ตำบล/แขวง ${pDot(r.curSubDistrict, 120)} อำเภอ/เขต ${pDot(r.curDistrict, 120)} จังหวัด ${pDot(r.curProvince, 120)} รหัสไปรษณีย์ ${pDot(r.curZipcode, 65)}
        </div>
        <div style="margin-top:5px;">
          <strong>การเดินทางมาโรงเรียน:</strong> ระยะทางจากบ้านถึงโรงเรียน ${pDot(r.distanceKm || '-', 50)} กม.
          พาหนะที่ใช้เดินทาง ${pDot(r.transportMode || '-', 140)}
          ค่าเดินทาง ${pDot(r.transportCostType === 'เสียค่าเดินทาง' ? `${r.transportCostAmount || 0} บาท/วัน` : 'ฟรี', 95)}
        </div>
        <div style="margin-top:4px;">
          <strong>ขณะเรียนพักอาศัยอยู่กับ:</strong> ${pDot(r.liveWith === 'อื่นๆ' ? (r.liveWithOther || 'อื่นๆ') : (r.liveWith || 'บิดา-มารดา'), 180)}
          &nbsp;&nbsp;<strong>จำนวนพี่น้องร่วมบิดามารดา:</strong> พี่ชาย ${pEsc(r.siblingBrothers || 0)} คน, พี่สาว ${pEsc(r.siblingSisters || 0)} คน, น้องชาย ${pEsc(r.siblingYoungerBrothers || 0)} คน, น้องสาว ${pEsc(r.siblingYoungerSisters || 0)} คน (รวม ${pEsc(r.siblingTotal || 0)} คน / เรียนที่โรงเรียนนี้ ${pEsc(r.siblingInSchool || 0)} คน)
        </div>
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:3px 8px; margin-bottom:6px;">
        ตอนที่ 3 ข้อมูลบิดา มารดา และผู้ปกครอง (ข้อมูลครบถ้วนตามทะเบียนราษฎร์)
      </div>
      <div style="padding:0 4px;">
        <div>
          <strong>1. บิดา:</strong> ชื่อ-สกุล ${pDot(fatherFullName, 210, true)}
          เลขบัตรฯ / รหัส G ${pDot(pFormatId(r.fatherIdCard) || '-', 150)}
          หมู่เลือด ${pDot(r.fatherBlood || '-', 40)}
        </div>
        <div style="margin-top:4px;">
          อาชีพ ${pDot(r.fatherJob || '-', 140)}
          สถานที่ทำงาน ${pDot(r.fatherWorkplace || '-', 145)}
          รายได้/เดือน ${pDot(pMoney(r.fatherIncome), 70)} บาท
          โทร ${pDot(pPhone(r.fatherPhone) || '-', 105)}
        </div>

        <div style="margin-top:8px;">
          <strong>2. มารดา:</strong> ชื่อ-สกุล ${pDot(motherFullName, 205, true)}
          เลขบัตรฯ / รหัส G ${pDot(pFormatId(r.motherIdCard) || '-', 150)}
          หมู่เลือด ${pDot(r.motherBlood || '-', 40)}
        </div>
        <div style="margin-top:4px;">
          อาชีพ ${pDot(r.motherJob || '-', 140)}
          สถานที่ทำงาน ${pDot(r.motherWorkplace || '-', 145)}
          รายได้/เดือน ${pDot(pMoney(r.motherIncome), 70)} บาท
          โทร ${pDot(pPhone(r.motherPhone) || '-', 105)}
        </div>

        <div style="margin-top:6px;">
          <strong>รายได้รวมของบิดา - มารดา:</strong> ${pDot(pMoney(r.parentsTotalIncome), 95)} บาท/เดือน
        </div>

        <div style="margin-top:6px;">
          <strong>3. สถานภาพบิดา - มารดา:</strong>
          &nbsp;${pChk(hasStatus('อยู่ด้วยกัน (มีทะเบียนสมรส)'))} อยู่ด้วยกัน (มีทะเบียนสมรส)
          &nbsp;&nbsp;${pChk(hasStatus('อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)'))} อยู่ด้วยกัน (ไม่มีทะเบียนสมรส)
          &nbsp;&nbsp;${pChk(hasStatus('หย่าร้าง'))} หย่าร้าง
          &nbsp;&nbsp;${pChk(hasStatus('แยกกันอยู่'))} แยกกันอยู่
          <div style="margin-top:3px; padding-left:18px;">
            ${pChk(hasStatus('บิดาถึงแก่กรรม'))} บิดาถึงแก่กรรม
            &nbsp;&nbsp;${pChk(hasStatus('มารดาถึงแก่กรรม'))} มารดาถึงแก่กรรม
            &nbsp;&nbsp;${pChk(hasStatus('บิดาสมรสใหม่'))} บิดาสมรสใหม่
            &nbsp;&nbsp;${pChk(hasStatus('มารดาสมรสใหม่'))} มารดาสมรสใหม่
            &nbsp;&nbsp;${pChk(hasStatus('ไม่สามารถติดต่อได้'))} ไม่สามารถติดต่อได้
            &nbsp;&nbsp;${pChk(hasStatus('อื่นๆ'))} อื่นๆ ${pDot(r.parentsStatusOther || '', 110, true)}
          </div>
        </div>

        <div style="margin-top:8px;">
          <strong>4. ผู้ปกครองที่ดูแลนักเรียน:</strong> ชื่อ-สกุล ${pDot(guardianFullName, 205, true)}
          ความสัมพันธ์ ${pDot(r.guardianRel, 80)}
          หมู่เลือด ${pDot(r.guardianBlood || '-', 40)}
        </div>
        <div style="margin-top:4px;">
          เลขบัตรฯ / รหัส G ${pDot(pFormatId(r.guardianIdCard) || '-', 150)}
          อาชีพ ${pDot(r.guardianJob || '-', 135)}
          รายได้/เดือน ${pDot(pMoney(r.guardianIncome), 70)} บาท
          โทร ${pDot(pPhone(r.guardianPhone), 105)}
        </div>

        <div style="text-align:right; margin-top:20px;">
          <div>ลงชื่อ ............................................................ ผู้ปกครองผู้ให้ข้อมูล</div>
          <div style="margin-top:3px; padding-right:36px;">(${pEsc(guardianFullName)})</div>
        </div>
      </div>

      <div style="position:absolute; bottom:10mm; right:14mm; font-size:11px; color:#475569;">
        ชุดเอกสารมอบตัว แผ่นที่ 2 / 3 — โรงเรียนภัทรญาณวิทยา
      </div>
    </div>
  `;

  const enrollPage3 = `
    <div class="a4-sheet" style="font-size:13.2px; line-height:1.5; position:relative; padding-bottom:18mm;">
      <div style="border-bottom:2px solid #000; padding-bottom:6px; margin-bottom:10px; text-align:center;">
        <div style="font-size:16.5px; font-weight:700;">บันทึกข้อตกลงความร่วมมือระหว่างผู้ปกครองกับโรงเรียน และรายการตรวจหลักฐานมอบตัว</div>
        <div style="font-size:13.5px; font-weight:600;">โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม ปีการศึกษา 2570</div>
      </div>

      <div style="margin-bottom:8px;">
        <strong>ชื่อ - นามสกุล นักเรียน:</strong> ${pDot(fullName, 235, true)}
        <strong>ระดับชั้น:</strong> ${levelLabel}
        <strong>แผนการเรียน:</strong> ${pDot(r.plan1 || '-', 180, true)}
      </div>

      <div style="border:1px solid #000; padding:10px 14px; margin-bottom:12px;">
        <div style="font-weight:700; margin-bottom:6px; text-decoration:underline;">ข้อตกลงความร่วมมือในการดูแลช่วยเหลือนักเรียน:</div>
        <ol style="margin:0; padding-left:20px;">
          <li style="margin-bottom:4px;"><strong>ด้านการมาเรียนและเวลาเรียน:</strong> ผู้ปกครองจะกำกับดูแลให้นักเรียนมาโรงเรียนทันเวลาเข้าแถวเคารพธงชาติ (ก่อนเวลา 07.50 น.) และแจ้งครูที่ปรึกษาทุกครั้งหากนักเรียนมีความจำเป็นต้องลาเรียน</li>
          <li style="margin-bottom:4px;"><strong>ด้านการแต่งกายและทรงผม:</strong> นักเรียนต้องแต่งกายด้วยเครื่องแบบนักเรียนโรงเรียนภัทรญาณวิทยา และไว้ทรงผมให้ถูกต้องตามระเบียบของโรงเรียนอย่างเคร่งครัด</li>
          <li style="margin-bottom:4px;"><strong>ด้านพฤติกรรมและความปลอดภัย:</strong> นักเรียนต้องไม่เกี่ยวข้องกับสารเสพติด บุหรี่ บุหรี่ไฟฟ้า การพนัน การทะเลาะวิวาท หรือพกพาอาวุธและสิ่งผิดกฎหมายทุกชนิด รวมถึงปฏิบัติตามกฎจราจรเมื่อขับขี่ยานพาหนะมาโรงเรียน</li>
          <li style="margin-bottom:4px;"><strong>ด้านการใช้เครื่องมือสื่อสาร:</strong> นักเรียนต้องปฏิบัติตามข้อตกลงการใช้โทรศัพท์มือถือในห้องเรียนและในสถานศึกษาของโรงเรียน</li>
          <li><strong>ด้านการประสานงานร่วมกัน:</strong> ผู้ปกครองยินดีเข้าร่วมประชุมผู้ปกครอง และให้ความร่วมมือกับครูที่ปรึกษาและฝ่ายบริหารงานกิจการนักเรียนในการดูแลช่วยเหลือนักเรียน</li>
        </ol>

        <div style="display:flex; justify-content:space-around; text-align:center; margin-top:20px;">
          <div>
            <div>ลงชื่อ ............................................................ ผู้ปกครอง</div>
            <div style="margin-top:3px;">(${pEsc(guardianFullName)})</div>
          </div>
          <div>
            <div>ลงชื่อ ............................................................ นักเรียน</div>
            <div style="margin-top:3px;">(${pEsc(fullName)})</div>
          </div>
        </div>
      </div>

      <div style="font-weight:700; background:#f1f5f9; border:1px solid #000; padding:4px 8px; margin-bottom:6px;">
        รายการตรวจสอบเอกสารหลักฐานวันมอบตัว (สำหรับเจ้าหน้าที่ตรวจสอบ)
      </div>
      <table class="a4-table" style="font-size:12.5px;">
        <tr style="background:#f8fafc;">
          <th style="padding:5px; width:45px;">ที่</th>
          <th style="padding:5px; text-align:left; padding-left:10px;">รายการเอกสารหลักฐานประกอบการมอบตัว</th>
          <th style="padding:5px; width:75px;">มีครบ</th>
          <th style="padding:5px; width:75px;">ขาดส่ง</th>
          <th style="padding:5px; width:130px;">หมายเหตุ</th>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">1</td>
          <td style="padding:5px 10px;">ใบมอบตัวนักเรียน และแบบประวัตินักเรียน (ติดรูปถ่าย 1.5 นิ้ว)</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">2</td>
          <td style="padding:5px 10px;">สำเนาระเบียนแสดงผลการเรียน (ปพ.1) ฉบับสำเร็จการศึกษา จำนวน 1 ฉบับ</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">3</td>
          <td style="padding:5px 10px;">สำเนาทะเบียนบ้านของนักเรียน (แสดงหน้าบ้านเลขที่และชื่อนักเรียน)</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">4</td>
          <td style="padding:5px 10px;">สำเนาทะเบียนบ้านของบิดา และมารดา (หรือผู้ปกครอง)</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">5</td>
          <td style="padding:5px 10px;">สำเนาบัตรประจำตัวประชาชนของนักเรียน บิดา มารดา และผู้ปกครอง</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">6</td>
          <td style="padding:5px 10px;">สำเนาสูติบัตรของนักเรียน (ใช้ตรวจสอบสถานที่เกิดและชื่อบิดา-มารดา)</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:5px; text-align:center;">7</td>
          <td style="padding:5px 10px;">หลักฐานอื่นๆ (เช่น ใบเปลี่ยนชื่อ-สกุล / บัตรประจำตัวคนพิการ กรณีเงื่อนไขพิเศษ)</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px; text-align:center;">[ &nbsp; ]</td>
          <td style="padding:5px;">&nbsp;</td>
        </tr>
      </table>

      <div style="text-align:right; margin-top:20px;">
        <div>ลงชื่อ ............................................................ เจ้าหน้าที่ตรวจหลักฐานการมอบตัว</div>
        <div style="margin-top:3px; padding-right:48px;">(............................................................)</div>
        <div style="margin-top:3px; padding-right:42px;">วันที่ .......... / .................... / 2570</div>
      </div>

      <div style="position:absolute; bottom:10mm; right:14mm; font-size:11px; color:#475569;">
        ชุดเอกสารมอบตัว แผ่นที่ 3 / 3 — โรงเรียนภัทรญาณวิทยา
      </div>
    </div>
  `;

  return enrollPage1 + enrollPage2 + enrollPage3;
}
