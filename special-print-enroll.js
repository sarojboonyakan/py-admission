/**
 * ใบมอบตัวนักเรียน (รอบพิเศษ) - โรงเรียนภัทรญาณวิทยา
 * แยกไฟล์สำหรับทดลองและนำเสนอผู้บริหาร / ผอ.
 */

(function (global) {
  function escHtml_(v) {
    return String(v || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildSpecialEnrollSheetHtml(data, assets) {
    const d = data || {};
    const a = assets || {};
    const fullName = `${escHtml_(d.prefix)}${escHtml_(d.firstName)} ${escHtml_(d.lastName)}`.trim() || '-';
    const docModeText = d.guardianDocMode === 'GUARDIAN_ONLY'
      ? `ใช้เอกสารผู้ปกครองแทน (${escHtml_(d.guardianReason || 'ไม่มีบิดามารดา/ติดต่อไม่ได้')})`
      : 'เอกสารบิดา-มารดาตามปกติ';

    const returnBox = (d.returnItems || d.returnNote)
      ? `
        <div style="border:1px solid #b91c1c;background:#fef2f2;padding:8px 10px;margin-top:10px;font-size:12.5px;color:#7f1d1d;">
          <b>รายการที่ต้องนำมาส่งในวันเปิดภาคเรียนวันแรก (ไม่ต้องอัปโหลดซ้ำในระบบ):</b><br>
          ${d.returnItems ? `<div>รายการ: ${escHtml_(d.returnItems)}</div>` : ''}
          ${d.returnNote ? `<div>หมายเหตุ: ${escHtml_(d.returnNote)}</div>` : ''}
        </div>
      `
      : '';

    return `
      <div class="a4-sheet" style="width:210mm;min-height:297mm;padding:12mm 14mm;margin:0 auto 14px auto;background:#fff;color:#000;box-sizing:border-box;font-family:'Sarabun',sans-serif;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="logo.png" alt="โลโก้โรงเรียน" style="width:52px;height:52px;object-fit:contain;">
            <div>
              <div style="font-size:17px;font-weight:700;line-height:1.2;">ใบมอบตัวนักเรียน (รอบพิเศษ) ปีการศึกษา 2570</div>
              <div style="font-size:13px;">โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม</div>
            </div>
          </div>
          <div style="text-align:right;font-size:12px;">
            <div><b>เลขที่มอบตัว:</b> ${escHtml_(d.enrollId || 'รอออกเลข')}</div>
            <div><b>สถานะ:</b> ${escHtml_(d.enrollStatus || 'รอตรวจ')}</div>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:13px;">
          <tr>
            <td style="border:1px solid #000;padding:8px;vertical-align:top;width:74%;">
              <div style="margin-bottom:4px;"><b>ชื่อ-นามสกุลนักเรียน:</b> ${fullName}</div>
              <div style="margin-bottom:4px;"><b>เลขประจำตัวประชาชน / รหัส G:</b> ${escHtml_(d.idNumber || '-')} &nbsp;|&nbsp; <b>รหัสประจำบ้าน (ท.ร.14):</b> ${escHtml_(d.houseCode || '-')}</div>
              <div style="margin-bottom:4px;"><b>รอบที่สมัคร:</b> ${escHtml_(d.round || '-')} &nbsp;|&nbsp; <b>ประเภท:</b> ${escHtml_(d.subType || 'รอบพิเศษ')}</div>
              <div style="margin-bottom:4px;"><b>แผนการเรียน:</b> ${escHtml_(d.plan1 || '-')}</div>
              <div><b>เบอร์โทรศัพท์ติดต่อ:</b> ${escHtml_(d.phone || '-')} &nbsp;|&nbsp; <b>ชำระให้นักเรียน:</b> ${escHtml_(d.payerName || fullName)}</div>
            </td>
            <td style="border:1px solid #000;padding:8px;text-align:center;vertical-align:middle;width:26%;">
              ${a.photoDataUrl
                ? `<img src="${a.photoDataUrl}" alt="รูปถ่าย 1.5 นิ้ว" style="width:94px;height:124px;object-fit:cover;border:1px solid #000;">`
                : `<div style="width:94px;height:124px;margin:0 auto;border:1px dashed #444;display:flex;align-items:center;justify-content:center;font-size:11.5px;">รูปถ่าย<br>1.5 นิ้ว</div>`
              }
            </td>
          </tr>
        </table>

        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:13px;">
          <tr>
            <td style="border:1px solid #000;padding:7px 8px;width:50%;"><b>การชำระเงิน:</b> โอน ${escHtml_(d.transferAmount || '-')} บาท (${escHtml_(d.transferDateTime || '-')})</td>
            <td style="border:1px solid #000;padding:7px 8px;width:50%;"><b>สถานะการเงิน:</b> ${escHtml_(d.financeStatus || 'รอตรวจสอบยอด')}</td>
          </tr>
          <tr>
            <td colspan="2" style="border:1px solid #000;padding:7px 8px;"><b>เงื่อนไขเอกสารประกอบ:</b> ${docModeText}</td>
          </tr>
        </table>

        <div style="font-size:12.5px;line-height:1.5;border:1px solid #000;padding:8px 10px;margin-bottom:14px;">
          <b>คำรับรองของผู้ปกครองและนักเรียน:</b> ข้าพเจ้ารับรองว่าข้อมูลและสำเนาเอกสารที่ยื่นมอบตัวเป็นความจริงทุกประการ ได้เขียน "สำเนาถูกต้อง" และยินดีปฏิบัติตามระเบียบของโรงเรียนภัทรญาณวิทยา หากมีเอกสารฉบับจริงหรือรายการที่ต้องนำมาส่งเพิ่มเติมในวันเปิดภาคเรียนวันแรก จะดำเนินการให้ครบถ้วน
        </div>

        ${returnBox}

        <table style="width:100%;border-collapse:collapse;margin-top:18px;font-size:13px;">
          <tr>
            <td style="border:1px solid #000;padding:10px;text-align:center;width:50%;height:132px;vertical-align:bottom;">
              ${a.parentSignDataUrl
                ? `<img src="${a.parentSignDataUrl}" alt="ลายเซ็นผู้ปกครอง" style="max-height:68px;max-width:190px;margin:0 auto 4px;display:block;">`
                : '<div style="height:68px;"></div>'
              }
              <div>ลงชื่อ .................................................... ผู้ปกครอง</div>
              <div style="font-size:12px;color:#333;">(....................................................)</div>
            </td>
            <td style="border:1px solid #000;padding:10px;text-align:center;width:50%;height:132px;vertical-align:bottom;">
              ${a.studentSignDataUrl
                ? `<img src="${a.studentSignDataUrl}" alt="ลายเซ็นนักเรียน" style="max-height:68px;max-width:190px;margin:0 auto 4px;display:block;">`
                : '<div style="height:68px;"></div>'
              }
              <div>ลงชื่อ .................................................... นักเรียน</div>
              <div style="font-size:12px;color:#333;">(${fullName})</div>
            </td>
          </tr>
        </table>
      </div>
    `;
  }

  function openSpecialPrintPreview(options) {
    const opts = options || {};
    const targetId = opts.targetId || 'special-a4-target';
    const wrapperId = opts.wrapperId || 'special-print-wrapper';
    const appId = opts.appId || 'sp-main-app';

    const target = document.getElementById(targetId);
    if (!target) return;
    target.innerHTML = buildSpecialEnrollSheetHtml(opts.data, opts.assets);

    document.getElementById(appId)?.classList.add('hidden');
    document.getElementById(wrapperId)?.classList.remove('hidden');
  }

  function closeSpecialPrintPreview(options) {
    const opts = options || {};
    const wrapperId = opts.wrapperId || 'special-print-wrapper';
    const appId = opts.appId || 'sp-main-app';

    document.getElementById(wrapperId)?.classList.add('hidden');
    document.getElementById(appId)?.classList.remove('hidden');
  }

  global.SpecialPrintEnroll = {
    buildSheetHtml: buildSpecialEnrollSheetHtml,
    openPreview: openSpecialPrintPreview,
    closePreview: closeSpecialPrintPreview
  };
})(window);
