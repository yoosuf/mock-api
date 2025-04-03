import { Router } from 'express';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Mock user profile data
const mockProfiles = new Map([
  ['1', {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://i.pravatar.cc/150?u=admin',
    company: 'ByondCloud Inc.',
    position: 'System Administrator',
    phone: '+1 (555) 123-4567',
    timezone: 'Asia/Kolkata',
    language: 'en',
    notifications: {
      email: true,
      push: true,
      desktop: true
    },
    lastLogin: new Date().toISOString(),
    createdAt: new Date(2024, 0, 1).toISOString()
  }]
]);

router.get('/', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  const profile = mockProfiles.get(req.user.id);
  if (!profile) {
    return res.status(404).json({
      code: 'PROFILE_NOT_FOUND',
      message: 'Profile not found'
    });
  }

  res.json(profile);
});

router.patch('/', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  const profile = mockProfiles.get(req.user.id);
  if (!profile) {
    return res.status(404).json({
      code: 'PROFILE_NOT_FOUND',
      message: 'Profile not found'
    });
  }

  const updatedProfile = {
    ...profile,
    ...req.body,
    id: profile.id, // Prevent ID from being changed
    email: profile.email, // Prevent email from being changed
    role: profile.role // Prevent role from being changed
  };

  mockProfiles.set(req.user.id, updatedProfile);
  res.json(updatedProfile);
});

router.post('/avatar', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  // In a real implementation, this would handle file upload
  // For mock purposes, we'll just update the avatar URL
  const profile = mockProfiles.get(req.user.id);
  if (!profile) {
    return res.status(404).json({
      code: 'PROFILE_NOT_FOUND',
      message: 'Profile not found'
    });
  }

  const newAvatarUrl = `https://i.pravatar.cc/150?u=${profile.id}-${Date.now()}`;
  profile.avatar = newAvatarUrl;
  mockProfiles.set(req.user.id, profile);

  res.json({ avatar: newAvatarUrl });
});

export const profileRoutes = router;
