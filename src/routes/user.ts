import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth';
import { faker } from '@faker-js/faker';

// Define types for user data
interface User {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user' | 'manager';
    createdAt: string;
}

const router = Router();

// Sample user data using faker for generating fake data
let users: User[] = Array.from({ length: 5 }).map(() => {
    return {
        id: uuidv4(),
        name: `${faker.person.firstName()} ${faker.person.lastName()}`,
        email: faker.internet.email(),
        role: faker.helpers.arrayElement(['admin', 'user', 'manager']),
        createdAt: faker.date.past().toISOString().split('T')[0] // formatted as YYYY-MM-DD
    };
});

// Get all users with optional filters
router.get('/', (req: AuthRequest, res) => {
    const { role, search } = req.query;
    let filteredUsers = [...users];

    if (role) {
        filteredUsers = filteredUsers.filter(user => user.role === role);
    }

    if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredUsers = filteredUsers.filter(user => 
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm)
        );
    }

    res.json({
        success: true,
        data: filteredUsers
    });
});

// Get user by ID
router.get('/:id', (req: AuthRequest, res) => {
    const user = users.find(user => user.id === req.params.id);
    
    if (!user) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    res.json({
        success: true,
        data: user
    });
});

// Create new user
router.post('/', (req: AuthRequest, res) => {
    const { name, email, role } = req.body;

    if (!name || !email || !role) {
        return res.status(400).json({
            success: false,
            error: 'Invalid user data'
        });
    }

    const newUser: User = {
        id: uuidv4(),
        name,
        email,
        role,
        createdAt: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);

    res.status(201).json({
        success: true,
        data: newUser
    });
});

// Update user
router.patch('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    users[userIndex] = { ...users[userIndex], ...updates, id };

    res.json({
        success: true,
        data: users[userIndex]
    });
});

// Delete user
router.delete('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    users = users.filter(user => user.id !== id);

    res.json({
        success: true,
        message: 'User deleted successfully'
    });
});

export const userRoutes = router;
