import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { TemplateStyle } from '../types/bill';
import { sanitizeFilename } from './formatters';

export interface ExportPdfResult {
  blob: Blob;
  filename: string;
}

/**
 * Renders the invoice DOM node directly to a high-resolution PNG via browser SVG foreignObject
 * (supporting Tailwind v4 styles, crisp webfonts, SVG QR/barcodes) and wraps it in an exact-size PDF.
 */
export async function generateBillPdf(
  element: HTMLElement,
  invoiceNumber: string,
  templateStyle: TemplateStyle
): Promise<ExportPdfResult> {
  const width = element.offsetWidth;
  const height = element.offsetHeight;

  const dataUrl = await toPng(element, {
    quality: 1,
    pixelRatio: 2.5,
    backgroundColor: '#ffffff',
    cacheBust: true,
    width,
    height,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
      boxShadow: 'none',
    },
  });

  const filename = `${sanitizeFilename(invoiceNumber || 'Invoice')}.pdf`;

  if (templateStyle === 'thermal') {
    // 80mm thermal roll width with proportional height
    const pdfWidthMm = 80;
    const pdfHeightMm = Math.max(90, (height / width) * pdfWidthMm);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pdfWidthMm, pdfHeightMm],
    });
    pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidthMm, pdfHeightMm, undefined, 'FAST');
    return {
      blob: pdf.output('blob'),
      filename,
    };
  }

  // Standard A4 portrait (210 x 297 mm) with comfortable margins
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 6;
  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;

  const aspect = height / width;
  let renderW = maxW;
  let renderH = renderW * aspect;

  if (renderH > maxH) {
    renderH = maxH;
    renderW = renderH / aspect;
  }

  const offsetX = (pageWidth - renderW) / 2;
  const offsetY = margin;

  pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, renderW, renderH, undefined, 'FAST');

  return {
    blob: pdf.output('blob'),
    filename,
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
