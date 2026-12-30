import { MAX_PDF_IMAGES, MAX_PDF_PAGES } from './limits';

export interface ExtractedPdfImage {
  bytes: Buffer;
  width: number;
  height: number;
  page: number;
}

export interface PdfExtractResult {
  text: string;
  pages: number;
  images: ExtractedPdfImage[];
}

export async function extractPdfContent(buffer: Buffer): Promise<PdfExtractResult> {
  const { extractImages, extractText, getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  try {
    const pages = Math.min(pdf.numPages, MAX_PDF_PAGES);
    const extracted = await extractText(pdf, { mergePages: true });
    const text = Array.isArray(extracted.text) ? extracted.text.join('\n') : extracted.text;
    const images: ExtractedPdfImage[] = [];
    for (let page = 1; page <= pages && images.length < MAX_PDF_IMAGES; page += 1) {
      try {
        const pageImages = await extractImages(pdf, page, { format: 'png' });
        for (const image of pageImages) {
          if (images.length >= MAX_PDF_IMAGES) break;
          if (image.width < 80 || image.height < 80) continue;
          images.push({
            bytes: Buffer.from(image.data),
            width: image.width,
            height: image.height,
            page
          });
        }
      } catch (error) {
        console.error('[pdf] image page', page, error);
      }
    }
    return { text: text.slice(0, 80_000), pages: pdf.numPages, images };
  } finally {
    await pdf.loadingTask.destroy();
  }
}
