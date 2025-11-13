import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Vehicle, InvoicePart, InvoiceService } from '../lib/supabase';

interface InvoiceFormProps {
  onSubmit: (data: FormData) => void;
  initialData?: FormData;
}

export interface FormData {
  type: 'invoice' | 'estimation';
  clientName: string;
  clientAddress: string;
  clientZipCode: string;
  clientPhone: string;
  clientEmail: string;
  invoiceDate: string;
  termsDays: number;
  vehicle: Vehicle;
  parts: InvoicePart[];
  services: InvoiceService[];
  taxRate: number;
}

export default function InvoiceForm({ onSubmit, initialData }: InvoiceFormProps) {
  const [formData, setFormData] = useState<FormData>(
    initialData || {
      type: 'invoice',
      clientName: '',
      clientAddress: '',
      clientZipCode: '',
      clientPhone: '',
      clientEmail: '',
      invoiceDate: new Date().toISOString().split('T')[0],
      termsDays: 30,
      vehicle: {
        license_plate: '',
        vin_number: '',
        year: new Date().getFullYear(),
        make: '',
        model: '',
        engine: '',
        transmission: '',
        traction: '',
        millage: 0,
        fuel: '',
      },
      parts: [],
      services: [],
      taxRate: 0,
    }
  );

  const addPart = () => {
    setFormData({
      ...formData,
      parts: [
        ...formData.parts,
        { description: '', part_number: '', quantity: 1, price: 0, line_total: 0 },
      ],
    });
  };

  const removePart = (index: number) => {
    setFormData({
      ...formData,
      parts: formData.parts.filter((_, i) => i !== index),
    });
  };

  const updatePart = (index: number, field: keyof InvoicePart, value: string | number) => {
    const newParts = [...formData.parts];
    newParts[index] = { ...newParts[index], [field]: value };

    if (field === 'quantity' || field === 'price') {
      newParts[index].line_total = newParts[index].quantity * newParts[index].price;
    }

    setFormData({ ...formData, parts: newParts });
  };

  const addService = () => {
    setFormData({
      ...formData,
      services: [
        ...formData.services,
        { description: '', rate: 0, hours: 0, cost: 0 },
      ],
    });
  };

  const removeService = (index: number) => {
    setFormData({
      ...formData,
      services: formData.services.filter((_, i) => i !== index),
    });
  };

  const updateService = (index: number, field: keyof InvoiceService, value: string | number) => {
    const newServices = [...formData.services];
    newServices[index] = { ...newServices[index], [field]: value };

    setFormData({ ...formData, services: newServices });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-lg shadow-lg">
      <div className="space-y-6">
        <div className="flex gap-4 items-center">
          <h2 className="text-2xl font-bold text-gray-800">Create Invoice/Estimation</h2>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as 'invoice' | 'estimation' })}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="invoice">Invoice</option>
            <option value="estimation">Estimation</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Client Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Name *</label>
            <input
              type="text"
              required
              value={formData.clientName}
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <input
              type="text"
              value={formData.clientAddress}
              onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Zip Code</label>
            <input
              type="text"
              value={formData.clientZipCode}
              onChange={(e) => setFormData({ ...formData, clientZipCode: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
            <input
              type="tel"
              value={formData.clientPhone}
              onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.clientEmail}
              onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={formData.invoiceDate}
              onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Terms (Days)</label>
            <input
              type="number"
              value={formData.termsDays}
              onChange={(e) => setFormData({ ...formData, termsDays: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Vehicle Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Plate</label>
            <input
              type="text"
              value={formData.vehicle.license_plate}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, license_plate: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">VIN Number</label>
            <input
              type="text"
              value={formData.vehicle.vin_number}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, vin_number: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
            <input
              type="number"
              value={formData.vehicle.year}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, year: parseInt(e.target.value) } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
            <input
              type="text"
              value={formData.vehicle.make}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, make: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
            <input
              type="text"
              value={formData.vehicle.model}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, model: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Engine</label>
            <input
              type="text"
              value={formData.vehicle.engine}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, engine: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Transmission</label>
            <input
              type="text"
              value={formData.vehicle.transmission}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, transmission: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Traction</label>
            <input
              type="text"
              value={formData.vehicle.traction}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, traction: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Millage</label>
            <input
              type="number"
              value={formData.vehicle.millage}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, millage: parseInt(e.target.value) } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fuel</label>
            <input
              type="text"
              value={formData.vehicle.fuel}
              onChange={(e) =>
                setFormData({ ...formData, vehicle: { ...formData.vehicle, fuel: e.target.value } })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-800">Parts</h3>
          <button
            type="button"
            onClick={addPart}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Add Part
          </button>
        </div>

        {formData.parts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Part #</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">Qty</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">Price</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">Line Total</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {formData.parts.map((part, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="text"
                        value={part.description}
                        onChange={(e) => updatePart(index, 'description', e.target.value)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                        placeholder="Description"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="text"
                        value={part.part_number}
                        onChange={(e) => updatePart(index, 'part_number', e.target.value)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                        placeholder="Part #"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="number"
                        step="0.01"
                        value={part.quantity}
                        onChange={(e) => updatePart(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-center"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="number"
                        step="0.01"
                        value={part.price}
                        onChange={(e) => updatePart(index, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-right"
                      />
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      C${part.line_total.toFixed(2)}
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removePart(index)}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-800">Services</h3>
          <button
            type="button"
            onClick={addService}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Add Service
          </button>
        </div>

        {formData.services.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left">Description</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">Rate</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">Hours</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">Cost</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {formData.services.map((service, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="text"
                        value={service.description}
                        onChange={(e) => updateService(index, 'description', e.target.value)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                        placeholder="Description"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="number"
                        step="0.01"
                        value={service.rate}
                        onChange={(e) => updateService(index, 'rate', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-right"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="number"
                        step="0.01"
                        value={service.hours}
                        onChange={(e) => updateService(index, 'hours', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-center"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2">
                      <input
                        type="number"
                        step="0.01"
                        value={service.cost}
                        onChange={(e) => updateService(index, 'cost', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-right font-semibold"
                      />
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeService(index)}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex gap-4 items-center">
        <label className="block text-sm font-medium text-gray-700">Tax Rate (%)</label>
        <input
          type="number"
          step="0.01"
          value={formData.taxRate}
          onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) })}
          className="w-32 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-8 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-lg font-semibold"
        >
          Generate {formData.type === 'invoice' ? 'Invoice' : 'Estimation'}
        </button>
      </div>
    </form>
  );
}
