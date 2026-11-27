import { Router } from 'express';
import { Activity, Board, Card, List, Notification, User } from '../models/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

async function getVisibleBoardIds(user) {
  const filter = user.role === 'admin'
    ? {}
    : { $or: [{ owner: user.id }, { 'members.user': user.id }] };
  return (await Board.find(filter).distinct('_id'));
}

async function loadVisibleCards(boardIds) {
  const listIds = await List.find({ boardId: { $in: boardIds } }).distinct('_id');
  return Card.find({ listId: { $in: listIds } })
    .populate('assignedMembers', 'name email avatar')
    .populate('listId', 'title boardId');
}

router.get('/analytics', async (req, res, next) => {
  try {
    const rangeDays = req.query.days === undefined ? 7 : Number(req.query.days);
    if (![7, 30, 90].includes(rangeDays)) {
      return res.status(400).json({ message: 'Analytics range must be 7, 30, or 90 days' });
    }
    const boardIds = await getVisibleBoardIds(req.user);
    const [cards, accessibleBoards] = await Promise.all([
      loadVisibleCards(boardIds),
      Board.find({ _id: { $in: boardIds } }).select('owner members.user')
    ]);
    const teamMembers = new Set(accessibleBoards.flatMap((board) => [
      String(board.owner),
      ...board.members.map((member) => String(member.user))
    ]));
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    startOfWeek.setHours(0, 0, 0, 0);
    const total = cards.length;
    const completed = cards.filter((card) => card.completedAt).length;
    const overdue = cards.filter((card) => card.dueDate && card.dueDate < now && !card.completedAt).length;
    const dueSoon = cards.filter((card) => card.dueDate && card.dueDate >= now && card.dueDate <= new Date(now.getTime() + 7 * 86400000) && !card.completedAt).length;
    const trendStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - rangeDays + 1));
    const trendMap = new Map();
    for (let day = 0; day < rangeDays; day += 1) {
      const date = new Date(trendStart);
      date.setUTCDate(trendStart.getUTCDate() + day);
      trendMap.set(date.toISOString().slice(0, 10), {
        date: date.toISOString().slice(0, 10),
        label: new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(date),
        count: 0
      });
    }
    for (const card of cards) {
      if (!card.completedAt) continue;
      const day = new Date(card.completedAt).toISOString().slice(0, 10);
      if (trendMap.has(day)) trendMap.get(day).count += 1;
    }
    const activity = await Activity.find({ boardId: { $in: boardIds }, createdAt: { $gte: startOfWeek } })
      .populate('userId', 'name avatar').sort({ createdAt: -1 }).limit(12);
    const workload = new Map();
    for (const card of cards.filter((item) => !item.completedAt)) {
      for (const assignee of card.assignedMembers) {
        const key = String(assignee.id);
        const entry = workload.get(key) || { user: assignee, count: 0 };
        entry.count += 1;
        workload.set(key, entry);
      }
    }
    return res.json({
      metrics: {
        total, completed, pending: total - completed, overdue, dueSoon, teamMembers: teamMembers.size,
        completionRate: total ? Math.round((completed / total) * 100) : 0,
        productivityScore: total ? Math.max(0, Math.min(100, Math.round((completed / total) * 75 + (1 - overdue / total) * 25))) : 0,
        completedThisWeek: cards.filter((card) => card.completedAt && card.completedAt >= startOfWeek).length,
        completedInRange: cards.filter((card) => card.completedAt && card.completedAt >= trendStart && card.completedAt <= now).length,
        rangeDays
      },
      weeklyTrend: [...trendMap.values()],
      workload: [...workload.values()].sort((a, b) => b.count - a.count).slice(0, 8),
      activity
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/activity', async (req, res, next) => {
  try {
    const allowedTypes = ['board', 'list', 'card', 'member', 'comment'];
    const type = req.query.type;
    if (type !== undefined && type !== 'all' && !allowedTypes.includes(type)) {
      return res.status(400).json({ message: 'Activity type is not supported' });
    }
    const boardIds = await getVisibleBoardIds(req.user);
    const filter = { boardId: { $in: boardIds } };
    if (type && type !== 'all') filter.entityType = type;
    const activity = await Activity.find(filter)
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ activity });
  } catch (error) {
    return next(error);
  }
});

router.get('/my-work', async (req, res, next) => {
  try {
    const boardIds = await getVisibleBoardIds(req.user);
    const lists = await List.find({ boardId: { $in: boardIds } }).select('_id boardId title');
    const cards = await Card.find({ listId: { $in: lists.map((list) => list.id) }, assignedMembers: req.user.id })
      .populate('assignedMembers', 'name avatar')
      .sort({ dueDate: 1, priority: -1 });
    const listMap = new Map(lists.map((list) => [String(list.id), list]));
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const endOfWeek = new Date(now);
    endOfWeek.setDate(now.getDate() + (6 - ((now.getDay() + 6) % 7)));
    endOfWeek.setHours(23, 59, 59, 999);
    const tasks = cards.map((card) => ({
      ...card.toObject(),
      list: listMap.get(String(card.listId)),
      overdue: Boolean(card.dueDate && card.dueDate < now && !card.completedAt)
    }));
    const [recentActivity] = await Promise.all([
      Activity.find({ boardId: { $in: boardIds } })
        .populate('userId', 'name avatar').sort({ createdAt: -1 }).limit(8)
    ]);
    const completedCount = tasks.filter((task) => task.completedAt).length;
    const overdueCount = tasks.filter((task) => task.overdue).length;
    return res.json({
      tasks,
      groups: {
        overdue: tasks.filter((task) => task.overdue),
        dueToday: tasks.filter((task) => task.dueDate && task.dueDate >= now && task.dueDate < tomorrow && !task.completedAt),
        dueThisWeek: tasks.filter((task) => task.dueDate && task.dueDate >= tomorrow && task.dueDate <= endOfWeek && !task.completedAt)
      },
      completionRate: tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0,
      productivityScore: tasks.length ? Math.max(0, Math.min(100, Math.round((completedCount / tasks.length) * 75 + (1 - overdueCount / tasks.length) * 25))) : 0,
      recentActivity
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/admin/users', requireRole('admin'), async (req, res, next) => {
  try {
    const [users, boardCount, cardCount] = await Promise.all([
      User.find().select('name email role avatar createdAt emailVerifiedAt').sort({ createdAt: -1 }).limit(100),
      Board.countDocuments(),
      Card.countDocuments()
    ]);
    return res.json({ users, totals: { users: await User.countDocuments(), boards: boardCount, cards: cardCount } });
  } catch (error) {
    return next(error);
  }
});

router.patch('/admin/users/:userId/role', requireRole('admin'), async (req, res, next) => {
  try {
    if (!['admin', 'owner', 'member'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role' });
    if (req.params.userId === req.user.id && req.body.role !== 'admin') {
      return res.status(400).json({ message: 'You cannot remove your own admin role' });
    }
    const user = await User.findByIdAndUpdate(req.params.userId, { role: req.body.role }, { new: true }).select('name email role avatar');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
});

router.patch('/profile', async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) updates.name = req.body.name.trim();
    if (typeof req.body.avatar === 'string') updates.avatar = req.body.avatar.trim();
    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true })
      .select('name email role avatar emailVerifiedAt');
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
});

router.get('/notifications/unread-count', async (req, res, next) => {
  try {
    const unread = await Notification.countDocuments({ userId: req.user.id, readAt: null });
    return res.json({ unread });
  } catch (error) {
    return next(error);
  }
});

export default router;
