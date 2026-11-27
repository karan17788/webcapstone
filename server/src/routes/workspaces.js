import { Router } from 'express';
import mongoose from 'mongoose';
import { Board, Card, List, Notification, User, Workspace } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { ensureDefaultWorkspace } from '../utils/workspaces.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
router.use('/workspaces', requireAuth);

function workspaceRole(workspace, user) {
  if (user.role === 'admin' || workspace.owner.equals(user.id)) return 'owner';
  return workspace.members.find((member) => member.user.equals(user.id))?.role || null;
}

async function loadWorkspaceAccess(req, res, next) {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
    const role = workspaceRole(workspace, req.user);
    if (!role) return res.status(403).json({ message: 'You do not have access to this workspace' });
    req.workspace = workspace;
    req.workspaceRole = role;
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireWorkspaceManager(req, res, next) {
  if (!['owner', 'admin'].includes(req.workspaceRole)) {
    return res.status(403).json({ message: 'Workspace owner or admin permissions required' });
  }
  return next();
}

function requireWorkspaceOwner(req, res, next) {
  if (req.user.role !== 'admin' && !req.workspace.owner.equals(req.user.id)) {
    return res.status(403).json({ message: 'Workspace owner permissions required' });
  }
  return next();
}

router.get('/workspaces', async (req, res, next) => {
  try {
    await ensureDefaultWorkspace(req.user.id);
    const workspaces = await Workspace.find({ 'members.user': req.user.id })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ isDefault: -1, updatedAt: -1 });
    return res.json({ workspaces });
  } catch (error) {
    return next(error);
  }
});

router.post('/workspaces', async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (req.body?.description !== undefined && typeof req.body.description !== 'string') {
      return res.status(400).json({ message: 'Workspace description must be text' });
    }
    if (!name || name.length > 100) {
      return res.status(400).json({ message: 'Workspace name is required and must be 100 characters or fewer' });
    }
    if (description.length > 2000) {
      return res.status(400).json({ message: 'Workspace description must be 2000 characters or fewer' });
    }
    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user.id,
      members: [{ user: req.user.id, role: 'owner' }]
    });
    return res.status(201).json({ workspace });
  } catch (error) {
    return next(error);
  }
});

router.get('/workspaces/:workspaceId', loadWorkspaceAccess, async (req, res, next) => {
  try {
    const boardFilter = req.user.role === 'admin'
      ? { workspaceId: req.workspace.id }
      : {
          workspaceId: req.workspace.id,
          $or: [{ owner: req.user.id }, { 'members.user': req.user.id }]
        };
    const boards = await Board.find(boardFilter)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ updatedAt: -1 });
    const lists = await List.find({ boardId: { $in: boards.map((board) => board.id) } }).select('boardId');
    const listIds = lists.map((list) => list.id);
    const cards = await Card.find({ listId: { $in: listIds } }).select('listId completedAt');
    const listToBoard = new Map(lists.map((list) => [String(list.id), String(list.boardId)]));
    const projects = boards.map((board) => {
      const boardCards = cards.filter((card) => listToBoard.get(String(card.listId)) === String(board.id));
      return {
        ...board.toObject(),
        cardCount: boardCards.length,
        completedCount: boardCards.filter((card) => card.completedAt).length
      };
    });
    const workspace = await Workspace.findById(req.workspace.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');
    return res.json({ workspace, boards: projects, role: req.workspaceRole });
  } catch (error) {
    return next(error);
  }
});

router.patch('/workspaces/:workspaceId', loadWorkspaceAccess, requireWorkspaceManager, async (req, res, next) => {
  try {
    const { name, description } = req.body || {};
    if (name === undefined && description === undefined) {
      return res.status(400).json({ message: 'Provide a workspace name or description to update' });
    }
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
        return res.status(400).json({ message: 'Workspace name is required and must be 100 characters or fewer' });
      }
      req.workspace.name = name.trim();
    }
    if (description !== undefined) {
      if (typeof description !== 'string' || description.trim().length > 2000) {
        return res.status(400).json({ message: 'Workspace description must be 2000 characters or fewer' });
      }
      req.workspace.description = description.trim();
    }
    await req.workspace.save();
    return res.json({ workspace: req.workspace });
  } catch (error) {
    return next(error);
  }
});

router.post('/workspaces/:workspaceId/members', loadWorkspaceAccess, requireWorkspaceManager, async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.toLowerCase().trim() : '';
    if (!emailPattern.test(email || '')) return res.status(400).json({ message: 'A valid email address is required' });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'No SprintFlow account was found for that email' });
    if (req.workspace.members.some((member) => member.user.equals(user.id))) {
      return res.status(409).json({ message: 'This person is already a workspace member' });
    }
    req.workspace.members.push({ user: user.id, role: 'member' });
    await req.workspace.save();
    await Notification.create({
      userId: user.id,
      type: 'invitation',
      title: `You were added to ${req.workspace.name}`,
      body: `${req.user.email} added you to a workspace. Board access remains managed separately.`,
      link: '/workspace'
    });
    return res.status(201).json({ message: `${user.name} was added to the workspace` });
  } catch (error) {
    return next(error);
  }
});

router.patch('/workspaces/:workspaceId/members/:userId/role', loadWorkspaceAccess, requireWorkspaceOwner, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId) || !['admin', 'member'].includes(req.body?.role)) {
      return res.status(400).json({ message: 'A valid member and workspace role are required' });
    }
    const member = req.workspace.members.find((item) => item.user.equals(req.params.userId));
    if (!member) return res.status(404).json({ message: 'Workspace member not found' });
    if (member.user.equals(req.workspace.owner)) {
      return res.status(400).json({ message: 'The workspace owner role cannot be changed here' });
    }
    member.role = req.body.role;
    await req.workspace.save();
    return res.json({ message: 'Workspace role updated' });
  } catch (error) {
    return next(error);
  }
});

router.delete('/workspaces/:workspaceId/members/:userId', loadWorkspaceAccess, requireWorkspaceManager, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'A valid workspace member is required' });
    }
    if (req.workspace.owner.equals(req.params.userId)) {
      return res.status(400).json({ message: 'The workspace owner cannot be removed' });
    }
    const before = req.workspace.members.length;
    req.workspace.members = req.workspace.members.filter((member) => !member.user.equals(req.params.userId));
    if (req.workspace.members.length === before) return res.status(404).json({ message: 'Workspace member not found' });
    await req.workspace.save();
    return res.json({ message: 'Workspace membership removed. Existing board membership is unchanged.' });
  } catch (error) {
    return next(error);
  }
});

export default router;
