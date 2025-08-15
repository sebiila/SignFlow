import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

/**
 * Generate a signed PDF with embedded signatures, names, emails, and dates
 */
export const generateSignedPdf = async (originalPdfBuffer, signatures) => {
  try {
    // Validate inputs
    if (!originalPdfBuffer || originalPdfBuffer.length === 0) {
      throw new Error('Original PDF buffer is empty or invalid');
    }

    if (!signatures || signatures.length === 0) {
      throw new Error('No signatures provided');
    }

    // Load the original PDF
    const pdfDoc = await PDFDocument.load(originalPdfBuffer);

    // Get the first page for signature placement
    const pages = pdfDoc.getPages();

    if (pages.length === 0) {
      throw new Error('PDF has no pages');
    }

    // Get a standard font
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontSize = 12;
    const smallFontSize = 10;

    // Process each signature
    signatures.forEach((signature, index) => {
      if (!signature.signatureData || signature.signatureData.length === 0) {
        return;
      }

      signature.signatureData.forEach((sigData, sigIndex) => {
        const pageIndex = sigData.pageIndex; // Already 0-based
        const page = pages[pageIndex];

        if (!page) {
          console.warn(`Page ${pageIndex} not found, skipping signature`);
          return;
        }

        const { width, height } = page.getSize();

        // Calculate position (convert from percentage to absolute coordinates)
        const x = (sigData.x / 100) * width;
        const y = height - (sigData.y / 100) * height; // Flip Y coordinate

        // Draw signature box
        const boxWidth = 200;
        const boxHeight = 80;

        page.drawRectangle({
          x: x - 5,
          y: y - 5,
          width: boxWidth + 10,
          height: boxHeight + 10,
          borderWidth: 1,
          borderColor: rgb(0, 0, 0),
          color: rgb(1, 1, 1), // White background
        });

        // Draw signature line
        page.drawLine({
          start: { x: x, y: y + 20 },
          end: { x: x + boxWidth, y: y + 20 },
          thickness: 2,
          color: rgb(0, 0, 0),
        });

        // Draw signature text (simulated signature)
        page.drawText('SIGNED', {
          x: x + 10,
          y: y + 25,
          size: 12,
          font: font,
          color: rgb(0, 0, 0),
        });

        // Draw name
        page.drawText(`Name: ${signature.signerName || 'N/A'}`, {
          x: x + 10,
          y: y + 5,
          size: smallFontSize,
          font: font,
          color: rgb(0, 0, 0),
        });

        // Draw email
        page.drawText(`Email: ${signature.signerEmail || 'N/A'}`, {
          x: x + 10,
          y: y - 10,
          size: smallFontSize,
          font: font,
          color: rgb(0, 0, 0),
        });

        // Draw date
        const signedDate = new Date(signature.signedAt).toLocaleDateString();
        page.drawText(`Date: ${signedDate}`, {
          x: x + 10,
          y: y - 25,
          size: smallFontSize,
          font: font,
          color: rgb(0, 0, 0),
        });

        // Draw page number
        page.drawText(`Page: ${pageIndex + 1}`, {
          x: x + 10,
          y: y - 40,
          size: smallFontSize,
          font: font,
          color: rgb(0.5, 0.5, 0.5),
        });
      });
    });

    // Save the modified PDF
    const signedPdfBytes = await pdfDoc.save();
    // Convert Uint8Array to Buffer for MongoDB storage
    return Buffer.from(signedPdfBytes);
  } catch (error) {
    console.error('Error generating signed PDF:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Generate a thumbnail from the first page of a PDF
 */
export const generatePdfThumbnail = async pdfBuffer => {
  try {
    // For now, return a placeholder thumbnail
    // In a production environment, you might want to use a library like sharp or jimp
    // to convert the first page to an image
    return null;
  } catch (error) {
    console.error('Error generating thumbnail:', error);
    return null;
  }
};
