import { useState, useEffect } from 'react';
import { FileText, Download, Mail, MessageCircle, Save, List, Upload, Search, Trash2, Edit } from 'lucide-react';
import InvoiceForm, { type FormData } from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import { generatePDF, downloadAsHTML } from './utils/pdfGenerator';
import { shareViaEmail, shareViaWhatsApp, shareInvoice } from './utils/shareUtils';
import {
  saveInvoice,
  updateInvoice,
  getAllInvoices,
  getInvoiceById,
  searchInvoices,
  deleteInvoice,
  downloadCSV,
  importFromCSV,
  type StoredInvoice
} from './utils/csvStorage';

function App() {
  const [view, setView] = useState<'form' | 'preview'>('form');
  const [currentInvoiceData, setCurrentInvoiceData] = useState<FormData | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [invoiceHistory, setInvoiceHistory] = useState<StoredInvoice[]>([]);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);

  useEffect(() => {
    loadInvoiceHistory();
  }, []);

  const loadInvoiceHistory = () => {
    const invoices = getAllInvoices().sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setInvoiceHistory(invoices);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = searchInvoices(query);
      setInvoiceHistory(results);
    } else {
      loadInvoiceHistory();
    }
  };

  const handleFormSubmit = (data: FormData) => {
    let savedInvoice;

    if (editingInvoiceId) {
      savedInvoice = updateInvoice(editingInvoiceId, data, invoiceNumber);
      setSaveStatus('Invoice updated successfully!');
      setEditingInvoiceId(null);
    } else {
      savedInvoice = saveInvoice(data);
      setSaveStatus('Invoice saved successfully!');
    }

    setCurrentInvoiceData(data);
    setInvoiceNumber(savedInvoice.invoiceNumber);

    setTimeout(() => setSaveStatus(''), 3000);
    setView('preview');
    loadInvoiceHistory();
  };

  const handlePrint = () => {
    generatePDF('invoice-preview', `invoice-${invoiceNumber}`);
  };

  const handleDownload = () => {
    downloadAsHTML('invoice-preview', `invoice-${invoiceNumber}`);
  };

  const handleEmailShare = () => {
    if (currentInvoiceData) {
      shareViaEmail(invoiceNumber, currentInvoiceData.clientEmail, currentInvoiceData.clientName);
    }
  };

  const handleWhatsAppShare = () => {
    if (currentInvoiceData) {
      shareViaWhatsApp(invoiceNumber, currentInvoiceData.clientPhone);
    }
  };

  const handleShare = async () => {
    if (currentInvoiceData) {
      const success = await shareInvoice(invoiceNumber, currentInvoiceData.clientName);
      if (!success) {
        setSaveStatus('Share not supported on this device');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    }
  };

  const loadSavedInvoice = (invoiceId: string) => {
    const invoice = getInvoiceById(invoiceId);

    if (!invoice) return;

    const formData: FormData = {
      type: invoice.type,
      clientName: invoice.clientName,
      clientAddress: invoice.clientAddress,
      clientZipCode: invoice.clientZipCode,
      clientPhone: invoice.clientPhone,
      clientEmail: invoice.clientEmail,
      invoiceDate: invoice.invoiceDate,
      termsDays: invoice.termsDays,
      vehicle: invoice.vehicle,
      parts: invoice.parts,
      services: invoice.services,
      taxRate: invoice.taxRate,
    };

    setCurrentInvoiceData(formData);
    setInvoiceNumber(invoice.invoiceNumber);
    setView('preview');
    setShowHistory(false);
  };

  const handleEditInvoice = (invoiceId: string) => {
    const invoice = getInvoiceById(invoiceId);

    if (!invoice) return;

    const formData: FormData = {
      type: invoice.type,
      clientName: invoice.clientName,
      clientAddress: invoice.clientAddress,
      clientZipCode: invoice.clientZipCode,
      clientPhone: invoice.clientPhone,
      clientEmail: invoice.clientEmail,
      invoiceDate: invoice.invoiceDate,
      termsDays: invoice.termsDays,
      vehicle: invoice.vehicle,
      parts: invoice.parts,
      services: invoice.services,
      taxRate: invoice.taxRate,
    };

    setEditingInvoiceId(invoiceId);
    setInvoiceNumber(invoice.invoiceNumber);
    setCurrentInvoiceData(formData);
    setView('form');
    setShowHistory(false);
    setSaveStatus('Invoice loaded for editing');
    setTimeout(() => setSaveStatus(''), 3000);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      const success = deleteInvoice(invoiceId);
      if (success) {
        setSaveStatus('Invoice deleted successfully');
        setTimeout(() => setSaveStatus(''), 3000);
        loadInvoiceHistory();
      } else {
        setSaveStatus('Error deleting invoice');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    }
  };

  const handleExportCSV = () => {
    downloadCSV();
    setSaveStatus('CSV file downloaded successfully');
    setTimeout(() => setSaveStatus(''), 3000);
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importFromCSV(content);

      if (success) {
        setSaveStatus('CSV imported successfully');
        loadInvoiceHistory();
      } else {
        setSaveStatus('Error importing CSV file');
      }

      setTimeout(() => setSaveStatus(''), 3000);
      event.target.value = '';
    };

    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <header className="bg-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <FileText size={32} className="sm:w-9 sm:h-9" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Invoice Generator</h1>
                <p className="text-sm sm:text-base text-blue-100">Roberto's Auto Services</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 text-sm sm:text-base bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                <Download size={18} className="sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Export CSV</span>
                <span className="sm:hidden">Export</span>
              </button>
              <label className="flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 text-sm sm:text-base bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold cursor-pointer">
                <Upload size={18} className="sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Import CSV</span>
                <span className="sm:hidden">Import</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportCSV}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-1 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-white text-blue-700 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                <List size={18} className="sm:w-5 sm:h-5" />
                History
              </button>
            </div>
          </div>
        </div>
      </header>

      {saveStatus && (
        <div className="max-w-7xl mx-auto px-4 mt-4">
          <div className="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-lg">
            {saveStatus}
          </div>
        </div>
      )}

      {showHistory && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Invoice History</h2>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64 lg:w-80 text-sm sm:text-base"
                  />
                </div>
                <button
                  onClick={() => {
                    setShowHistory(false);
                    setSearchQuery('');
                    loadInvoiceHistory();
                  }}
                  className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors text-sm sm:text-base whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full min-w-max text-sm sm:text-base">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm">Invoice #</th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm">Type</th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm">Client</th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm hidden md:table-cell">License Plate</th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm">Date</th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm">Total</th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-center text-xs sm:text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceHistory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500 text-sm sm:text-base">
                        {searchQuery ? 'No invoices found matching your search' : 'No invoices yet. Create your first invoice!'}
                      </td>
                    </tr>
                  ) : (
                    invoiceHistory.map((inv) => (
                      <tr key={inv.id} className="border-b hover:bg-gray-50">
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">{inv.invoiceNumber}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 capitalize text-xs sm:text-sm">{inv.type}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">{inv.clientName}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm hidden md:table-cell">{inv.vehicle?.license_plate || 'N/A'}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">
                          {new Date(inv.invoiceDate).toLocaleDateString()}
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm whitespace-nowrap">C${inv.grandTotal.toFixed(2)}</td>
                        <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                          <div className="flex gap-1 sm:gap-2 justify-center">
                            <button
                              onClick={() => loadSavedInvoice(inv.id)}
                              className="px-2 py-1 sm:px-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-xs sm:text-sm"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleEditInvoice(inv.id)}
                              className="px-2 py-1 sm:px-3 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                              title="Edit"
                            >
                              <Edit size={14} className="sm:w-4 sm:h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteInvoice(inv.id)}
                              className="px-2 py-1 sm:px-3 sm:py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} className="sm:w-4 sm:h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!showHistory && (
        <main className="max-w-7xl mx-auto px-4 py-8">
          {view === 'form' ? (
            <InvoiceForm onSubmit={handleFormSubmit} initialData={currentInvoiceData || undefined} />
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap gap-2 sm:gap-4 lg:justify-center">
                  <button
                    onClick={handlePrint}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    <FileText size={18} className="sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">Download PDF</span>
                    <span className="sm:hidden">PDF</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                  >
                    <Download size={18} className="sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">Download HTML</span>
                    <span className="sm:hidden">HTML</span>
                  </button>
                  <button
                    onClick={handleEmailShare}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
                  >
                    <Mail size={18} className="sm:w-5 sm:h-5" />
                    Email
                  </button>
                  <button
                    onClick={handleWhatsAppShare}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
                  >
                    <MessageCircle size={18} className="sm:w-5 sm:h-5" />
                    WhatsApp
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
                  >
                    <Save size={18} className="sm:w-5 sm:h-5" />
                    Share
                  </button>
                  <button
                    onClick={() => {
                      setView('form');
                      setCurrentInvoiceData(null);
                      setInvoiceNumber('');
                      setEditingInvoiceId(null);
                    }}
                    className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold col-span-2 sm:col-span-1"
                  >
                    New Invoice
                  </button>
                </div>
              </div>

              {currentInvoiceData && (
                <InvoicePreview data={currentInvoiceData} invoiceNumber={invoiceNumber} />
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
}

export default App;
