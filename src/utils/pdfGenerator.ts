import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const loadImageAsDataURL = (src: string, width?: number, height?: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      // Use specified dimensions or natural dimensions
      canvas.width = width || img.naturalWidth;
      canvas.height = height || img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } else {
        reject(new Error('Failed to get canvas context'));
      }
    };
    img.onerror = reject;
    img.src = src;
  });
};

export const generatePDF = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    // Clone the element to avoid modifying the original
    const clonedElement = element.cloneNode(true) as HTMLElement;
    clonedElement.style.position = 'absolute';
    clonedElement.style.left = '-9999px';
    document.body.appendChild(clonedElement);

    // Convert all images to data URLs in the clone and fix dimensions
    const images = clonedElement.querySelectorAll('img');
    const originalImages = element.querySelectorAll('img');

    const imagePromises = Array.from(images).map(async (img, index) => {
      const originalImg = originalImages[index];
      const originalSrc = img.src;

      try {
        // Get the target dimensions - use HTML width/height attributes if available, otherwise computed style
        let widthPx = originalImg.hasAttribute('width') ? parseInt(originalImg.getAttribute('width')!) : parseInt(window.getComputedStyle(originalImg).width);
        let heightPx = originalImg.hasAttribute('height') ? parseInt(originalImg.getAttribute('height')!) : parseInt(window.getComputedStyle(originalImg).height);

        // Pre-render the image at exact dimensions to a canvas
        const dataURL = await loadImageAsDataURL(originalSrc, widthPx, heightPx);

        // Replace with the pre-rendered data URL
        img.src = dataURL;

        // Set explicit attributes and styles
        img.setAttribute('width', widthPx.toString());
        img.setAttribute('height', heightPx.toString());
        img.style.cssText = `width: ${widthPx}px !important; height: ${heightPx}px !important; max-width: ${widthPx}px !important; max-height: ${heightPx}px !important; min-width: ${widthPx}px !important; min-height: ${heightPx}px !important; object-fit: contain !important;`;
      } catch (error) {
        console.error('Failed to load image:', originalSrc, error);
      }
    });

    await Promise.all(imagePromises);

    const canvas = await html2canvas(clonedElement, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: clonedElement.scrollWidth,
      windowHeight: clonedElement.scrollHeight,
    });

    // Clean up cloned element
    document.body.removeChild(clonedElement);

    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    const pdf = new jsPDF('p', 'mm', 'a4');
    let position = 0;

    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
  }
};

export const downloadAsHTML = (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${filename}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @media print {
      @page {
        size: letter;
        margin: 0.5in;
      }
    }
  </style>
</head>
<body class="bg-gray-100 p-8">
  ${element.outerHTML}
</body>
</html>
  `;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
