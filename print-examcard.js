/**
 * เทมเพลตสั่งพิมพ์บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570
 * โรงเรียนภัทรญาณวิทยา (ตรงตามต้นฉบับทั้ง 5 ประเภท: ม.4 โควตา, ม.4 ทั่วไป/เงื่อนไขพิเศษ, ม.1 ทั่วไป/เงื่อนไขพิเศษ)
 */

function ecDot(val, minWidthPx = 75, alignLeft = false) {
  const text = (val !== undefined && val !== null && String(val).trim() !== '')
    ? String(val).trim()
    : '&nbsp;';
  return `<span class="dotted-val ${alignLeft ? 'left' : ''}" style="min-width:${minWidthPx}px;">${text}</span>`;
}

function resolveOfficialExamDate(round, cfg) {
  const raw = cfg && cfg.examDate ? String(cfg.examDate).trim() : '';
  // ป้องกันกรณี Google Sheets แปลงวันที่เป็น ISO String (เช่น 1970-03-27T17:00:00.000Z)
  if (raw && !raw.includes('T') && !raw.startsWith('1970')) {
    return raw;
  }
  return String(round || '').startsWith('M4') ? '28 มี.ค. 70' : '27 มี.ค. 70';
}

function renderExamCardHTML(r) {
  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || 'M4_Quota';
  const subType = r.subType || (state.selectedMenu && state.selectedMenu.subType) || 'ทั่วไป';
  const isQuota = round === 'M4_Quota';
  const isM4 = round.startsWith('M4');

  const cfg = (state.config && state.config[round]) || {};
  const examDateText = resolveOfficialExamDate(round, cfg);
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();

  const levelLine = isM4
    ? (isQuota ? 'ระดับชั้นมัธยมศึกษาปีที่ 4 (ม.3 เดิม)' : 'ระดับชั้นมัธยมศึกษาปีที่ 4')
    : 'ระดับชั้นมัธยมศึกษาปีที่ 1';

  const typeLine = isQuota ? '' : `ประเภท ${subType}`;

  const buildSingleCard = (isSchoolCopy) => `
    <div style="border:1.5px solid #000; padding:11px 12px 13px 12px; position:relative; background:#fff; font-size:13px; line-height:1.68; color:#000;">
      ${isSchoolCopy && !isQuota ? `
        <div style="position:absolute; top:7px; right:8px; border:1px solid #000; padding:1px 6px; font-size:11px; font-weight:700;">
          สำหรับโรงเรียน
        </div>
      ` : ''}

      <!-- หัวบัตร: ตราโรงเรียน + ชื่อโรงเรียน + ประเภทการสอบ -->
      <div style="text-align:center; margin-bottom:8px;">
        <img
          src="logo.png"
          onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
          style="width:48px; height:48px; object-fit:contain; margin:0 auto 3px auto; display:block;"
        />
        <div style="font-size:15px; font-weight:700; line-height:1.3;">โรงเรียนภัทรญาณวิทยา</div>
        <div style="font-size:14px; font-weight:700; line-height:1.3;">บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570</div>
        <div style="font-size:13.5px; font-weight:700; line-height:1.35;">${levelLine}</div>
        ${typeLine ? `<div style="font-size:13.5px; font-weight:700; line-height:1.35;">${typeLine}</div>` : ''}
      </div>

      <!-- รายละเอียดผู้เข้าสอบ -->
      <div style="padding:0 2px;">
        <div>
          เลขประจำตัวสอบ ${ecDot(r.officialNo || '', 155)}
        </div>
        ${isQuota ? `
          <div>
            เลขที่ผู้สมัคร ${ecDot(r.appNo || '', 172)}
          </div>
        ` : ''}
        <div>
          ชื่อ - นามสกุล ${ecDot(fullName, 195, true)}
        </div>
        <div>
          วันที่สอบ <strong>${examDateText}</strong> &nbsp;&nbsp;ห้องสอบที่ ${ecDot(r.examRoom || '', 72)}
        </div>
      </div>

      <!-- ส่วนลงนาม -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; text-align:center; margin-top:20px; font-size:12px; line-height:1.45;">
        <div>
          <div>ลงชื่อ ......................................</div>
          <div>(......................................)</div>
          <div style="font-weight:600;">เจ้าหน้าที่ออกบัตร</div>
        </div>
        <div>
          <div>ลงชื่อ ......................................</div>
          <div>(${fullName || '......................................'})</div>
          <div style="font-weight:600;">ผู้สมัคร</div>
        </div>
      </div>
    </div>
  `;

  return `
    <div class="a4-sheet" style="padding:12mm 10mm;">
      <div style="display:grid; grid-template-columns:1fr auto 1fr; gap:8px; align-items:stretch;">
        ${buildSingleCard(true)}
        <div style="border-left:1.5px dashed #64748b; margin:0 2px;"></div>
        ${buildSingleCard(false)}
      </div>
    </div>
  `;
}
