const RECIPIENT_EMAIL = 'kmajobmate@kmamail.kr';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const recipient = (data.recipientEmail && data.recipientEmail.trim()) || RECIPIENT_EMAIL;
    const applicantName = data.applicantName || '참여자';
    const companyName = data.companyName || '-';
    const consentStatus = data.consentStatus || '-';
    const pdfBase64 = data.pdfBase64;
    const fileName = data.fileName || `매력일자리_취업정보_${applicantName}.pdf`;

    const subject = `[매력일자리 취업정보] ${applicantName} (${companyName})`;
    const body = [
      '매력일자리 참여자 취업 정보 및 개인정보 동의서가 제출되었습니다.',
      '',
      `- 성명: ${applicantName}`,
      `- 취업처명: ${companyName}`,
      `- 개인정보 동의 여부: ${consentStatus}`,
      `- 제출 시각: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}`
    ].join('\n');

    const options = {
      to: recipient,
      subject: subject,
      body: body
    };

    if (pdfBase64) {
      const cleanBase64 = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;
      const bytes = Utilities.base64Decode(cleanBase64);
      options.attachments = [Utilities.newBlob(bytes, 'application/pdf', fileName)];
    }

    MailApp.sendEmail(options);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}