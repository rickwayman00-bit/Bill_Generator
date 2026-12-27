import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { TemplateStyle } from '../types/bill';
import { sanitizeFilename } from './formatters';

export interface ExportPdfResult {
  blob: Blob;
  filename: string;
}

/**
 * Renders an unscaled off-screen clone of the invoice after fonts finish loading
 * so preview zoom, scrollbars, and font loading never cause overlap, clipping, or distortion.
 */
export async function generateBillPdf(
  element: HTMLElement,
  invoiceNumber: string,
  templateStyle: TemplateStyle
): Promise<ExportPdfResult> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed even if font readiness promise rejects
    }
  }

  const logicalWidth = templateStyle === 'thermal' ? 332 : 794;

  // Create an isolated, unscaled off-screen host so CSS transforms / parent clipping cannot affect capture
  const sandbox = document.createElement('div');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-10000px';
  sandbox.style.top = '0';
  sandbox.style.width = `${logicalWidth}px`;
  sandbox.style.margin = '0';
  sandbox.style.padding = '0';
  sandbox.style.background = '#ffffff';
  sandbox.style.pointerEvents = 'none';
  sandbox.style.zIndex = '-1';

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.transform = 'none';
  clone.style.transformOrigin = 'top left';
  clone.style.width = `${logicalWidth}px`;
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.borderRadius = '0';
  clone.classList.remove('ring-1', 'ring-[#cbd5e1]/80');

  sandbox.appendChild(clone);
  document.body.appendChild(sandbox);

  try {
    // Allow browser layout engine to settle fonts & box heights on the unscaled clone
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

    const captureWidth = Math.ceil(clone.scrollWidth || logicalWidth);
    const captureHeight = Math.ceil(clone.scrollHeight || clone.offsetHeight || 400);

    const dataUrl = await toPng(clone, {
      quality: 1,
      pixelRatio: 2.5,
      backgroundColor: '#ffffff',
      cacheBust: true,
      width: captureWidth,
      height: captureHeight,
      style: {
        transform: 'none',
        margin: '0',
      },
    });

    const filename = `${sanitizeFilename(invoiceNumber || 'Invoice')}.pdf`;

    if (templateStyle === 'thermal') {
      // Exact 80mm thermal roll width with preserved 1:1 aspect ratio in portrait mode
      const pdfWidthMm = 80;
      const imgHeightMm = (captureHeight / captureWidth) * pdfWidthMm;
      const pdfHeightMm = Math.max(105, imgHeightMm);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidthMm, pdfHeightMm],
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidthMm, imgHeightMm, undefined, 'FAST');
      return {
        blob: pdf.output('blob'),
        filename,
      };
    }

    // Standard A4 portrait (210 x 297 mm) with crisp balanced margins
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const marginX = 10;
    const marginY = 10;
    const maxW = pageWidth - marginX * 2;
    const maxH = pageHeight - marginY * 2;

    const aspect = captureHeight / captureWidth;
    let renderW = maxW;
    let renderH = renderW * aspect;

    if (renderH > maxH) {
      renderH = maxH;
      renderW = renderH / aspect;
    }

    const offsetX = (pageWidth - renderW) / 2;
    const offsetY = marginY;

    pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, renderW, renderH, undefined, 'FAST');

    return {
      blob: pdf.output('blob'),
      filename,
    };
  } finally {
    document.body.removeChild(sandbox);
  }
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
