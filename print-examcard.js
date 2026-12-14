/**
 * เทมเพลตสั่งพิมพ์บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570
 * โรงเรียนภัทรญาณวิทยา (ตรงตามต้นฉบับทั้ง 5 ประเภท พร้อมกรอบติดรูปถ่าย 1 นิ้ว)
 */

function resolveOfficialExamDate(round, cfg) {
  const raw = cfg && cfg.examDate ? String(cfg.examDate).trim() : '';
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

  const dotLine = (val, alignLeft = false) => {
    const text = (val !== undefined && val !== null && String(val).trim() !== '')
      ? String(val).trim()
      : '&nbsp;';
    return `<span style="flex:1; border-bottom:1px dotted #000; padding:0 4px; text-align:${alignLeft ? 'left' : 'center'}; line-height:1.25; font-weight:500;">${text}</span>`;
  };

  const buildSingleCard = (isLeftCard) => `
    <div style="display:flex; flex-direction:column;">
      ${!isQuota ? `
        <div style="height:20px; font-size:12.5px; font-weight:700; text-align:right; padding-right:2px; color:#000;">
          ${isLeftCard ? 'สำหรับโรงเรียน' : '&nbsp;'}
        </div>
      ` : ''}

      <div style="border:1.5px solid #000; padding:10px 11px 12px 11px; background:#fff; font-size:12.8px; line-height:1.72; color:#000; flex:1;">
        <!-- ส่วนหัวบัตร: ตราโรงเรียน (ซ้าย) - ข้อความ (กลาง) - กรอบรูปถ่าย 1 นิ้ว (ขวา) -->
        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:6px; margin-bottom:8px;">
          <img
            src="logo.png"
            onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
            style="width:44px; height:44px; object-fit:contain; shrink:0; margin-top:2px;"
          />

          <div style="text-align:center; flex:1; padding-top:1px;">
            <div style="font-size:14.5px; font-weight:700; line-height:1.3;">โรงเรียนภัทรญาณวิทยา</div>
            <div style="font-size:13.2px; font-weight:700; line-height:1.3;">บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570</div>
            <div style="font-size:12.8px; font-weight:700; line-height:1.35;">${levelLine}</div>
            ${typeLine ? `<div style="font-size:12.8px; font-weight:700; line-height:1.35;">${typeLine}</div>` : ''}
          </div>

          <div style="width:21mm; height:27mm; border:1px solid #000; shrink:0; display:flex; align-items:center; justify-content:center; font-size:10px; color:#94a3b8;">
            +
          </div>
        </div>

        <!-- รายละเอียดผู้เข้าสอบ -->
        <div style="display:flex; flex-direction:column; gap:2px;">
          <div style="display:flex; align-items:baseline; gap:6px;">
            <span style="white-space:nowrap;">เลขประจำตัวสอบ</span>
            ${dotLine(r.officialNo || '')}
          </div>

          ${isQuota ? `
            <div style="display:flex; align-items:baseline; gap:6px;">
              <span style="white-space:nowrap;">เลขที่ผู้สมัคร</span>
              ${dotLine(r.appNo || '')}
            </div>
          ` : ''}

          <div style="display:flex; align-items:baseline; gap:6px;">
            <span style="white-space:nowrap;">ชื่อ - นามสกุล</span>
            ${dotLine(fullName, true)}
          </div>

          <div style="display:flex; align-items:baseline; gap:6px;">
            <span style="white-space:nowrap;">วันที่สอบ <strong>${examDateText}</strong></span>
            <span style="white-space:nowrap; margin-left:6px;">ห้องสอบที่</span>
            ${dotLine(r.examRoom || '')}
          </div>
        </div>

        <!-- ส่วนลงนาม -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; text-align:center; margin-top:20px; font-size:11.8px; line-height:1.45;">
          <div>
            <div>ลงชื่อ ....................................</div>
            <div>(....................................)</div>
            <div>เจ้าหน้าที่ออกบัตร</div>
          </div>
          <div>
            <div>ลงชื่อ ....................................</div>
            <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">(${fullName || '....................................'})</div>
            <div>ผู้สมัคร</div>
          </div>
        </div>
      </div>
    </div>
  `;

  return `
    <div class="a4-sheet" style="padding:12mm 8mm;">
      <div style="display:grid; grid-template-columns:1fr auto 1fr; gap:7px; align-items:stretch;">
        ${buildSingleCard(true)}
        <div style="border-left:1.5px dashed #64748b; margin:0 1px;"></div>
        ${buildSingleCard(false)}
      </div>
    </div>
  `;
}
