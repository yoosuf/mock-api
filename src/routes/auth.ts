import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, generateToken, authenticateToken } from '../middleware/auth';

interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: string;
  avatar: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
}

const router: Router = Router();
const JWT_SECRET: string = 'your-secret-key'; // In production, this should be in environment variables

// Mock user data
const mockUser = {
  id: '1',
  email: 'admin@example.com',
  name: 'Admin User',
  role: 'admin',
  avatar: 'https://i.pravatar.cc/150?u=admin'
};

// Mock users database
const users = new Map([
  ['admin@example.com', { ...mockUser, password: 'admin123' }]
]);

router.post('/register', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_INPUT',
        message: 'Email and password are required'
      }
    });
  }

  if (users.has(email)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'EMAIL_TAKEN',
        message: 'Email is already registered'
      }
    });
  }

  // Create new user
  const newUser = {
    id: String(users.size + 1),
    email,
    name: email.split('@')[0],
    role: 'user',
    avatar: `https://i.pravatar.cc/150?u=${email}`,
    password
  };

  users.set(email, newUser);

  res.status(201).json({
    success: true,
    data: {
      message: 'Registration successful'
    }
  });
});

router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = users.get(email);
  if (!user || user.password !== password) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password'
      }
    });
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role
  });

  const { password: _, ...userWithoutPassword } = user;
  res.json({
    success: true,
    data: {
      token,
      user: userWithoutPassword
    }
  });
});

// Protected routes - require authentication
router.post('/refresh', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Not authenticated'
      }
    });
  }

  try {
    const token = generateToken({
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    });

    res.json({
      success: true,
      data: {
        token
      }
    });
  } catch (err) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid token'
      }
    });
  }
});

router.post('/logout', authenticateToken, (req: AuthRequest, res: Response) => {
  res.json({
    success: true,
    data: {
      message: 'Logged out successfully'
    }
  });
});

router.get('/me', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Not authenticated'
      }
    });
  }

  const user = users.get(req.user.email);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'User not found'
      }
    });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json({
    success: true,
    data: userWithoutPassword
  });
});

router.post('/forgot-password', (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_INPUT',
        message: 'Email is required'
      }
    });
  }

  // In a real implementation, we would send an email with a reset link
  res.json({
    success: true,
    data: {
      message: 'If an account exists with this email, a password reset link will be sent'
    }
  });
});

router.post('/reset-password', (req: Request, res: Response) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_INPUT',
        message: 'Token and new password are required'
      }
    });
  }

  // In a real implementation, we would verify the token and update the password
  res.json({
    success: true,
    data: {
      message: 'Password has been reset successfully'
    }
  });
});

export { router as authRoutes };
