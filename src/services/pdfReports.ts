import { jsPDF } from 'jspdf';

export interface PdfSection {
  heading: string;
  lines: string[];
}

export function generateEwattPdf(options: {
  filename: string;
  title: string;
  subtitle: string;
  sections: PdfSection[];
  disclaimer?: string;
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const usableWidth = pageWidth - margin * 2;
  let y = 52;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('E-WATT  |  POWER WITH ENERGY', margin, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on ${new Date().toLocaleString('en-IN')}  •  India Energy Intelligence & Consumer Rights`, margin, y);

  y += 14;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);

  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(options.title, usableWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 18;

  if (options.subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    const subLines = doc.splitTextToSize(options.subtitle, usableWidth);
    doc.text(subLines, margin, y);
    y += subLines.length * 14 + 10;
  }

  for (const section of options.sections) {
    if (y > 740) {
      doc.addPage();
      y = 52;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(2, 132, 199);
    doc.text(section.heading, margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    for (const line of section.lines) {
      const wrapped = doc.splitTextToSize(line, usableWidth);
      if (y + wrapped.length * 14 > 770) {
        doc.addPage();
        y = 52;
      }
      doc.text(wrapped, margin, y);
      y += wrapped.length * 13.5 + 4;
    }
    y += 10;
  }

  if (options.disclaimer) {
    if (y > 730) {
      doc.addPage();
      y = 52;
    }
    y += 8;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    const discLines = doc.splitTextToSize(options.disclaimer, usableWidth);
    doc.text(discLines, margin, y);
  }

  doc.save(options.filename);
}
