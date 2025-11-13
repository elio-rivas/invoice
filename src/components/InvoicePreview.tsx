import type { FormData } from './InvoiceForm';

interface InvoicePreviewProps {
  data: FormData;
  invoiceNumber: string;
}

export default function InvoicePreview({ data, invoiceNumber }: InvoicePreviewProps) {
  const totalParts = data.parts.reduce((sum, part) => sum + part.line_total, 0);
  const totalLabor = data.services.reduce((sum, service) => sum + service.cost, 0);
  const subtotal = totalParts + totalLabor;
  const taxAmount = (subtotal * data.taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
  };

  const calculateEndDate = (startDate: string, days: number) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + days);
    return formatDate(date.toISOString());
  };

  const endDateLabel = data.type === 'estimation' ? 'Valid Until' : 'Due Date';
  const endDate = calculateEndDate(data.invoiceDate, data.termsDays);

  return (
    <div id="invoice-preview" className="bg-white p-8 max-w-5xl mx-auto shadow-xl print:shadow-none print:p-4">
      <table className="w-full mb-6">
        <tbody>
          <tr>
            <td className="w-1/3 align-top py-2">
              <img src="/Logo.png" alt="Roberto's Auto Services" className="object-contain" width="280" height="100" style={{ width: '280px', height: '100px', maxWidth: '280px', maxHeight: '100px' }} />
            </td>
            <td className="w-1/3 align-top text-center py-2">
              <h1 className="text-3xl font-bold text-blue-800">ROBERTO'S AUTO SERVICES</h1>
            </td>
            <td className="w-1/3 align-top text-right py-2">
              <p className="text-lg font-semibold">(832) 372-9347</p>
              <p className="text-gray-600">robertosautoservices@gmail.com</p>
              <p className="text-gray-600 mt-2">4823 Vintage Grove CT</p>
              <p className="text-gray-600">Katy, TX 77449</p>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="border-t-4 border-blue-600 mb-4"></div>
      <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
        {data.type.toUpperCase()}
      </h2>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2 bg-gray-200 p-2">Invoice Details</h3>
        <div className="px-3 text-sm">
          <div className="flex gap-6 flex-wrap">
            <div className="flex gap-2">
              <span className="font-semibold">Invoice Number:</span>
              <span>{invoiceNumber}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Date:</span>
              <span>{formatDate(data.invoiceDate)}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Terms(Days):</span>
              <span>{data.termsDays}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">{endDateLabel}:</span>
              <span>{endDate}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2 bg-gray-200 p-2">Customer Information</h3>
        <div className="px-3 text-sm">
          <div className="flex gap-6 flex-wrap">
            <div className="flex gap-2">
              <span className="font-semibold">Client:</span>
              <span>{data.clientName}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Address:</span>
              <span>{data.clientAddress || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Zip Code:</span>
              <span>{data.clientZipCode || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Phone:</span>
              <span>{data.clientPhone || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Email:</span>
              <span>{data.clientEmail || '-'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2 bg-gray-200 p-2">Vehicle Information</h3>
        <div className="px-3 text-sm space-y-1">
          <div className="flex gap-6 flex-wrap">
            <div className="flex gap-2">
              <span className="font-semibold">License Plate:</span>
              <span>{data.vehicle.license_plate || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">VIN Number:</span>
              <span>{data.vehicle.vin_number || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Year:</span>
              <span>{data.vehicle.year || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Make:</span>
              <span>{data.vehicle.make || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Model:</span>
              <span>{data.vehicle.model || '-'}</span>
            </div>
          </div>
          <div className="flex gap-6 flex-wrap">
            <div className="flex gap-2">
              <span className="font-semibold">Engine:</span>
              <span>{data.vehicle.engine || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Transmission:</span>
              <span>{data.vehicle.transmission || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Traction:</span>
              <span>{data.vehicle.traction || '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Mileage:</span>
              <span>{data.vehicle.millage ? data.vehicle.millage.toLocaleString() : '-'}</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold">Fuel:</span>
              <span>{data.vehicle.fuel || '-'}</span>
            </div>
          </div>
        </div>
      </div>

      {data.parts.length > 0 && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Parts</h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-700 text-white">
                <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Part #</th>
                <th className="border border-gray-300 px-4 py-2 text-center">QTY</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Price</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {data.parts.map((part, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                  <td className="border border-gray-300 px-4 py-1.5">{part.description}</td>
                  <td className="border border-gray-300 px-4 py-1.5">{part.part_number}</td>
                  <td className="border border-gray-300 px-4 py-1.5 text-center">{part.quantity}</td>
                  <td className="border border-gray-300 px-4 py-1.5 text-right">{formatCurrency(part.price)}</td>
                  <td className="border border-gray-300 px-4 py-1.5 text-right">{formatCurrency(part.line_total)}</td>
                </tr>
              ))}
              <tr className="font-semibold bg-gray-100">
                <td colSpan={4} className="border border-gray-300 px-4 py-2 text-right">Total Parts</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(totalParts)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {data.services.length > 0 && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Services</h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-700 text-white">
                <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Rate</th>
                <th className="border border-gray-300 px-4 py-2 text-center">Hours</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {data.services.map((service, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                  <td className="border border-gray-300 px-4 py-1.5">{service.description}</td>
                  <td className="border border-gray-300 px-4 py-1.5 text-right">{formatCurrency(service.rate)}</td>
                  <td className="border border-gray-300 px-4 py-1.5 text-center">{service.hours}</td>
                  <td className="border border-gray-300 px-4 py-1.5 text-right">{formatCurrency(service.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-end mb-4">
        <div className="w-96">
          <div className="flex justify-between py-1.5 border-t border-gray-300">
            <span className="font-semibold">Total Labor</span>
            <span>{formatCurrency(totalLabor)}</span>
          </div>
          <div className="flex justify-between py-1.5 border-t border-gray-300">
            <span className="font-semibold">Tax ({data.taxRate}%)</span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>
          <div className="flex justify-between py-2 border-t-2 border-gray-800 text-lg font-bold">
            <span>TOTAL LABOR & PARTS</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>

    </div>
  );
}
