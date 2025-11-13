export const shareViaEmail = (invoiceNumber: string, clientEmail: string, clientName: string) => {
  const subject = encodeURIComponent(`Invoice #${invoiceNumber} - Roberto's Auto Services`);
  const body = encodeURIComponent(
    `Dear ${clientName},\n\nPlease find attached your invoice #${invoiceNumber} from Roberto's Auto Services.\n\nThank you for your business.\n\nBest regards,\nRoberto's Auto Services`
  );

  window.open(`mailto:${clientEmail}?subject=${subject}&body=${body}`);
};

export const shareViaWhatsApp = (invoiceNumber: string, phone: string) => {
  const cleanPhone = phone.replace(/\D/g, '');
  const message = encodeURIComponent(
    `Hello! Your invoice #${invoiceNumber} from Roberto's Auto Services is ready. Thank you for your business!`
  );

  window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
};

export const copyInvoiceLink = async (invoiceId: string) => {
  const url = `${window.location.origin}?invoice=${invoiceId}`;

  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch (err) {
    return false;
  }
};

export const shareInvoice = async (invoiceNumber: string, clientName: string) => {
  if (navigator.share) {
    try {
      await navigator.share({
        title: `Invoice #${invoiceNumber}`,
        text: `Invoice #${invoiceNumber} for ${clientName} - Roberto's Auto Services`,
        url: window.location.href,
      });
      return true;
    } catch (err) {
      return false;
    }
  }
  return false;
};
