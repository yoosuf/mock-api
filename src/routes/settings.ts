import { Router } from 'express';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Mock settings data
const mockSettings = new Map([
  ['1', {
    id: '1',
    theme: 'light',
    notifications: {
      email: {
        enabled: true,
        frequency: 'daily',
        types: ['security', 'updates', 'sharing']
      },
      push: {
        enabled: true,
        types: ['security', 'sharing']
      },
      desktop: {
        enabled: true,
        types: ['all']
      }
    },
    privacy: {
      shareActivity: true,
      showEmail: false,
      showAvatar: true
    },
    security: {
      twoFactorEnabled: false,
      lastPasswordChange: new Date(2024, 1, 1).toISOString(),
      activeSessions: [
        {
          id: 'session1',
          device: 'Chrome on MacOS',
          location: 'Mumbai, India',
          lastActive: new Date().toISOString(),
          current: true
        }
      ]
    },
    storage: {
      compressFiles: true,
      defaultVisibility: 'private',
      autoDeleteTrash: 30 // days
    }
  }]
]);

router.get('/', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  const settings = mockSettings.get(req.user.id);
  if (!settings) {
    return res.status(404).json({
      code: 'SETTINGS_NOT_FOUND',
      message: 'Settings not found'
    });
  }

  res.json(settings);
});

router.patch('/', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  const settings = mockSettings.get(req.user.id);
  if (!settings) {
    return res.status(404).json({
      code: 'SETTINGS_NOT_FOUND',
      message: 'Settings not found'
    });
  }

  const updatedSettings = {
    ...settings,
    ...req.body,
    id: settings.id // Prevent ID from being changed
  };

  mockSettings.set(req.user.id, updatedSettings);
  res.json(updatedSettings);
});

router.post('/security/2fa/enable', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  const settings = mockSettings.get(req.user.id);
  if (!settings) {
    return res.status(404).json({
      code: 'SETTINGS_NOT_FOUND',
      message: 'Settings not found'
    });
  }

  // Mock 2FA setup
  settings.security.twoFactorEnabled = true;
  mockSettings.set(req.user.id, settings);

  res.json({
    message: '2FA enabled successfully',
    qrCode: 'data:image/png;base64,mock-qr-code-data',
    backupCodes: [
      'ABCD-EFGH-IJKL',
      'MNOP-QRST-UVWX',
      'YZAB-CDEF-GHIJ'
    ]
  });
});

router.post('/security/sessions/revoke', (req: AuthRequest, res) => {
  if (!req.user?.id) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated'
    });
  }

  const { sessionId } = req.body;
  const settings = mockSettings.get(req.user.id);
  
  if (!settings) {
    return res.status(404).json({
      code: 'SETTINGS_NOT_FOUND',
      message: 'Settings not found'
    });
  }

  // Don't allow revoking current session
  const session = settings.security.activeSessions.find(s => s.id === sessionId);
  if (session?.current) {
    return res.status(400).json({
      code: 'INVALID_OPERATION',
      message: 'Cannot revoke current session'
    });
  }

  settings.security.activeSessions = settings.security.activeSessions.filter(
    s => s.id !== sessionId
  );
  mockSettings.set(req.user.id, settings);

  res.json({ message: 'Session revoked successfully' });
});

export const settingsRoutes = router;
