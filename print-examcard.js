/**
 * เทมเพลตสั่งพิมพ์บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570
 * โรงเรียนภัทรญาณวิทยา (ตรงตามต้นฉบับทั้ง 5 ประเภท พร้อมรูปถ่าย 1 นิ้วอัตโนมัติ)
 */

function resolveOfficialExamDate(round, cfg) {
  const raw = cfg && cfg.examDate ? String(cfg.examDate).trim() : '';
  if (raw && !raw.includes('T') && !raw.startsWith('1970')) {
    return raw;
  }
  if (round === 'M4_Quota') return '23 มกราคม 2570';
  return String(round || '').startsWith('M4') ? '28 มี.ค. 70' : '27 มี.ค. 70';
}

function ecEscape(val) {
  if (typeof pEsc === 'function') return pEsc(val);
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ecNormalizePhotoUrl(r) {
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

function ecBuildPhotoBox(r) {
  const photoUrl = ecNormalizePhotoUrl(r);
  const baseStyle = 'width:19mm; height:25mm; border:1px solid #000; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden; background:#fff; position:relative; box-sizing:border-box;';

  if (!photoUrl) {
    return `<div style="${baseStyle} font-size:9.5px; color:#94a3b8; text-align:center;">ติดรูป<br/>1 นิ้ว</div>`;
  }

  return `
    <div style="${baseStyle}">
      <img
        src="${ecEscape(photoUrl)}"
        alt="รูปถ่ายผู้สมัคร"
        referrerpolicy="no-referrer"
        style="width:100%; height:100%; object-fit:cover; object-position:top center; display:block;"
        onerror="this.style.display='none'; if(this.nextElementSibling){this.nextElementSibling.style.display='flex';}"
      />
      <span style="display:none; width:100%; height:100%; align-items:center; justify-content:center; text-align:center; font-size:9.5px; color:#94a3b8; line-height:1.2;">ติดรูป<br/>1 นิ้ว</span>
    </div>
  `;
}

function renderExamCardHTML(r) {
  const round = r.round || (state.selectedMenu && state.selectedMenu.key) || 'M4_Quota';
  const subType = r.subType || (state.selectedMenu && state.selectedMenu.subType) || 'ทั่วไป';
  const isQuota = round === 'M4_Quota';
  const isM4 = round.startsWith('M4');

  const cfg = (state.config && state.config[round]) || {};
  const examDateText = resolveOfficialExamDate(round, cfg);
  const fullName = `${r.prefix || ''}${r.firstName || ''} ${r.lastName || ''}`.trim();
  const examRoomText = String(r.examRoom || '').trim();
  const roomFontSize = examRoomText.length > 12 ? '11.4px' : '12.6px';

  // ปรับขนาดฟอนต์ชื่อผู้สมัครใต้ลายเซ็นอัตโนมัติ ไม่ให้โดนตัดเป็น ...
  const sigNameFontSize = fullName.length > 30 ? '9.8px' : (fullName.length > 24 ? '10.6px' : '11.5px');

  const levelLine = isM4
    ? (isQuota ? 'ระดับชั้นมัธยมศึกษาปีที่ 4 (ม.3 เดิม)' : 'ระดับชั้นมัธยมศึกษาปีที่ 4')
    : 'ระดับชั้นมัธยมศึกษาปีที่ 1';

  const typeLine = isQuota ? '' : `ประเภท ${ecEscape(subType)}`;

  const dotLine = (val, alignLeft = false, extraStyle = '') => {
    const text = (val !== undefined && val !== null && String(val).trim() !== '')
      ? ecEscape(String(val).trim())
      : '&nbsp;';
    return `<span style="flex:1; min-width:0; border-bottom:1px dotted #000; padding:0 4px; text-align:${alignLeft ? 'left' : 'center'}; line-height:1.25; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; ${extraStyle}">${text}</span>`;
  };

  const photoBoxHTML = ecBuildPhotoBox(r);

  const buildSingleCard = (isLeftCard) => `
    <div style="display:flex; flex-direction:column; min-width:0;">
      ${!isQuota ? `
        <div style="height:20px; font-size:12.5px; font-weight:700; text-align:right; padding-right:2px; color:#000;">
          ${isLeftCard ? 'สำหรับโรงเรียน' : '&nbsp;'}
        </div>
      ` : ''}

      <div style="border:1.5px solid #000; padding:10px 10px 12px 10px; background:#fff; font-size:12.6px; line-height:1.72; color:#000; flex:1; min-width:0;">
        <!-- ส่วนหัวบัตร: ตราโรงเรียน (ซ้าย) - ข้อความ (กลาง) - รูปถ่าย 1 นิ้ว (ขวา) -->
        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:5px; margin-bottom:8px;">
          <img
            src="logo.png"
            onerror="this.onerror=null; this.src='73100365_0_20240908-152549.jpeg';"
            style="width:40px; height:40px; object-fit:contain; flex-shrink:0; margin-top:2px;"
          />

          <div style="text-align:center; flex:1; min-width:0; padding-top:1px;">
            <div style="font-size:13.2px; font-weight:700; line-height:1.3; white-space:nowrap;">โรงเรียนภัทรญาณวิทยา</div>
            <div style="font-size:12px; font-weight:700; line-height:1.3;">บัตรประจำตัวผู้เข้าสอบ ปีการศึกษา 2570</div>
            <div style="font-size:11.6px; font-weight:700; line-height:1.35;">${ecEscape(levelLine)}</div>
            ${typeLine ? `<div style="font-size:11.6px; font-weight:700; line-height:1.35;">${typeLine}</div>` : ''}
          </div>

          ${photoBoxHTML}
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

          <div style="display:flex; align-items:baseline; gap:5px;">
            <span style="white-space:nowrap;">วันที่สอบ <strong>${ecEscape(examDateText)}</strong></span>
            <span style="white-space:nowrap; margin-left:4px;">ห้องสอบที่</span>
            ${dotLine(examRoomText, false, `font-size:${roomFontSize};`)}
          </div>
        </div>

        <!-- ส่วนลงนาม -->
        <div style="display:grid; grid-template-columns:1fr 1.25fr; gap:6px; text-align:center; margin-top:20px; font-size:11.5px; line-height:1.45;">
          <div style="min-width:0;">
            <div>ลงชื่อ .............................</div>
            <div>(.............................)</div>
            <div>เจ้าหน้าที่ออกบัตร</div>
          </div>
          <div style="min-width:0;">
            <div>ลงชื่อ .............................</div>
            <div style="font-size:${sigNameFontSize}; line-height:1.35; word-break:keep-all;">(${ecEscape(fullName || '.............................')})</div>
            <div>ผู้สมัคร</div>
          </div>
        </div>
      </div>
    </div>
  `;

  return `
    <div class="a4-sheet" style="padding:12mm 5mm;">
      <div style="display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); gap:6px; align-items:stretch;">
        ${buildSingleCard(true)}
        <div style="border-left:1.5px dashed #64748b; margin:0 1px;"></div>
        ${buildSingleCard(false)}
      </div>
    </div>
  `;
}
