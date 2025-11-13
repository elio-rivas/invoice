import type { FormData } from '../components/InvoiceForm';

export interface StoredInvoice extends FormData {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  totalParts: number;
  totalLabor: number;
  taxAmount: number;
  grandTotal: number;
}

const STORAGE_KEY = 'invoices_data';

export const generateInvoiceNumber = (existingInvoices: StoredInvoice[]): string => {
  if (existingInvoices.length === 0) {
    return '67890';
  }

  const numbers = existingInvoices
    .map(inv => parseInt(inv.invoiceNumber))
    .filter(num => !isNaN(num));

  const maxNumber = Math.max(...numbers, 67889);
  return (maxNumber + 1).toString();
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const calculateTotals = (data: FormData) => {
  const totalParts = data.parts.reduce((sum, part) => sum + part.line_total, 0);
  const totalLabor = data.services.reduce((sum, service) => sum + service.cost, 0);
  const subtotal = totalParts + totalLabor;
  const taxAmount = (subtotal * data.taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  return { totalParts, totalLabor, taxAmount, grandTotal };
};

export const saveInvoice = (data: FormData): StoredInvoice => {
  const invoices = getAllInvoices();
  const totals = calculateTotals(data);

  const newInvoice: StoredInvoice = {
    ...data,
    id: generateId(),
    invoiceNumber: generateInvoiceNumber(invoices),
    createdAt: new Date().toISOString(),
    ...totals,
  };

  invoices.push(newInvoice);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));

  return newInvoice;
};

export const updateInvoice = (id: string, data: FormData, existingInvoiceNumber?: string): StoredInvoice => {
  const invoices = getAllInvoices();
  const totals = calculateTotals(data);
  const existingInvoice = invoices.find(inv => inv.id === id);

  const updatedInvoice: StoredInvoice = {
    ...data,
    id: id,
    invoiceNumber: existingInvoiceNumber || (existingInvoice?.invoiceNumber) || generateInvoiceNumber(invoices),
    createdAt: existingInvoice?.createdAt || new Date().toISOString(),
    ...totals,
  };

  const filteredInvoices = invoices.filter(inv => inv.id !== id);
  filteredInvoices.push(updatedInvoice);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredInvoices));

  return updatedInvoice;
};

export const getAllInvoices = (): StoredInvoice[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading invoices:', error);
    return [];
  }
};

export const getInvoiceById = (id: string): StoredInvoice | undefined => {
  const invoices = getAllInvoices();
  return invoices.find(inv => inv.id === id);
};

export const searchInvoices = (query: string): StoredInvoice[] => {
  const invoices = getAllInvoices();
  const lowerQuery = query.toLowerCase().trim();

  if (!lowerQuery) {
    return invoices;
  }

  return invoices.filter(inv =>
    inv.clientName.toLowerCase().includes(lowerQuery) ||
    inv.invoiceNumber.toLowerCase().includes(lowerQuery) ||
    (inv.vehicle?.license_plate && inv.vehicle.license_plate.toLowerCase().includes(lowerQuery))
  );
};

export const deleteInvoice = (id: string): boolean => {
  try {
    const invoices = getAllInvoices();
    const filtered = invoices.filter(inv => inv.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting invoice:', error);
    return false;
  }
};

export const exportToCSV = (): string => {
  const invoices = getAllInvoices();

  const headers = [
    'Invoice Number',
    'Type',
    'Date',
    'Client Name',
    'Client Address',
    'Client Phone',
    'Client Email',
    'Terms Days',
    'Vehicle License Plate',
    'Vehicle VIN',
    'Vehicle Year',
    'Vehicle Make',
    'Vehicle Model',
    'Vehicle Engine',
    'Vehicle Transmission',
    'Vehicle Traction',
    'Vehicle Millage',
    'Vehicle Fuel',
    'Parts JSON',
    'Services JSON',
    'Tax Rate',
    'Total Parts',
    'Total Labor',
    'Tax Amount',
    'Grand Total',
    'Created At'
  ];

  const rows = invoices.map(inv => [
    inv.invoiceNumber,
    inv.type,
    inv.invoiceDate,
    inv.clientName,
    inv.clientAddress,
    inv.clientPhone,
    inv.clientEmail,
    inv.termsDays,
    inv.vehicle.license_plate,
    inv.vehicle.vin_number,
    inv.vehicle.year,
    inv.vehicle.make,
    inv.vehicle.model,
    inv.vehicle.engine,
    inv.vehicle.transmission,
    inv.vehicle.traction,
    inv.vehicle.millage,
    inv.vehicle.fuel,
    JSON.stringify(inv.parts),
    JSON.stringify(inv.services),
    inv.taxRate,
    inv.totalParts,
    inv.totalLabor,
    inv.taxAmount,
    inv.grandTotal,
    inv.createdAt
  ].map(field => {
    const str = String(field || '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }));

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  return csvContent;
};

export const downloadCSV = () => {
  const csv = exportToCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `invoices-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importFromCSV = (csvContent: string): boolean => {
  try {
    const lines = csvContent.split('\n').filter(line => line.trim());

    if (lines.length < 2) {
      throw new Error('CSV file is empty or invalid');
    }

    const invoices: StoredInvoice[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values: string[] = [];
      let currentValue = '';
      let insideQuotes = false;

      for (let j = 0; j < lines[i].length; j++) {
        const char = lines[i][j];

        if (char === '"') {
          if (insideQuotes && lines[i][j + 1] === '"') {
            currentValue += '"';
            j++;
          } else {
            insideQuotes = !insideQuotes;
          }
        } else if (char === ',' && !insideQuotes) {
          values.push(currentValue);
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue);

      if (values.length >= 26) {
        const invoice: StoredInvoice = {
          id: generateId(),
          invoiceNumber: values[0],
          type: values[1] as 'invoice' | 'estimation',
          invoiceDate: values[2],
          clientName: values[3],
          clientAddress: values[4],
          clientPhone: values[5],
          clientEmail: values[6],
          termsDays: parseInt(values[7]) || 30,
          vehicle: {
            license_plate: values[8],
            vin_number: values[9],
            year: parseInt(values[10]) || new Date().getFullYear(),
            make: values[11],
            model: values[12],
            engine: values[13],
            transmission: values[14],
            traction: values[15],
            millage: parseInt(values[16]) || 0,
            fuel: values[17],
          },
          parts: JSON.parse(values[18] || '[]'),
          services: JSON.parse(values[19] || '[]'),
          taxRate: parseFloat(values[20]) || 0,
          totalParts: parseFloat(values[21]) || 0,
          totalLabor: parseFloat(values[22]) || 0,
          taxAmount: parseFloat(values[23]) || 0,
          grandTotal: parseFloat(values[24]) || 0,
          createdAt: values[25] || new Date().toISOString(),
        };

        invoices.push(invoice);
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    return true;
  } catch (error) {
    console.error('Error importing CSV:', error);
    return false;
  }
};
