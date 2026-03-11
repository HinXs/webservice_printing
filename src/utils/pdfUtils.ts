import { PDFDocument } from 'pdf-lib';

export async function getPdfPageCount(buffer: Buffer): Promise<number> {
  try {
    const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    return pdfDoc.getPageCount();
  } catch (error) {
    console.error('Error reading PDF:', error);
    throw new Error('Gagal membaca file PDF. Pastikan file valid.');
  }
}
