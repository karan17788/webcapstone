import { Router } from 'express';
import mongoose from 'mongoose';
import { Activity, Board, Card, Comment, List, Notification, User, Workspace } from '../models/index.js';
import { loadBoardAccess, requireAuth, requireBoardOwner } from '../middleware/auth.js';
import { ensureDefaultWorkspace } from '../utils/workspaces.js';

const router = Router();
router.use(requireAuth);

async function addActivity(boardId, userId, action, entityType, entityId) {
  await Activity.create({ boardId, userId, action, entityType, entityId });
}

async function findCardInBoard(boardId, cardId) {
  const card = await Card.findById(cardId).populate('assignedMembers', 'name email avatar');
  if (!card) return null;
  const list = await List.findOne({ _id: card.listId, boardId });
  return list ? { card, list } : null;
}

router.get('/boards', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user.id }, { 'members.user': req.user.id }] };
    if (req.query.workspaceId) {
      if (!mongoose.isValidObjectId(req.query.workspaceId)) return res.status(400).json({ message: 'Invalid workspace id' });
      filter.workspaceId = req.query.workspaceId;
    }
    const boards = await Board.find(filter)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ updatedAt: -1 });
    const boardIds = boards.map((board) => board._id);
    const [lists, cards] = await Promise.all([
      List.find({ boardId: { $in: boardIds } }).select('boardId'),
      Card.find({ listId: { $in: await List.find({ boardId: { $in: boardIds } }).distinct('_id') } }).select('listId completedAt')
    ]);
    const listToBoard = new Map((await List.find({ boardId: { $in: boardIds } }).select('_id boardId')).map((list) => [String(list._id), String(list.boardId)]));
    const items = boards.map((board) => {
      const boardLists = lists.filter((list) => list.boardId.equals(board._id)).length;
      const boardCards = cards.filter((card) => listToBoard.get(String(card.listId)) === String(board._id));
      return { ...board.toObject(), listCount: boardLists, cardCount: boardCards.length, completedCount: boardCards.filter((card) => card.completedAt).length };
    });
    return res.json({ boards: items });
  } catch (error) {
    return next(error);
  }
});

router.post('/boards', async (req, res, next) => {
  try {
    const { title, description = '', background = 'violet', visibility = 'private', workspaceId } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Board title is required' });
    let workspace;
    if (workspaceId) {
      if (!mongoose.isValidObjectId(workspaceId)) return res.status(400).json({ message: 'Invalid workspace id' });
      workspace = await Workspace.findById(workspaceId);
      if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
      const membership = workspace.members.find((member) => member.user.equals(req.user.id));
      if (req.user.role !== 'admin' && !['owner', 'admin'].includes(membership?.role)) {
        return res.status(403).json({ message: 'Workspace owner or admin permissions are required to create a board here' });
      }
    } else {
      workspace = await ensureDefaultWorkspace(req.user.id);
    }
    const board = await Board.create({
      title: title.trim(), description, background, visibility, workspaceId: workspace.id, owner: req.user.id,
      members: [{ user: req.user.id, role: 'owner' }]
    });
    await List.insertMany([
      { title: 'To do', boardId: board.id, position: 0 },
      { title: 'In progress', boardId: board.id, position: 1 },
      { title: 'Done', boardId: board.id, position: 2 }
    ]);
    await addActivity(board.id, req.user.id, 'created this board', 'board', board.id);
    return res.status(201).json({ board });
  } catch (error) {
    return next(error);
  }
});

router.get('/boards/:boardId', loadBoardAccess, async (req, res, next) => {
  try {
    const [board, lists, activity] = await Promise.all([
      Board.findById(req.board.id).populate('owner', 'name email avatar').populate('members.user', 'name email avatar'),
      List.find({ boardId: req.board.id }).sort({ position: 1 }),
      Activity.find({ boardId: req.board.id }).populate('userId', 'name avatar').sort({ createdAt: -1 }).limit(25)
    ]);
    const cards = await Card.find({ listId: { $in: lists.map((list) => list.id) } })
      .populate('assignedMembers', 'name email avatar')
      .populate('createdBy', 'name avatar')
      .sort({ position: 1 });
    return res.json({ board, lists, cards, activity });
  } catch (error) {
    return next(error);
  }
});

router.patch('/boards/:boardId', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const allowed = ['title', 'description', 'background', 'visibility', 'archivedAt'];
    for (const key of allowed) if (req.body[key] !== undefined) req.board[key] = req.body[key];
    await req.board.save();
    return res.json({ board: req.board });
  } catch (error) {
    return next(error);
  }
});

router.delete('/boards/:boardId', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const lists = await List.find({ boardId: req.board.id }).select('_id');
    const listIds = lists.map((list) => list._id);
    const cardIds = await Card.find({ listId: { $in: listIds } }).distinct('_id');
    await Promise.all([
      Board.deleteOne({ _id: req.board.id }),
      List.deleteMany({ boardId: req.board.id }),
      Card.deleteMany({ listId: { $in: listIds } }),
      Comment.deleteMany({ cardId: { $in: cardIds } }),
      Activity.deleteMany({ boardId: req.board.id })
    ]);
    return res.json({ message: 'Board deleted' });
  } catch (error) {
    return next(error);
  }
});

router.post('/boards/:boardId/invitations', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    const user = email && await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'No SprintFlow account was found for that email' });
    if (req.board.members.some((member) => member.user.equals(user.id))) {
      return res.status(409).json({ message: 'This person is already a board member' });
    }
    const workspace = req.board.workspaceId
      ? await Workspace.findById(req.board.workspaceId)
      : await ensureDefaultWorkspace(req.board.owner);
    if (workspace && !req.board.workspaceId) {
      req.board.workspaceId = workspace.id;
      await req.board.save();
    }
    req.board.members.push({ user: user.id, role: 'member' });
    await req.board.save();
    if (workspace && !workspace.members.some((member) => member.user.equals(user.id))) {
      workspace.members.push({ user: user.id, role: 'member' });
      await workspace.save();
    }
    await Notification.create({
      userId: user.id, type: 'invitation', title: `You were added to ${req.board.title}`,
      body: `${req.user.email} invited you to collaborate on a board.`, link: `/boards/${req.board.id}`
    });
    await addActivity(req.board.id, req.user.id, `invited ${user.name}`, 'member', user.id);
    return res.status(201).json({ message: `${user.name} was added to the board` });
  } catch (error) {
    return next(error);
  }
});

router.delete('/boards/:boardId/members/:userId', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    if (req.board.owner.equals(req.params.userId)) return res.status(400).json({ message: 'The board owner cannot be removed' });
    req.board.members = req.board.members.filter((member) => !member.user.equals(req.params.userId));
    await req.board.save();
    return res.json({ message: 'Member removed' });
  } catch (error) {
    return next(error);
  }
});

router.post('/boards/:boardId/lists', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    if (!req.body.title?.trim()) return res.status(400).json({ message: 'List title is required' });
    const position = await List.countDocuments({ boardId: req.board.id });
    const list = await List.create({ title: req.body.title.trim(), boardId: req.board.id, position });
    await addActivity(req.board.id, req.user.id, `created list ${list.title}`, 'list', list.id);
    return res.status(201).json({ list });
  } catch (error) {
    return next(error);
  }
});

router.patch('/boards/:boardId/lists/:listId', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const list = await List.findOne({ _id: req.params.listId, boardId: req.board.id });
    if (!list) return res.status(404).json({ message: 'List not found' });
    if (req.body.title !== undefined) list.title = req.body.title.trim();
    if (Number.isFinite(req.body.position)) list.position = req.body.position;
    await list.save();
    return res.json({ list });
  } catch (error) {
    return next(error);
  }
});

router.delete('/boards/:boardId/lists/:listId', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const list = await List.findOne({ _id: req.params.listId, boardId: req.board.id });
    if (!list) return res.status(404).json({ message: 'List not found' });
    const cardIds = await Card.find({ listId: list.id }).distinct('_id');
    await Promise.all([
      List.deleteOne({ _id: list.id }),
      Card.deleteMany({ listId: list.id }),
      Comment.deleteMany({ cardId: { $in: cardIds } })
    ]);
    return res.json({ message: 'List and its cards deleted' });
  } catch (error) {
    return next(error);
  }
});

router.post('/boards/:boardId/cards', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const { title, listId, description = '', priority = 'medium', dueDate = null, labels = [], assignedMembers = [] } = req.body;
    if (!title?.trim() || !mongoose.isValidObjectId(listId)) return res.status(400).json({ message: 'Card title and valid list are required' });
    const list = await List.findOne({ _id: listId, boardId: req.board.id });
    if (!list) return res.status(400).json({ message: 'The selected list does not belong to this board' });
    const memberIds = req.board.members.map((member) => String(member.user));
    const validAssignments = assignedMembers.filter((id) => memberIds.includes(String(id)));
    const position = await Card.countDocuments({ listId });
    const card = await Card.create({
      title: title.trim(), listId, description, priority, dueDate, labels,
      assignedMembers: validAssignments, createdBy: req.user.id, position
    });
    for (const userId of validAssignments) {
      await Notification.create({ userId, type: 'assignment', title: 'A task was assigned to you', body: card.title, link: `/boards/${req.board.id}` });
    }
    await addActivity(req.board.id, req.user.id, `created task ${card.title}`, 'card', card.id);
    return res.status(201).json({ card: await card.populate('assignedMembers', 'name email avatar') });
  } catch (error) {
    return next(error);
  }
});

router.patch('/boards/:boardId/cards/:cardId', loadBoardAccess, async (req, res, next) => {
  try {
    const result = await findCardInBoard(req.board.id, req.params.cardId);
    if (!result) return res.status(404).json({ message: 'Card not found' });
    const { card } = result;
    const isOwner = req.user.role === 'admin' || req.boardRole === 'owner';
    const isAssigned = card.assignedMembers.some((member) => member.id === req.user.id);
    if (!isOwner && (!isAssigned || Object.keys(req.body).some((key) => !['completedAt'].includes(key)))) {
      return res.status(403).json({ message: 'Members can update completion on tasks assigned to them' });
    }
    const allowed = isOwner
      ? ['title', 'description', 'priority', 'dueDate', 'labels', 'assignedMembers', 'position', 'completedAt']
      : ['completedAt'];
    if (isOwner && Array.isArray(req.body.assignedMembers)) {
      const boardMemberIds = new Set(req.board.members.map((member) => String(member.user)));
      if (req.body.assignedMembers.some((userId) => !boardMemberIds.has(String(userId)))) {
        return res.status(400).json({ message: 'Tasks can only be assigned to members of this board' });
      }
    }
    for (const key of allowed) if (req.body[key] !== undefined) card[key] = req.body[key];
    await card.save();
    await addActivity(req.board.id, req.user.id, `updated task ${card.title}`, 'card', card.id);
    return res.json({ card: await card.populate('assignedMembers', 'name email avatar') });
  } catch (error) {
    return next(error);
  }
});

router.patch('/boards/:boardId/cards/:cardId/move', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const { listId, position = 0 } = req.body;
    const result = await findCardInBoard(req.board.id, req.params.cardId);
    const targetList = await List.findOne({ _id: listId, boardId: req.board.id });
    if (!result || !targetList) return res.status(404).json({ message: 'Card or target list not found on this board' });
    result.card.listId = targetList.id;
    result.card.position = Math.max(0, Number(position) || 0);
    await result.card.save();
    await addActivity(req.board.id, req.user.id, `moved ${result.card.title} to ${targetList.title}`, 'card', result.card.id);
    return res.json({ card: result.card });
  } catch (error) {
    return next(error);
  }
});

router.delete('/boards/:boardId/cards/:cardId', loadBoardAccess, requireBoardOwner, async (req, res, next) => {
  try {
    const result = await findCardInBoard(req.board.id, req.params.cardId);
    if (!result) return res.status(404).json({ message: 'Card not found' });
    await Promise.all([Card.deleteOne({ _id: result.card.id }), Comment.deleteMany({ cardId: result.card.id })]);
    await addActivity(req.board.id, req.user.id, `deleted task ${result.card.title}`, 'card', result.card.id);
    return res.json({ message: 'Card deleted' });
  } catch (error) {
    return next(error);
  }
});

router.get('/boards/:boardId/cards/:cardId/comments', loadBoardAccess, async (req, res, next) => {
  try {
    if (!(await findCardInBoard(req.board.id, req.params.cardId))) return res.status(404).json({ message: 'Card not found' });
    const comments = await Comment.find({ cardId: req.params.cardId }).populate('userId', 'name avatar').sort({ createdAt: 1 });
    return res.json({ comments });
  } catch (error) {
    return next(error);
  }
});

router.post('/boards/:boardId/cards/:cardId/comments', loadBoardAccess, async (req, res, next) => {
  try {
    if (!(await findCardInBoard(req.board.id, req.params.cardId))) return res.status(404).json({ message: 'Card not found' });
    if (!req.body.comment?.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });
    const comment = await Comment.create({ cardId: req.params.cardId, userId: req.user.id, comment: req.body.comment.trim() });
    await addActivity(req.board.id, req.user.id, 'added a comment', 'comment', comment.id);
    return res.status(201).json({ comment: await comment.populate('userId', 'name avatar') });
  } catch (error) {
    return next(error);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q?.trim();
    if (!query) return res.json({ cards: [] });
    const boardFilter = req.user.role === 'admin' ? {} : { $or: [{ owner: req.user.id }, { 'members.user': req.user.id }] };
    const boards = await Board.find(boardFilter).select('_id');
    const lists = await List.find({ boardId: { $in: boards.map((board) => board.id) } }).select('_id');
    const cards = await Card.find({ listId: { $in: lists.map((list) => list.id) }, $text: { $search: query } })
      .populate('assignedMembers', 'name avatar').limit(25);
    return res.json({ cards });
  } catch (error) {
    return next(error);
  }
});

router.get('/notifications', async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
    return res.json({ notifications });
  } catch (error) {
    return next(error);
  }
});

router.patch('/notifications/:notificationId/read', async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.notificationId, userId: req.user.id },
      { $set: { readAt: new Date() } },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    return res.json({ notification });
  } catch (error) {
    return next(error);
  }
});

router.patch('/notifications/read-all', async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { userId: req.user.id, readAt: null },
      { $set: { readAt: new Date() } }
    );
    return res.json({ updated: result.modifiedCount });
  } catch (error) {
    return next(error);
  }
});

export default router;
