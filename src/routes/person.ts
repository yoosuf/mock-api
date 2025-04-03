import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth';
import { faker } from '@faker-js/faker';

// Define types for person data
interface Person {
    id: string;
    firstName: string;
    lastName: string;
    age: number;
    email: string;
    address: string;
    createdAt: string;
}

const router = Router();

// Sample person data using faker for generating fake data
let persons: Person[] = Array.from({ length: 5 }).map(() => {
    return {
        id: uuidv4(),
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        age: faker.number.int({ min: 18, max: 80 }),
        email: faker.internet.email(),
        address: faker.location.streetAddress(),
        createdAt: faker.date.past().toISOString().split('T')[0] // formatted as YYYY-MM-DD
    };
});

// Get all persons with optional filters
router.get('/', (req: AuthRequest, res) => {
    const { search } = req.query;
    let filteredPersons = [...persons];

    if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredPersons = filteredPersons.filter(person => 
            person.firstName.toLowerCase().includes(searchTerm) ||
            person.lastName.toLowerCase().includes(searchTerm) ||
            person.email.toLowerCase().includes(searchTerm)
        );
    }

    res.json({
        success: true,
        data: filteredPersons
    });
});

// Get person by ID
router.get('/:id', (req: AuthRequest, res) => {
    const person = persons.find(person => person.id === req.params.id);
    
    if (!person) {
        return res.status(404).json({
            success: false,
            error: 'Person not found'
        });
    }

    res.json({
        success: true,
        data: person
    });
});

// Create new person
router.post('/', (req: AuthRequest, res) => {
    const { firstName, lastName, age, email, address } = req.body;

    if (!firstName || !lastName || !age || !email || !address) {
        return res.status(400).json({
            success: false,
            error: 'Invalid person data'
        });
    }

    const newPerson: Person = {
        id: uuidv4(),
        firstName,
        lastName,
        age,
        email,
        address,
        createdAt: new Date().toISOString().split('T')[0]
    };

    persons.push(newPerson);

    res.status(201).json({
        success: true,
        data: newPerson
    });
});

// Update person
router.patch('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    const personIndex = persons.findIndex(person => person.id === id);
    
    if (personIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'Person not found'
        });
    }

    persons[personIndex] = { ...persons[personIndex], ...updates, id };

    res.json({
        success: true,
        data: persons[personIndex]
    });
});

// Delete person
router.delete('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const personIndex = persons.findIndex(person => person.id === id);
    
    if (personIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'Person not found'
        });
    }

    persons = persons.filter(person => person.id !== id);

    res.json({
        success: true,
        message: 'Person deleted successfully'
    });
});

export const personRoutes = router;
