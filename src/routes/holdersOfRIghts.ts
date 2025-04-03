import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth';

// Define types for holders of rights data
interface HolderOfRights {
    id: string;
    name: string;
    type: string; // e.g., Individual, Organization
    email: string;
    phone: string;
    address: string;
    createdAt: string;
}

const router = Router();

// Sample holders of rights data
let holdersOfRights: HolderOfRights[] = [
    {
        id: '1',
        name: 'John Doe',
        type: 'Individual',
        email: 'john.doe@example.com',
        phone: '123-456-7890',
        address: '123 Main St, City, Country',
        createdAt: '2025-03-01'
    },
    {
        id: '2',
        name: 'ABC Corporation',
        type: 'Organization',
        email: 'contact@abccorp.com',
        phone: '987-654-3210',
        address: '456 Business Ave, City, Country',
        createdAt: '2025-03-05'
    }
];

// Get all holders of rights with optional filters
router.get('/', (req: AuthRequest, res) => {
    const { search, type } = req.query;
    let filteredHolders = [...holdersOfRights];

    if (type) {
        filteredHolders = filteredHolders.filter(holder => holder.type.toLowerCase() === type.toString().toLowerCase());
    }

    if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredHolders = filteredHolders.filter(holder => 
            holder.name.toLowerCase().includes(searchTerm) ||
            holder.email.toLowerCase().includes(searchTerm)
        );
    }

    res.json({
        success: true,
        data: filteredHolders
    });
});

// Get holder of rights by ID
router.get('/:id', (req: AuthRequest, res) => {
    const holder = holdersOfRights.find(holder => holder.id === req.params.id);
    
    if (!holder) {
        return res.status(404).json({
            success: false,
            error: 'Holder of rights not found'
        });
    }

    res.json({
        success: true,
        data: holder
    });
});

// Create new holder of rights
router.post('/', (req: AuthRequest, res) => {
    const { name, type, email, phone, address } = req.body;

    if (!name || !type || !email || !phone || !address) {
        return res.status(400).json({
            success: false,
            error: 'Invalid holder data'
        });
    }

    const newHolder: HolderOfRights = {
        id: uuidv4(),
        name,
        type,
        email,
        phone,
        address,
        createdAt: new Date().toISOString().split('T')[0]
    };

    holdersOfRights.push(newHolder);

    res.status(201).json({
        success: true,
        data: newHolder
    });
});

// Update holder of rights
router.patch('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    const holderIndex = holdersOfRights.findIndex(holder => holder.id === id);
    
    if (holderIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'Holder of rights not found'
        });
    }

    holdersOfRights[holderIndex] = { ...holdersOfRights[holderIndex], ...updates, id };

    res.json({
        success: true,
        data: holdersOfRights[holderIndex]
    });
});

// Delete holder of rights
router.delete('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const holderIndex = holdersOfRights.findIndex(holder => holder.id === id);
    
    if (holderIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'Holder of rights not found'
        });
    }

    holdersOfRights = holdersOfRights.filter(holder => holder.id !== id);

    res.json({
        success: true,
        message: 'Holder of rights deleted successfully'
    });
});

export const holdersOfRightsRoutes = router;
