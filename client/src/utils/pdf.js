import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportElementToPDF(elementId, filename = 'question-paper.pdf') {
  const el = document.getElementById(elementId);
  if (!el) throw new Error('Preview element not found');

  const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('p', 'pt', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgWidth = pageWidth - 40; // 20pt margins left/right
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let position = 20;
  let heightLeft = imgHeight;

  pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);
  heightLeft -= pageHeight - 40; // account for top/bottom margins

  while (heightLeft > 0) {
    pdf.addPage();
    position = 20 - (imgHeight - heightLeft);
    pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - 40;
  }

  pdf.save(filename);
}
