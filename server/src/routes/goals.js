import { Router } from 'express';
import mongoose from 'mongoose';
import { Goal } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

function parseTargetDate(value) {
  if (value === null || value === '') return { valid: true, date: null };
  if (typeof value !== 'string') return { valid: false, date: null };
  const date = new Date(value);
  return { valid: !Number.isNaN(date.getTime()), date };
}

router.get('/goals', async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user.id })
      .sort({ completedAt: 1, targetDate: 1, createdAt: -1 });
    return res.json({ goals });
  } catch (error) {
    return next(error);
  }
});

router.post('/goals', async (req, res, next) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (!title || title.length > 120) {
      return res.status(400).json({ message: 'A goal title of 1 to 120 characters is required' });
    }
    if (req.body?.description !== undefined && typeof req.body.description !== 'string') {
      return res.status(400).json({ message: 'Goal description must be text' });
    }
    if (description.length > 1000) {
      return res.status(400).json({ message: 'Goal description must be 1000 characters or fewer' });
    }
    const target = parseTargetDate(req.body?.targetDate);
    if (req.body?.targetDate !== undefined && !target.valid) {
      return res.status(400).json({ message: 'A valid target date is required' });
    }
    const goal = await Goal.create({
      userId: req.user.id,
      title,
      description,
      targetDate: target.date
    });
    return res.status(201).json({ goal });
  } catch (error) {
    return next(error);
  }
});

router.patch('/goals/:goalId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.goalId)) {
      return res.status(400).json({ message: 'A valid goal is required' });
    }
    const goal = await Goal.findOne({ _id: req.params.goalId, userId: req.user.id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });

    const body = req.body || {};
    let updated = false;
    if (body.title !== undefined) {
      if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 120) {
        return res.status(400).json({ message: 'A goal title of 1 to 120 characters is required' });
      }
      goal.title = body.title.trim();
      updated = true;
    }
    if (body.description !== undefined) {
      if (typeof body.description !== 'string' || body.description.trim().length > 1000) {
        return res.status(400).json({ message: 'Goal description must be 1000 characters or fewer' });
      }
      goal.description = body.description.trim();
      updated = true;
    }
    if (body.targetDate !== undefined) {
      const target = parseTargetDate(body.targetDate);
      if (!target.valid) return res.status(400).json({ message: 'A valid target date is required' });
      goal.targetDate = target.date;
      updated = true;
    }
    if (body.completed !== undefined) {
      if (typeof body.completed !== 'boolean') {
        return res.status(400).json({ message: 'Goal completion must be a boolean' });
      }
      goal.completedAt = body.completed ? goal.completedAt || new Date() : null;
      updated = true;
    }
    if (!updated) return res.status(400).json({ message: 'Provide a goal field to update' });

    await goal.save();
    return res.json({ goal });
  } catch (error) {
    return next(error);
  }
});

router.delete('/goals/:goalId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.goalId)) {
      return res.status(400).json({ message: 'A valid goal is required' });
    }
    const goal = await Goal.findOneAndDelete({ _id: req.params.goalId, userId: req.user.id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    return res.json({ message: 'Goal deleted' });
  } catch (error) {
    return next(error);
  }
});

export default router;
