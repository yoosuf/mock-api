import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth';
import { faker } from '@faker-js/faker';

// Define types for location data
interface Location {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    createdAt: string;
}

const router = Router();

// Sample location data using faker for generating cemetery-related names
let locations: Location[] = Array.from({ length: 5 }).map(() => {
    return {
        id: uuidv4(),
        name: `${faker.location.city()} Cemetery`, // Fake cemetery names
        address: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        country: faker.location.country(),
        zipCode: faker.location.zipCode(),
        createdAt: faker.date.past().toISOString().split('T')[0] // formatted as YYYY-MM-DD
    };
});

// Get all locations with optional filters
router.get('/', (req: AuthRequest, res) => {
    const { search, city, country } = req.query;
    let filteredLocations = [...locations];

    if (city) {
        filteredLocations = filteredLocations.filter(location => location.city.toLowerCase() === city.toString().toLowerCase());
    }

    if (country) {
        filteredLocations = filteredLocations.filter(location => location.country.toLowerCase() === country.toString().toLowerCase());
    }

    if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredLocations = filteredLocations.filter(location => 
            location.name.toLowerCase().includes(searchTerm) ||
            location.address.toLowerCase().includes(searchTerm)
        );
    }

    res.json({
        success: true,
        data: filteredLocations
    });
});

// Get location by ID
router.get('/:id', (req: AuthRequest, res) => {
    const location = locations.find(location => location.id === req.params.id);
    
    if (!location) {
        return res.status(404).json({
            success: false,
            error: 'Location not found'
        });
    }

    res.json({
        success: true,
        data: location
    });
});

// Create new location
router.post('/', (req: AuthRequest, res) => {
    const { name, address, city, state, country, zipCode } = req.body;

    if (!name || !address || !city || !country || !zipCode) {
        return res.status(400).json({
            success: false,
            error: 'Invalid location data'
        });
    }

    const newLocation: Location = {
        id: uuidv4(),
        name,
        address,
        city,
        state: state || '',
        country,
        zipCode,
        createdAt: new Date().toISOString().split('T')[0]
    };

    locations.push(newLocation);

    res.status(201).json({
        success: true,
        data: newLocation
    });
});

// Update location
router.patch('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    const locationIndex = locations.findIndex(location => location.id === id);
    
    if (locationIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'Location not found'
        });
    }

    locations[locationIndex] = { ...locations[locationIndex], ...updates, id };

    res.json({
        success: true,
        data: locations[locationIndex]
    });
});

// Delete location
router.delete('/:id', (req: AuthRequest, res) => {
    const { id } = req.params;
    const locationIndex = locations.findIndex(location => location.id === id);
    
    if (locationIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'Location not found'
        });
    }

    locations = locations.filter(location => location.id !== id);

    res.json({
        success: true,
        message: 'Location deleted successfully'
    });
});

export const locationRoutes = router;
