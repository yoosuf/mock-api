import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth';


// Define types for invoice data
interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }
  
  interface Invoice {
    id: string;
    number: string;
    clientName: string;
    date: string;
    dueDate: string;
    amount: number;
    status: 'pending' | 'paid' | 'overdue' | 'cancelled';
    items: InvoiceItem[];
  }

const router = Router();

// Sample invoice data
let invoices = [
  {
    id: '1',
    number: 'INV-2025-001',
    clientName: 'John Doe',
    date: '2025-03-01',
    dueDate: '2025-03-15',
    amount: 1500.00,
    status: 'pending',
    items: [
      {
        id: '1',
        description: 'Funeral Service Package A',
        quantity: 1,
        unitPrice: 1000.00,
        total: 1000.00
      },
      {
        id: '2',
        description: 'Additional Floral Arrangement',
        quantity: 1,
        unitPrice: 500.00,
        total: 500.00
      }
    ]
  },
  {
    id: '2',
    number: 'INV-2025-002',
    clientName: 'Jane Smith',
    date: '2025-03-05',
    dueDate: '2025-03-20',
    amount: 2500.00,
    status: 'paid',
    items: [
      {
        id: '3',
        description: 'Premium Memorial Service',
        quantity: 1,
        unitPrice: 2000.00,
        total: 2000.00
      },
      {
        id: '4',
        description: 'Video Recording Service',
        quantity: 1,
        unitPrice: 500.00,
        total: 500.00
      }
    ]
  }
];

// Get all invoices with optional filters
router.get('/', (req: AuthRequest, res) => {
  const { status, startDate, endDate, search } = req.query;
  let filteredInvoices = [...invoices];

  if (status) {
    filteredInvoices = filteredInvoices.filter(inv => inv.status === status);
  }

  if (startDate && endDate) {
    filteredInvoices = filteredInvoices.filter(inv => 
      inv.date >= startDate && inv.date <= endDate
    );
  }

  if (search) {
    const searchTerm = search.toString().toLowerCase();
    filteredInvoices = filteredInvoices.filter(inv => 
      inv.clientName.toLowerCase().includes(searchTerm) ||
      inv.number.toLowerCase().includes(searchTerm)
    );
  }

  res.json({
    success: true,
    data: filteredInvoices
  });
});

// Get invoice by ID
router.get('/:id', (req: AuthRequest, res) => {
  const invoice = invoices.find(inv => inv.id === req.params.id);
  
  if (!invoice) {
    return res.status(404).json({
      success: false,
      error: 'Invoice not found'
    });
  }

  res.json({
    success: true,
    data: invoice
  });
});

// Create new invoice
router.post('/', (req: AuthRequest, res) => {
  const {
    clientName,
    dueDate,
    items
  } = req.body;

  if (!clientName || !dueDate || !items || !Array.isArray(items)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid invoice data'
    });
  }

  const newInvoice = {
    id: uuidv4(),
    number: `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`,
    clientName,
    date: new Date().toISOString().split('T')[0],
    dueDate,
    amount: items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
    status: 'pending',
    items: items.map(item => ({
      id: uuidv4(),
      ...item,
      total: item.quantity * item.unitPrice
    }))
  };

  invoices.push(newInvoice);

  res.status(201).json({
    success: true,
    data: newInvoice
  });
});

// Update invoice
router.patch('/:id', (req: AuthRequest, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const invoiceIndex = invoices.findIndex(inv => inv.id === id);
  
  if (invoiceIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Invoice not found'
    });
  }

  // Calculate new amount if items are updated
if (updates.items) {
  updates.amount = updates.items.reduce(
    (sum: number, item: InvoiceItem) => sum + (item.quantity * item.unitPrice),
    0
  );
}

  invoices[invoiceIndex] = {
    ...invoices[invoiceIndex],
    ...updates,
    id // Ensure ID remains unchanged
  };

  res.json({
    success: true,
    data: invoices[invoiceIndex]
  });
});

// Delete invoice
router.delete('/:id', (req: AuthRequest, res) => {
  const { id } = req.params;
  const invoiceIndex = invoices.findIndex(inv => inv.id === id);
  
  if (invoiceIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Invoice not found'
    });
  }

  invoices = invoices.filter(inv => inv.id !== id);

  res.json({
    success: true,
    message: 'Invoice deleted successfully'
  });
});

// Update invoice status
router.post('/:id/status', (req: AuthRequest, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  if (!['pending', 'paid', 'overdue', 'cancelled'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid status'
    });
  }

  const invoice = invoices.find(inv => inv.id === id);
  
  if (!invoice) {
    return res.status(404).json({
      success: false,
      error: 'Invoice not found'
    });
  }

  invoice.status = status;

  res.json({
    success: true,
    data: invoice
  });
});


export const invoiceRoutes = router;
