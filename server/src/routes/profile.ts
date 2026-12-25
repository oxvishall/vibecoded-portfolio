import express, { NextFunction, Request, Response } from 'express';
import { put } from '@vercel/blob';
import Profile from '../models/profile';

const router = express.Router();

const PICTURES = ['avatar', 'banner'];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const password = req.headers['x-admin-password'];
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// GET /api/profile - Get the uploaded picture URLs
router.get('/', async (_req: Request, res: Response) => {
  try {
    const profile = await Profile.findOne();
    res.json({ avatar: profile?.avatar, banner: profile?.banner });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// PUT /api/profile/avatar or /banner - Replace a picture (admin only). The body is the image itself.
router.put('/:picture', requireAdmin, express.raw({ type: IMAGE_TYPES, limit: '4mb' }), async (req: Request, res: Response) => {
  const { picture } = req.params;
  if (!PICTURES.includes(picture)) return res.status(404).json({ error: 'Not found' });
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    return res.status(400).json({ error: 'Send a JPG, PNG or WebP image' });
  }
  try {
    const blob = await put(`profile/${picture}`, req.body, {
      access: 'public',
      addRandomSuffix: true,
      contentType: req.headers['content-type'],
    });
    const profile = await Profile.findOneAndUpdate({}, { [picture]: blob.url }, { new: true, upsert: true });
    res.json({ avatar: profile.avatar, banner: profile.banner });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
