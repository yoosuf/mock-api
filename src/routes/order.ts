import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth';
import { faker } from '@faker-js/faker';

// Define types for order data
interface Order {
    id: string;
    orderId: string;
    customerName: string;
    customers: Customer[];
    holdersOfRights: Customer[];
    items: { description: string; quantity: number; unitPrice: number; total: number }[];
    payment: Payment;
    totalAmount: number;
    orderDate: string;
    status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
}

interface Customer {
    id: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    ref: string;
}

interface Payment {
    method: string;
    total: string;
}

const router = Router();

// Sample order data using faker for generating fake data
let orders: Order[] = [];

orders = Array.from({ length: 5 }).map(() => {
    const customers = Array.from({ length: 2 }).map(() => ({
        id: faker.number.int({ min: 1000000000, max: 9999999999 }),
        name: faker.person.firstName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        address: faker.location.streetAddress(),
        ref: faker.string.uuid()
    }));

    const holdersOfRights = [{
        id: faker.number.int({ min: 1000000000, max: 9999999999 }),
        name: faker.person.firstName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        address: faker.location.streetAddress(),
        ref: faker.string.uuid()
    }];

    const items = Array.from({ length: 2 }).map(() => ({
        id: faker.string.uuid(),
        category: faker.commerce.department(),
        description: faker.commerce.productName(),
        quantity: faker.number.int({ min: 1, max: 5 }),
        unitPrice: parseFloat(faker.commerce.price()),
        total: 0
    }));

    const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    items.forEach(item => item.total = item.quantity * item.unitPrice);

    return {
        id: uuidv4(),
        orderId: `ORD-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
        customerName: customers[0]?.name || 'Unknown',
        customers,
        holdersOfRights,
        items,
        payment: {
            method: faker.helpers.arrayElement(['full_cash', 'credit_card']),
            total: totalAmount.toString()
        },
        totalAmount,
        orderDate: faker.date.recent().toISOString().split('T')[0],
        status: 'Pending'
    };
});


// Get all orders
router.get('/', (req: AuthRequest, res) => {
    const { status, search } = req.query;
    let filteredOrders = [...orders];

    if (status) {
        filteredOrders = filteredOrders.filter(order => order.status === status);
    }

    if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
            order.customerName.toLowerCase().includes(searchTerm) ||
            order.orderId.toLowerCase().includes(searchTerm)
        );
    }

    res.json({ success: true, data: filteredOrders });
});

// Get order by ID
router.get('/:id', (req: AuthRequest, res) => {
    const order = orders.find(order => order.id === req.params.id);
    
    if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.json({ success: true, data: order });
});

// Create new order
router.post('/', (req: AuthRequest, res) => {
    const { purchaser, timing, location_purchase, issue_date, exp_date, user_id, customers, holdersOfRights, items, payment } = req.body;

    if (!customers || !Array.isArray(customers) || !items || !Array.isArray(items) || !payment) {
        return res.status(400).json({ success: false, error: 'Invalid order data' });
    }

    const newOrder: Order = {
        id: uuidv4(),
        orderId: `ORD-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
        customerName: customers[0]?.name || 'Unknown',
        customers,
        holdersOfRights,
        items: items.map(item => ({
            ...item,
            total: item.quantity * item.unitPrice
        })),
        payment,
        totalAmount: items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
        orderDate: new Date(faker.date.recent()).toISOString().split('T')[0], // Ensuring format YYYY-MM-DD
        status: 'Pending'
    };

    orders.push(newOrder);
    res.status(201).json({ success: true, data: newOrder });
});


// PATCH - Partial update of the order (passed as request body)
router.patch('/:id', (req: AuthRequest, res) => {
    const { id } = req.params; // The order ID passed in the URL
    const updates = req.body; // The data passed to update in the request body
    
    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Apply partial updates
    orders[orderIndex] = { ...orders[orderIndex], ...updates, id };

    res.json({ success: true, data: orders[orderIndex] });
});


// PUT - Full replacement of the order (passed as request body)
router.put('/:id', (req: AuthRequest, res) => {
    const { id } = req.params; // The order ID passed in the URL
    const updatedOrder: Order = req.body; // The complete order object passed in the request body

    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Replace the entire order with the new data
    updatedOrder.id = id; // Ensure the ID of the updated order remains the same
    orders[orderIndex] = updatedOrder;

    res.json({ success: true, data: updatedOrder });
});


// Delete order
router.delete('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    orders = orders.filter(order => order.id !== id);
    res.json({ success: true, message: 'Order deleted successfully' });
});

export const orderRoutes = router;
