import { jsPDF } from "jspdf";

export function generatePhysicsPdf(chapter: string, content: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 40;
  const top = 50;
  const lineHeight = 18;
  const pageWidth = doc.internal.pageSize.getWidth() - left * 2;

  const header = "CLASS 12 PHYSICS VAULT - ND ENTERPRISE";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(header, left, top);

  doc.setFontSize(18);
  doc.text(chapter, left, top + 30);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);

  const bullets = content.split("\n").filter((l) => l.trim().length);
  let y = top + 60;
  bullets.forEach((line) => {
    const clean = line.replace(/^[-•]\s?/, "");
    const wrapped = doc.splitTextToSize(`• ${clean}`, pageWidth);
    doc.text(wrapped, left, y);
    y += wrapped.length * lineHeight;
    if (y > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      doc.text(header, left, top);
      y = top + 40;
    }
  });

  return doc;
}

export function generatePhysicsPdfFromNotes(chapter: string, summaries: string[]) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 40;
  const top = 50;
  const lineHeight = 18;
  const pageWidth = doc.internal.pageSize.getWidth() - left * 2;

  const header = "CLASS 12 PHYSICS VAULT - ND ENTERPRISE";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(header, left, top);

  doc.setFontSize(18);
  doc.text(chapter, left, top + 30);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);

  let y = top + 60;
  summaries.forEach((sum, idx) => {
    if (idx > 0) {
      doc.setFontSize(12);
      doc.text(`Session ${idx + 1}`, left, y);
      y += lineHeight;
    }
    const bullets = sum.split("\n").filter((l) => l.trim().length);
    bullets.forEach((line) => {
      const clean = line.replace(/^[-•]\s?/, "");
      const wrapped = doc.splitTextToSize(`• ${clean}`, pageWidth);
      if (y + wrapped.length * lineHeight > doc.internal.pageSize.getHeight() - 60) {
        doc.addPage();
        doc.setFontSize(12);
        doc.text(header, left, top);
        y = top + 40;
      }
      doc.text(wrapped, left, y);
      y += wrapped.length * lineHeight;
    });
    y += lineHeight / 2;
  });

  return doc;
}
