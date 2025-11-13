let parts = [];
let services = [];
let currentInvoiceData = null;
let currentInvoiceNumber = '';
let editingInvoiceId = null;

document.getElementById('invoiceDate').valueAsDate = new Date();

document.getElementById('invoiceForm').addEventListener('submit', function(e) {
  e.preventDefault();
  generateInvoice();
});

function addPart() {
  const part = {
    id: Date.now(),
    description: '',
    part_number: '',
    quantity: 1,
    price: 0,
    line_total: 0
  };
  parts.push(part);
  renderParts();
}

function removePart(id) {
  parts = parts.filter(p => p.id !== id);
  renderParts();
}

function updatePart(id, field, value) {
  const part = parts.find(p => p.id === id);
  if (part) {
    part[field] = field === 'description' || field === 'part_number' ? value : parseFloat(value) || 0;
    if (field === 'quantity' || field === 'price') {
      part.line_total = part.quantity * part.price;
    }
    renderParts();
  }
}

function renderParts() {
  const container = document.getElementById('partsContainer');
  const tbody = document.getElementById('partsTableBody');

  if (parts.length === 0) {
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  tbody.innerHTML = parts.map(part => `
    <tr class="hover:bg-gray-50">
      <td class="border border-gray-300 px-2 py-2">
        <input type="text" value="${part.description}" onchange="updatePart(${part.id}, 'description', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded" placeholder="Description">
      </td>
      <td class="border border-gray-300 px-2 py-2">
        <input type="text" value="${part.part_number}" onchange="updatePart(${part.id}, 'part_number', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded" placeholder="Part #">
      </td>
      <td class="border border-gray-300 px-2 py-2">
        <input type="number" step="0.01" value="${part.quantity}" onchange="updatePart(${part.id}, 'quantity', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-center">
      </td>
      <td class="border border-gray-300 px-2 py-2">
        <input type="number" step="0.01" value="${part.price}" onchange="updatePart(${part.id}, 'price', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-right">
      </td>
      <td class="border border-gray-300 px-4 py-2 text-right font-semibold">
        $${formatCurrency(part.line_total)}
      </td>
      <td class="border border-gray-300 px-2 py-2 text-center">
        <button type="button" onclick="removePart(${part.id})" class="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function addService() {
  const service = {
    id: Date.now(),
    description: '',
    rate: 0,
    hours: 0,
    cost: 0
  };
  services.push(service);
  renderServices();
}

function removeService(id) {
  services = services.filter(s => s.id !== id);
  renderServices();
}

function updateService(id, field, value) {
  const service = services.find(s => s.id === id);
  if (service) {
    service[field] = field === 'description' ? value : parseFloat(value) || 0;
    renderServices();
  }
}

function renderServices() {
  const container = document.getElementById('servicesContainer');
  const tbody = document.getElementById('servicesTableBody');

  if (services.length === 0) {
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  tbody.innerHTML = services.map(service => `
    <tr class="hover:bg-gray-50">
      <td class="border border-gray-300 px-2 py-2">
        <input type="text" value="${service.description}" onchange="updateService(${service.id}, 'description', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded" placeholder="Description">
      </td>
      <td class="border border-gray-300 px-2 py-2">
        <input type="number" step="0.01" value="${service.rate}" onchange="updateService(${service.id}, 'rate', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-right">
      </td>
      <td class="border border-gray-300 px-2 py-2">
        <input type="number" step="0.01" value="${service.hours}" onchange="updateService(${service.id}, 'hours', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-center">
      </td>
      <td class="border border-gray-300 px-2 py-2">
        <input type="number" step="0.01" value="${service.cost}" onchange="updateService(${service.id}, 'cost', this.value)" class="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded text-right font-semibold">
      </td>
      <td class="border border-gray-300 px-2 py-2 text-center">
        <button type="button" onclick="removeService(${service.id})" class="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function formatCurrency(amount) {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
}

function calculateEndDate(startDate, days) {
  const date = new Date(startDate);
  date.setDate(date.getDate() + days);
  return formatDate(date.toISOString());
}

function generateInvoiceNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${year}${month}${day}-${random}`;
}

function generateInvoice() {
  const formData = {
    type: document.getElementById('invoiceType').value,
    clientName: document.getElementById('clientName').value,
    clientAddress: document.getElementById('clientAddress').value,
    clientZipCode: document.getElementById('clientZipCode').value,
    clientPhone: document.getElementById('clientPhone').value,
    clientEmail: document.getElementById('clientEmail').value,
    invoiceDate: document.getElementById('invoiceDate').value,
    termsDays: parseInt(document.getElementById('termsDays').value),
    vehicle: {
      license_plate: document.getElementById('licensePlate').value,
      vin_number: document.getElementById('vinNumber').value,
      year: parseInt(document.getElementById('vehicleYear').value) || new Date().getFullYear(),
      make: document.getElementById('vehicleMake').value,
      model: document.getElementById('vehicleModel').value,
      engine: document.getElementById('vehicleEngine').value,
      transmission: document.getElementById('vehicleTransmission').value,
      traction: document.getElementById('vehicleTraction').value,
      millage: parseInt(document.getElementById('vehicleMileage').value) || 0,
      fuel: document.getElementById('vehicleFuel').value
    },
    parts: parts,
    services: services,
    taxRate: parseFloat(document.getElementById('taxRate').value) || 0
  };

  currentInvoiceData = formData;

  if (editingInvoiceId) {
    currentInvoiceNumber = currentInvoiceNumber || generateInvoiceNumber();
    updateInvoice(editingInvoiceId, formData, currentInvoiceNumber);
    editingInvoiceId = null;
  } else {
    currentInvoiceNumber = generateInvoiceNumber();
    saveInvoice(formData, currentInvoiceNumber);
  }
  renderInvoicePreview(formData, currentInvoiceNumber);

  document.getElementById('formView').classList.add('hidden');
  document.getElementById('previewView').classList.remove('hidden');

  showStatus('Invoice saved successfully!');
}

function renderInvoicePreview(data, invoiceNumber) {
  const totalParts = data.parts.reduce((sum, part) => sum + part.line_total, 0);
  const totalLabor = data.services.reduce((sum, service) => sum + service.cost, 0);
  const subtotal = totalParts + totalLabor;
  const taxAmount = (subtotal * data.taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const endDateLabel = data.type === 'estimation' ? 'Valid Until' : 'Due Date';
  const endDate = calculateEndDate(data.invoiceDate, data.termsDays);

  const preview = document.getElementById('invoicePreview');
  preview.innerHTML = `
    <div class="border-t-4 border-blue-600 mb-4 relative">
      <img src="Logo.png" alt="Roberto's Auto Services Logo" class="absolute -top-12 left-0 w-48 h-48 object-contain" onerror="this.style.display='none'">
      <h1 class="absolute -top-12 left-0 right-0 text-3xl font-bold text-blue-800 text-center flex items-center justify-center h-48" style="display: flex; align-items: center; justify-content: center;">ROBERTO'S AUTO SERVICES</h1>
      <div class="flex justify-between items-start mt-4">
        <div class="flex-1"></div>
        <div class="text-right">
          <p class="text-lg font-semibold">(832) 372-9347</p>
          <p class="text-gray-600">robertosautoservices@gmail.com</p>
          <p class="text-gray-600 mt-2">4823 Vintage Grove CT</p>
          <p class="text-gray-600">Katy, TX 77449</p>
        </div>
      </div>
    </div>
    <h2 class="text-2xl font-semibold text-gray-700 mb-4 text-center">${data.type.toUpperCase()}</h2>

    <div class="mb-4">
      <h3 class="text-lg font-semibold mb-2 bg-gray-200 p-2">Invoice Details</h3>
      <div class="px-3 text-sm">
        <div class="flex gap-6 flex-wrap">
          <div class="flex gap-2">
            <span class="font-semibold">Invoice Number:</span>
            <span>${invoiceNumber}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Date:</span>
            <span>${formatDate(data.invoiceDate)}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Terms(Days):</span>
            <span>${data.termsDays}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">${endDateLabel}:</span>
            <span>${endDate}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="mb-4">
      <h3 class="text-lg font-semibold mb-2 bg-gray-200 p-2">Customer Information</h3>
      <div class="px-3 text-sm">
        <div class="flex gap-6 flex-wrap">
          <div class="flex gap-2">
            <span class="font-semibold">Client:</span>
            <span>${data.clientName}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Address:</span>
            <span>${data.clientAddress || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Zip Code:</span>
            <span>${data.clientZipCode || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Phone:</span>
            <span>${data.clientPhone || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Email:</span>
            <span>${data.clientEmail || '-'}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="mb-4">
      <h3 class="text-lg font-semibold mb-2 bg-gray-200 p-2">Vehicle Information</h3>
      <div class="px-3 text-sm space-y-1">
        <div class="flex gap-6 flex-wrap">
          <div class="flex gap-2">
            <span class="font-semibold">License Plate:</span>
            <span>${data.vehicle.license_plate || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">VIN Number:</span>
            <span>${data.vehicle.vin_number || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Year:</span>
            <span>${data.vehicle.year || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Make:</span>
            <span>${data.vehicle.make || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Model:</span>
            <span>${data.vehicle.model || '-'}</span>
          </div>
        </div>
        <div class="flex gap-6 flex-wrap">
          <div class="flex gap-2">
            <span class="font-semibold">Engine:</span>
            <span>${data.vehicle.engine || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Transmission:</span>
            <span>${data.vehicle.transmission || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Traction:</span>
            <span>${data.vehicle.traction || '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Mileage:</span>
            <span>${data.vehicle.millage ? data.vehicle.millage.toLocaleString() : '-'}</span>
          </div>
          <div class="flex gap-2">
            <span class="font-semibold">Fuel:</span>
            <span>${data.vehicle.fuel || '-'}</span>
          </div>
        </div>
      </div>
    </div>

    ${data.parts.length > 0 ? `
    <div class="mb-4">
      <h3 class="text-lg font-semibold mb-2">Parts</h3>
      <table class="w-full border-collapse">
        <thead>
          <tr class="bg-blue-700 text-white">
            <th class="border border-gray-300 px-4 py-2 text-left">Description</th>
            <th class="border border-gray-300 px-4 py-2 text-left">Part #</th>
            <th class="border border-gray-300 px-4 py-2 text-center">QTY</th>
            <th class="border border-gray-300 px-4 py-2 text-right">Price</th>
            <th class="border border-gray-300 px-4 py-2 text-right">Line Total</th>
          </tr>
        </thead>
        <tbody>
          ${data.parts.map((part, index) => `
            <tr class="${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}">
              <td class="border border-gray-300 px-4 py-1.5">${part.description}</td>
              <td class="border border-gray-300 px-4 py-1.5">${part.part_number}</td>
              <td class="border border-gray-300 px-4 py-1.5 text-center">${part.quantity}</td>
              <td class="border border-gray-300 px-4 py-1.5 text-right">$${formatCurrency(part.price)}</td>
              <td class="border border-gray-300 px-4 py-1.5 text-right">$${formatCurrency(part.line_total)}</td>
            </tr>
          `).join('')}
          <tr class="font-semibold bg-gray-100">
            <td colspan="4" class="border border-gray-300 px-4 py-2 text-right">Total Parts</td>
            <td class="border border-gray-300 px-4 py-2 text-right">$${formatCurrency(totalParts)}</td>
          </tr>
        </tbody>
      </table>
    </div>
    ` : ''}

    ${data.services.length > 0 ? `
    <div class="mb-4">
      <h3 class="text-lg font-semibold mb-2">Services</h3>
      <table class="w-full border-collapse">
        <thead>
          <tr class="bg-blue-700 text-white">
            <th class="border border-gray-300 px-4 py-2 text-left">Description</th>
            <th class="border border-gray-300 px-4 py-2 text-right">Rate</th>
            <th class="border border-gray-300 px-4 py-2 text-center">Hours</th>
            <th class="border border-gray-300 px-4 py-2 text-right">Cost</th>
          </tr>
        </thead>
        <tbody>
          ${data.services.map((service, index) => `
            <tr class="${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}">
              <td class="border border-gray-300 px-4 py-1.5">${service.description}</td>
              <td class="border border-gray-300 px-4 py-1.5 text-right">$${formatCurrency(service.rate)}</td>
              <td class="border border-gray-300 px-4 py-1.5 text-center">${service.hours}</td>
              <td class="border border-gray-300 px-4 py-1.5 text-right">$${formatCurrency(service.cost)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ` : ''}

    <div class="flex justify-end mb-4">
      <div class="w-96">
        <div class="flex justify-between py-1.5 border-t border-gray-300">
          <span class="font-semibold">Total Labor</span>
          <span>$${formatCurrency(totalLabor)}</span>
        </div>
        <div class="flex justify-between py-1.5 border-t border-gray-300">
          <span class="font-semibold">Tax (${data.taxRate}%)</span>
          <span>$${formatCurrency(taxAmount)}</span>
        </div>
        <div class="flex justify-between py-2 border-t-2 border-gray-800 text-lg font-bold">
          <span>TOTAL LABOR & PARTS</span>
          <span>$${formatCurrency(grandTotal)}</span>
        </div>
      </div>
    </div>

    <div class="mt-6 pt-4 border-t border-gray-300 text-gray-600 text-sm">
      <p class="mb-1">Thank you for your business. It's a pleasure to work with you on your project.</p>
      <p class="mb-3">Your next order will ship in ${data.termsDays} days.</p>
      <p class="mt-4">Sincerely yours,</p>
      <p class="mt-1 font-semibold">Urna Semper</p>
    </div>
  `;
}

function saveInvoice(data, invoiceNumber) {
  const totalParts = data.parts.reduce((sum, part) => sum + part.line_total, 0);
  const totalLabor = data.services.reduce((sum, service) => sum + service.cost, 0);
  const subtotal = totalParts + totalLabor;
  const taxAmount = (subtotal * data.taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const invoice = {
    id: Date.now().toString(),
    invoiceNumber: invoiceNumber,
    ...data,
    grandTotal: grandTotal,
    createdAt: new Date().toISOString()
  };

  const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
  invoices.push(invoice);
  localStorage.setItem('invoices', JSON.stringify(invoices));
}

function updateInvoice(invoiceId, data, invoiceNumber) {
  const totalParts = data.parts.reduce((sum, part) => sum + part.line_total, 0);
  const totalLabor = data.services.reduce((sum, service) => sum + service.cost, 0);
  const subtotal = totalParts + totalLabor;
  const taxAmount = (subtotal * data.taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
  const existingInvoice = invoices.find(inv => inv.id === invoiceId);

  const updatedInvoice = {
    id: invoiceId,
    invoiceNumber: invoiceNumber,
    ...data,
    grandTotal: grandTotal,
    createdAt: existingInvoice ? existingInvoice.createdAt : new Date().toISOString()
  };

  const filteredInvoices = invoices.filter(inv => inv.id !== invoiceId);
  filteredInvoices.push(updatedInvoice);
  localStorage.setItem('invoices', JSON.stringify(filteredInvoices));

  showStatus('Invoice updated successfully');
}

function getAllInvoices() {
  return JSON.parse(localStorage.getItem('invoices') || '[]');
}

function toggleHistory() {
  const historySection = document.getElementById('historySection');
  const mainSection = document.getElementById('mainSection');

  if (historySection.classList.contains('hidden')) {
    historySection.classList.remove('hidden');
    mainSection.classList.add('hidden');
    loadInvoiceHistory();
  } else {
    historySection.classList.add('hidden');
    mainSection.classList.remove('hidden');
  }
}

function closeHistory() {
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('mainSection').classList.remove('hidden');
  document.getElementById('searchInput').value = '';
  loadInvoiceHistory();
}

function loadInvoiceHistory() {
  const invoices = getAllInvoices().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const tbody = document.getElementById('historyTableBody');

  if (invoices.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-8 text-center text-gray-500">No invoices yet. Create your first invoice!</td></tr>';
    return;
  }

  tbody.innerHTML = invoices.map(inv => `
    <tr class="border-b hover:bg-gray-50">
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">${inv.invoiceNumber}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 capitalize text-xs sm:text-sm">${inv.type}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">${inv.clientName}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm hidden md:table-cell">${inv.vehicle?.license_plate || 'N/A'}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">${new Date(inv.invoiceDate).toLocaleDateString()}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm whitespace-nowrap">$${formatCurrency(inv.grandTotal)}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-center">
        <div class="flex gap-1 sm:gap-2 justify-center">
          <button onclick="loadSavedInvoice('${inv.id}')" class="px-2 py-1 sm:px-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-xs sm:text-sm">
            View
          </button>
          <button onclick="editInvoice('${inv.id}')" class="px-2 py-1 sm:px-3 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors" title="Edit">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
            </svg>
          </button>
          <button onclick="deleteInvoice('${inv.id}')" class="px-2 py-1 sm:px-3 sm:py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors" title="Delete">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function handleSearch() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const invoices = getAllInvoices();

  const filtered = query ? invoices.filter(inv =>
    inv.clientName.toLowerCase().includes(query) ||
    inv.invoiceNumber.toLowerCase().includes(query) ||
    (inv.vehicle?.license_plate && inv.vehicle.license_plate.toLowerCase().includes(query))
  ) : invoices;

  const tbody = document.getElementById('historyTableBody');

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-8 text-center text-gray-500">No invoices found matching your search</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(inv => `
    <tr class="border-b hover:bg-gray-50">
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">${inv.invoiceNumber}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 capitalize text-xs sm:text-sm">${inv.type}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">${inv.clientName}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm hidden md:table-cell">${inv.vehicle?.license_plate || 'N/A'}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">${new Date(inv.invoiceDate).toLocaleDateString()}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm whitespace-nowrap">$${formatCurrency(inv.grandTotal)}</td>
      <td class="px-2 sm:px-4 py-2 sm:py-3 text-center">
        <div class="flex gap-1 sm:gap-2 justify-center">
          <button onclick="loadSavedInvoice('${inv.id}')" class="px-2 py-1 sm:px-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-xs sm:text-sm">
            View
          </button>
          <button onclick="editInvoice('${inv.id}')" class="px-2 py-1 sm:px-3 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors" title="Edit">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
            </svg>
          </button>
          <button onclick="deleteInvoice('${inv.id}')" class="px-2 py-1 sm:px-3 sm:py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors" title="Delete">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function loadSavedInvoice(invoiceId) {
  const invoices = getAllInvoices();
  const invoice = invoices.find(inv => inv.id === invoiceId);

  if (!invoice) return;

  parts = invoice.parts;
  services = invoice.services;
  currentInvoiceData = invoice;
  currentInvoiceNumber = invoice.invoiceNumber;

  renderInvoicePreview(invoice, invoice.invoiceNumber);

  document.getElementById('formView').classList.add('hidden');
  document.getElementById('previewView').classList.remove('hidden');
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('mainSection').classList.remove('hidden');
}

function editInvoice(invoiceId) {
  const invoices = getAllInvoices();
  const invoice = invoices.find(inv => inv.id === invoiceId);

  if (!invoice) return;

  editingInvoiceId = invoiceId;
  currentInvoiceNumber = invoice.invoiceNumber;

  document.getElementById('invoiceType').value = invoice.type;
  document.getElementById('clientName').value = invoice.clientName;
  document.getElementById('clientAddress').value = invoice.clientAddress || '';
  document.getElementById('clientZipCode').value = invoice.clientZipCode || '';
  document.getElementById('clientPhone').value = invoice.clientPhone || '';
  document.getElementById('clientEmail').value = invoice.clientEmail || '';
  document.getElementById('invoiceDate').value = invoice.invoiceDate;
  document.getElementById('termsDays').value = invoice.termsDays;
  document.getElementById('licensePlate').value = invoice.vehicle.license_plate || '';
  document.getElementById('vinNumber').value = invoice.vehicle.vin_number || '';
  document.getElementById('vehicleYear').value = invoice.vehicle.year || '';
  document.getElementById('vehicleMake').value = invoice.vehicle.make || '';
  document.getElementById('vehicleModel').value = invoice.vehicle.model || '';
  document.getElementById('vehicleEngine').value = invoice.vehicle.engine || '';
  document.getElementById('vehicleTransmission').value = invoice.vehicle.transmission || '';
  document.getElementById('vehicleTraction').value = invoice.vehicle.traction || '';
  document.getElementById('vehicleMileage').value = invoice.vehicle.millage || '';
  document.getElementById('vehicleFuel').value = invoice.vehicle.fuel || '';
  document.getElementById('taxRate').value = invoice.taxRate || 0;

  parts = invoice.parts || [];
  services = invoice.services || [];
  renderParts();
  renderServices();

  document.getElementById('formView').classList.remove('hidden');
  document.getElementById('previewView').classList.add('hidden');
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('mainSection').classList.remove('hidden');

  showStatus('Invoice loaded for editing');
}

function deleteInvoice(invoiceId) {
  if (!confirm('Are you sure you want to delete this invoice?')) return;

  const invoices = getAllInvoices();
  const filtered = invoices.filter(inv => inv.id !== invoiceId);
  localStorage.setItem('invoices', JSON.stringify(filtered));

  showStatus('Invoice deleted successfully');
  loadInvoiceHistory();
}

function newInvoice() {
  document.getElementById('invoiceForm').reset();
  document.getElementById('invoiceDate').valueAsDate = new Date();
  parts = [];
  services = [];
  renderParts();
  renderServices();
  currentInvoiceData = null;
  currentInvoiceNumber = '';
  editingInvoiceId = null;

  document.getElementById('formView').classList.remove('hidden');
  document.getElementById('previewView').classList.add('hidden');
}

async function downloadPDF() {
  const element = document.getElementById('invoicePreview');
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff'
  });

  const imgWidth = 210;
  const pageHeight = 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const imgData = canvas.toDataURL('image/png');
  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(`invoice-${currentInvoiceNumber}.pdf`);
}

function downloadHTML() {
  const element = document.getElementById('invoicePreview');
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>invoice-${currentInvoiceNumber}</title>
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
  link.download = `invoice-${currentInvoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function shareViaEmail() {
  const subject = encodeURIComponent(`Invoice ${currentInvoiceNumber}`);
  const body = encodeURIComponent(`Please find attached the invoice ${currentInvoiceNumber} for ${currentInvoiceData.clientName}.`);
  const mailto = `mailto:${currentInvoiceData.clientEmail}?subject=${subject}&body=${body}`;
  window.open(mailto);
}

function shareViaWhatsApp() {
  const message = encodeURIComponent(`Invoice ${currentInvoiceNumber} for ${currentInvoiceData.clientName}`);
  const phone = currentInvoiceData.clientPhone.replace(/\D/g, '');
  const whatsapp = `https://wa.me/${phone}?text=${message}`;
  window.open(whatsapp, '_blank');
}

function exportCSV() {
  const invoices = getAllInvoices();
  if (invoices.length === 0) {
    showStatus('No invoices to export');
    return;
  }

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

  const rows = invoices.map(inv => {
    const totalParts = (inv.parts || []).reduce((sum, part) => sum + (part.line_total || 0), 0);
    const totalLabor = (inv.services || []).reduce((sum, service) => sum + (service.cost || 0), 0);
    const subtotal = totalParts + totalLabor;
    const taxAmount = (subtotal * (inv.taxRate || 0)) / 100;

    return [
      inv.invoiceNumber || '',
      inv.type || '',
      inv.invoiceDate || '',
      inv.clientName || '',
      inv.clientAddress || '',
      inv.clientPhone || '',
      inv.clientEmail || '',
      inv.termsDays || 30,
      (inv.vehicle && inv.vehicle.license_plate) || '',
      (inv.vehicle && inv.vehicle.vin_number) || '',
      (inv.vehicle && inv.vehicle.year) || '',
      (inv.vehicle && inv.vehicle.make) || '',
      (inv.vehicle && inv.vehicle.model) || '',
      (inv.vehicle && inv.vehicle.engine) || '',
      (inv.vehicle && inv.vehicle.transmission) || '',
      (inv.vehicle && inv.vehicle.traction) || '',
      (inv.vehicle && inv.vehicle.millage) || '',
      (inv.vehicle && inv.vehicle.fuel) || '',
      JSON.stringify(inv.parts || []),
      JSON.stringify(inv.services || []),
      inv.taxRate || 0,
      totalParts.toFixed(2),
      totalLabor.toFixed(2),
      taxAmount.toFixed(2),
      inv.grandTotal.toFixed(2),
      inv.createdAt || ''
    ].map(field => {
      const str = String(field || '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `invoices-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showStatus('CSV file downloaded successfully');
}

function importCSV(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const content = e.target.result;
      const lines = content.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        showStatus('CSV file is empty or invalid');
        return;
      }

      const invoices = [];

      for (let i = 1; i < lines.length; i++) {
        const values = [];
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
          const invoice = {
            id: Date.now().toString() + '-' + i,
            invoiceNumber: values[0],
            type: values[1],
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
              fuel: values[17]
            },
            parts: JSON.parse(values[18] || '[]'),
            services: JSON.parse(values[19] || '[]'),
            taxRate: parseFloat(values[20]) || 0,
            grandTotal: parseFloat(values[24]) || 0,
            createdAt: values[25] || new Date().toISOString()
          };

          invoices.push(invoice);
        }
      }

      localStorage.setItem('invoices', JSON.stringify(invoices));
      showStatus('CSV imported successfully');
      loadInvoiceHistory();
    } catch (error) {
      console.error('Import error:', error);
      showStatus('Error importing CSV file');
    }

    event.target.value = '';
  };

  reader.readAsText(file);
}

function showStatus(message) {
  const statusDiv = document.getElementById('saveStatus');
  statusDiv.querySelector('div').textContent = message;
  statusDiv.classList.remove('hidden');

  setTimeout(() => {
    statusDiv.classList.add('hidden');
  }, 3000);
}
