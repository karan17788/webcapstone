import jwt from 'jsonwebtoken';
import { Board } from '../models/index.js';

export function requireAuth(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired access token' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    }
    return next();
  };
}

export async function loadBoardAccess(req, res, next) {
  try {
    const board = await Board.findById(req.params.boardId);
    if (!board) return res.status(404).json({ message: 'Board not found' });
    const isAdmin = req.user.role === 'admin';
    const isOwner = board.owner.equals(req.user.id);
    const membership = board.members.find((member) => member.user.equals(req.user.id));
    if (!isAdmin && !isOwner && !membership) {
      return res.status(403).json({ message: 'You do not have access to this board' });
    }
    req.board = board;
    req.boardRole = isAdmin || isOwner ? 'owner' : membership.role;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireBoardOwner(req, res, next) {
  if (req.user.role !== 'admin' && req.boardRole !== 'owner') {
    return res.status(403).json({ message: 'Board owner permissions required' });
  }
  return next();
}
