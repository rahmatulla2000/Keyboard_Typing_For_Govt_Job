/**
 * Original Bangla Typing Certificate PDF Generator
 * Uses jsPDF vector graphics with custom indigo & gold double border,
 * rosette seal, and verified test metrics.
 */
import jsPDF from 'jspdf';

export interface CertificatePdfParams {
  recipientName: string;
  testTitle: string;
  mode: 'AVRO' | 'BIJOY' | 'ENGLISH';
  wpm: number;
  accuracy: number;
  durationMinutes: number;
  certificateCode: string;
  issuedDate?: Date;
}

export function generateCertificatePdf({
  recipientName,
  testTitle,
  mode,
  wpm,
  accuracy,
  durationMinutes,
  certificateCode,
  issuedDate = new Date(),
}: CertificatePdfParams) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297;
  const H = 210;

  // Soft cream/white background
  doc.setFillColor(250, 251, 255);
  doc.rect(0, 0, W, H, 'F');

  // Outer indigo border
  doc.setDrawColor(67, 56, 202); // #4338ca
  doc.setLineWidth(2.2);
  doc.rect(10, 10, W - 20, H - 20);

  // Inner gold accent border
  doc.setDrawColor(217, 119, 6); // #d97706
  doc.setLineWidth(0.7);
  doc.rect(14, 14, W - 28, H - 28);

  // Corner decorative accents
  const corners = [
    [14, 14],
    [W - 22, 14],
    [14, H - 22],
    [W - 22, H - 22],
  ];
  doc.setFillColor(67, 56, 202);
  for (const [cx, cy] of corners) {
    doc.rect(cx, cy, 8, 8, 'F');
  }

  // Left vector ribbon + rosette seal
  const sealX = 56;
  const sealY = 104;

  // Ribbons
  doc.setFillColor(55, 48, 163);
  doc.triangle(sealX - 13, sealY + 18, sealX - 3, sealY + 18, sealX - 18, sealY + 55, 'F');
  doc.triangle(sealX + 3, sealY + 18, sealX + 13, sealY + 18, sealX + 18, sealY + 55, 'F');

  // Outer gold ring
  doc.setFillColor(245, 158, 11);
  doc.circle(sealX, sealY, 25, 'F');

  // Inner indigo badge
  doc.setFillColor(79, 70, 229);
  doc.circle(sealX, sealY, 21, 'F');

  // Seal text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(mode === 'ENGLISH' ? 'ENGLISH' : 'BANGLA', sealX, sealY - 3, { align: 'center' });
  doc.text('TYPING', sealX, sealY + 4, { align: 'center' });
  doc.setFontSize(7.5);
  doc.setTextColor(253, 230, 138);
  doc.text('VERIFIED', sealX, sealY + 11, { align: 'center' });

  // Main Header (Right/Center-Right area)
  const contentX = 185;

  doc.setTextColor(67, 56, 202);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TYPING BANGLA & ENGLISH ASSESSMENT BOARD', contentX, 34, { align: 'center' });

  doc.setTextColor(17, 24, 39);
  doc.setFontSize(28);
  doc.text('CERTIFICATE OF EXCELLENCE', contentX, 48, { align: 'center' });

  // Divider line
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.8);
  doc.line(105, 55, 265, 55);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('This certificate is proudly presented to', contentX, 68, { align: 'center' });

  // Recipient Name
  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text(recipientName || 'Bangla Typing Candidate', contentX, 82, { align: 'center' });

  // Underline for name
  doc.setDrawColor(199, 210, 254);
  doc.setLineWidth(0.5);
  doc.line(120, 86, 250, 86);

  // Achievement description
  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.text(
    `for successfully completing the ${durationMinutes}-minute ${mode} Typing Assessment:`,
    contentX,
    97,
    { align: 'center' }
  );

  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(testTitle, contentX, 106, { align: 'center' });

  // Metrics Box
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(165, 180, 252);
  doc.roundedRect(108, 117, 154, 32, 3, 3, 'FD');

  // Vertical dividers in metrics box
  doc.line(159, 122, 159, 144);
  doc.line(211, 122, 211, 144);

  // WPM
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('TYPING SPEED', 133.5, 126, { align: 'center' });
  doc.setTextColor(67, 56, 202);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${wpm} WPM`, 133.5, 139, { align: 'center' });

  // Accuracy
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('ACCURACY', 185, 126, { align: 'center' });
  doc.setTextColor(5, 150, 105);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${accuracy}%`, 185, 139, { align: 'center' });

  // Mode
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('LAYOUT MODE', 236.5, 126, { align: 'center' });
  doc.setTextColor(124, 58, 237);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(mode, 236.5, 139, { align: 'center' });

  // Footer: Date & Certificate ID & Signature line
  const dateStr = issuedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Issued Date: ${dateStr}`, 110, 170);
  doc.text(`Certificate ID: ${certificateCode}`, 110, 177);

  doc.setDrawColor(107, 114, 128);
  doc.line(210, 170, 262, 170);
  doc.setFontSize(9.5);
  doc.text('Typing Bangla and English', 236, 176, { align: 'center' });

  doc.save(`${certificateCode}.pdf`);
}
