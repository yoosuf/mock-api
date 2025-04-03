import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/user';
import { personRoutes } from './routes/person';
import { locationRoutes } from './routes/location';
import { profileRoutes } from './routes/profile';
import { settingsRoutes } from './routes/settings';
import { orderRoutes } from './routes/order';
import { holdersOfRightsRoutes } from './routes/holdersOfRIghts';

import { authenticateToken } from './middleware/auth';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/v2/auth', authRoutes);
app.use('/api/v2/profile', authenticateToken, profileRoutes);
app.use('/api/v2/settings', authenticateToken, settingsRoutes);
app.use('/api/v2/users', userRoutes);
app.use('/api/v2/people', personRoutes);
app.use('/api/v2/locations', locationRoutes);
app.use('/api/v2/holders-of-rights', holdersOfRightsRoutes);
app.use('/api/v2/orders', orderRoutes);
// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    code: err.code || 'INTERNAL_SERVER_ERROR',
    message: err.message || 'An unexpected error occurred',
    details: err.details
  });
});

app.listen(port, () => {
  console.log(`Mock API server running at http://localhost:${port}`);
});
