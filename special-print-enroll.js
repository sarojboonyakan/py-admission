/**
 * ตัวสร้างใบมอบตัวรอบพิเศษ (A4) - โรงเรียนภัทรญาณวิทยา
 * ใช้งานร่วมกับ special-enroll.html
 */
window.SpecialPrintEnroll = (function () {
  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatThaiDateTimeNow() {
    try {
      const now = new Date();
      return now.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (e) {
      return '';
    }
  }

  function buildSheetHtml(data, assets) {
    const fullName = `${data.prefix || ''}${data.firstName || ''} ${data.lastName || ''}`.trim() || '-';
    const enrollId = data.enrollId || 'รอออกรหัสเมื่อบันทึกสำเร็จ';
    const enrollStatus = data.enrollStatus || 'รอตรวจ';
    const guardianModeText = data.guardianDocMode === 'GUARDIAN_ONLY'
      ? `ใช้เอกสารผู้ปกครองแทนบิดา/มารดา (${data.guardianReason || 'ไม่ได้ระบุเหตุผล'})`
      : 'เอกสารบิดา-มารดาตามปกติ';

    const photoHtml = assets && assets.photoDataUrl
      ? `<img src="${assets.photoDataUrl}" alt="รูปถ่าย 1.5 นิ้ว" style="width:100%;height:100%;object-fit:cover;display:block;">`
      : `<div style="font-size:10px;color:#64748b;text-align:center;line-height:1.3;">รูปถ่าย<br>1.5 นิ้ว</div>`;

    const parentSignHtml = assets && assets.parentSignDataUrl
      ? `<img src="${assets.parentSignDataUrl}" alt="ลายเซ็นผู้ปกครอง" style="max-height:48px;max-width:170px;object-fit:contain;margin:0 auto;display:block;">`
      : `<div style="height:48px;"></div>`;

    const studentSignHtml = assets && assets.studentSignDataUrl
      ? `<img src="${assets.studentSignDataUrl}" alt="ลายเซ็นนักเรียน" style="max-height:48px;max-width:170px;object-fit:contain;margin:0 auto;display:block;">`
      : `<div style="height:48px;"></div>`;

    return `
      <div class="a4-sheet" style="
        width: 210mm;
        min-height: 297mm;
        margin: 0 auto 16px auto;
        padding: 14mm 15mm 12mm 15mm;
        background: #ffffff;
        color: #0f172a;
        font-family: 'Sarabun', sans-serif;
        box-sizing: border-box;
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.14);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      ">
        <div>
          <!-- ส่วนหัว -->
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-bottom:2px solid #be185d;padding-bottom:10px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <img src="logo.png" alt="โลโก้โรงเรียน" style="width:62px;height:62px;object-fit:contain;">
              <div>
                <div style="font-size:19px;font-weight:700;color:#831843;line-height:1.25;">
                  ใบมอบตัวนักเรียนออนไลน์ (รอบพิเศษ)
                </div>
                <div style="font-size:14px;font-weight:600;color:#1e293b;">
                  โรงเรียนภัทรญาณวิทยา อำเภอนครชัยศรี จังหวัดนครปฐม
                </div>
                <div style="font-size:12px;color:#475569;margin-top:2px;">
                  ประจำปีการศึกษา 2570 • รหัสอ้างอิง: <b>${esc(enrollId)}</b> • สถานะ: <b>${esc(enrollStatus)}</b>
                </div>
              </div>
            </div>
            <!-- กรอบรูป 1.5 นิ้ว -->
            <div style="
              width: 30mm;
              height: 40mm;
              border: 1px solid #94a3b8;
              background: #f8fafc;
              display: flex;
              align-items: center;
              justify-content: center;
              overflow: hidden;
              flex-shrink: 0;
            ">
              ${photoHtml}
            </div>
          </div>

          <!-- ส่วนที่ 1: ข้อมูลผู้สมัคร -->
          <div style="margin-bottom:14px;">
            <div style="background:#fce7f3;color:#831843;font-weight:700;font-size:13.5px;padding:5px 10px;border-left:4px solid #db2777;margin-bottom:8px;">
              1. ข้อมูลผู้มอบตัว
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              <tr>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;width:55%;"><b>ชื่อ-นามสกุล:</b> ${esc(fullName)}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;width:45%;"><b>เลขประจำตัวประชาชน / รหัส G:</b> ${esc(data.idNumber || '-')}</td>
              </tr>
              <tr>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;"><b>รหัสประจำบ้าน 11 หลัก (ท.ร.14):</b> ${esc(data.houseCode || '-')}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;"><b>เบอร์โทรศัพท์ติดต่อ:</b> ${esc(data.phone || '-')}</td>
              </tr>
              <tr>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;"><b>รอบที่สมัคร:</b> ${esc(data.round || '-')} (${esc(data.subType || 'รอบพิเศษ')})</td>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;"><b>เลขที่ใบสมัครเดิม (ถ้ามี):</b> ${esc(data.appNo || '-')}</td>
              </tr>
              <tr>
                <td colspan="2" style="border:1px solid #cbd5e1;padding:6px 10px;"><b>แผนการเรียนที่ประสงค์สมัคร:</b> ${esc(data.plan1 || '-')}</td>
              </tr>
            </table>
          </div>

          <!-- ส่วนที่ 2: ข้อมูลเอกสารประกอบ -->
          <div style="margin-bottom:14px;">
            <div style="background:#fce7f3;color:#831843;font-weight:700;font-size:13.5px;padding:5px 10px;border-left:4px solid #db2777;margin-bottom:8px;">
              2. รายการเอกสารประกอบการมอบตัวออนไลน์
            </div>
            <div style="border:1px solid #cbd5e1;padding:8px 12px;font-size:12.5px;line-height:1.65;">
              <div>• สำเนา ปพ.1:ป (ม.1) / ปพ.1:บ (ม.4) &nbsp;&nbsp; • สำเนาทะเบียนบ้านนักเรียน &nbsp;&nbsp; • สำเนาบัตรประจำตัวประชาชนนักเรียน</div>
              <div>• สำเนาใบสูติบัตรนักเรียน (ถ้ามี) &nbsp;&nbsp; • เอกสารเพิ่มเติม/เปลี่ยนชื่อ-สกุล (ถ้ามี)</div>
              <div>• <b>รูปแบบเอกสารผู้ปกครอง:</b> ${esc(guardianModeText)}</div>
              <div style="font-size:11.5px;color:#475569;margin-top:4px;">
                * หมายเหตุ: หากเจ้าหน้าที่ตรวจพบเอกสารไม่สมบูรณ์หรือตีกลับ ขอให้ผู้ปกครองนำฉบับจริง/ฉบับแก้ไขมาส่งในวันเปิดภาคเรียนวันแรก (ไม่ต้องอัปโหลดซ้ำในเว็บไซต์)
              </div>
            </div>
          </div>

          <!-- ส่วนที่ 3: ข้อมูลการชำระเงิน -->
          <div style="margin-bottom:14px;">
            <div style="background:#e0f2fe;color:#075985;font-weight:700;font-size:13.5px;padding:5px 10px;border-left:4px solid #0284c7;margin-bottom:8px;">
              3. ข้อมูลการชำระเงินและหลักฐานการโอน
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              <tr>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;width:55%;"><b>ชำระให้นักเรียน:</b> ${esc(data.payerName || fullName)}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;width:45%;"><b>ยอดเงินที่โอน:</b> ${esc(data.transferAmount || '-')} บาท</td>
              </tr>
              <tr>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;"><b>วัน-เวลาที่โอน:</b> ${esc(data.transferDateTime || '-')}</td>
                <td style="border:1px solid #cbd5e1;padding:6px 10px;"><b>เลขที่อ้างอิงสลิป:</b> ${esc(data.slipRefNo || '-')}</td>
              </tr>
            </table>
          </div>

          <!-- คำรับรอง -->
          <div style="border:1px dashed #94a3b8;background:#f8fafc;padding:9px 12px;font-size:12px;line-height:1.55;margin-bottom:18px;">
            ข้าพเจ้าขอรับรองว่าข้อมูลและเอกสารที่แนบผ่านระบบมอบตัวออนไลน์ทั้งหมดเป็นความจริงทุกประการ และยินยอมให้โรงเรียนภัทรญาณวิทยาตรวจสอบข้อมูลตามระเบียบของโรงเรียน รวมถึงนำเอกสารฉบับจริงมาแสดงเมื่อโรงเรียนเรียกตรวจสอบในวันเปิดภาคเรียน
          </div>

          <!-- ลายมือชื่อ -->
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px;">
            <tr>
              <td style="width:50%;text-align:center;vertical-align:bottom;padding:6px 12px;">
                ${parentSignHtml}
                <div style="border-top:1px solid #64748b;margin:4px 18px 4px 18px;"></div>
                <div>ลงชื่อผู้ปกครอง</div>
                <div style="font-size:11.5px;color:#475569;margin-top:2px;">วันที่ ${esc(formatThaiDateTimeNow())}</div>
              </td>
              <td style="width:50%;text-align:center;vertical-align:bottom;padding:6px 12px;">
                ${studentSignHtml}
                <div style="border-top:1px solid #64748b;margin:4px 18px 4px 18px;"></div>
                <div>ลงชื่อนักเรียน</div>
                <div style="font-size:11.5px;color:#475569;margin-top:2px;">( ${esc(fullName)} )</div>
              </td>
            </tr>
          </table>
        </div>

        <!-- ส่วนล่างสำหรับเจ้าหน้าที่ -->
        <div style="border-top:1px solid #cbd5e1;padding-top:10px;font-size:12px;color:#334155;">
          <div style="font-weight:700;margin-bottom:6px;">สำหรับเจ้าหน้าที่โรงเรียนภัทรญาณวิทยา</div>
          <div style="display:flex;justify-content:space-between;gap:16px;">
            <div style="flex:1;">
              <div>☐ เอกสารครบถ้วน &nbsp; ☐ มีเงื่อนไข/ส่งเพิ่มวันเปิดเทอม</div>
              <div style="margin-top:14px;">ลงชื่อ................................................ (เจ้าหน้าที่รับสมัคร)</div>
            </div>
            <div style="flex:1;">
              <div>☐ ตรวจสอบยอดเงินเข้าบัญชีเรียบร้อยแล้ว</div>
              <div style="margin-top:14px;">ลงชื่อ................................................ (เจ้าหน้าที่การเงิน)</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openPreview(options) {
    const opts = options || {};
    const wrapper = document.getElementById('special-print-wrapper');
    const target = document.getElementById('special-a4-target');
    const mainApp = document.getElementById('sp-main-app');
    if (!wrapper || !target) return;

    target.innerHTML = buildSheetHtml(opts.data || {}, opts.assets || {});
    if (mainApp) mainApp.classList.add('hidden');
    wrapper.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closePreview() {
    const wrapper = document.getElementById('special-print-wrapper');
    const mainApp = document.getElementById('sp-main-app');
    if (wrapper) wrapper.classList.add('hidden');
    if (mainApp) mainApp.classList.remove('hidden');
  }

  return { openPreview, closePreview };
})();
