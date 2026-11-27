import mongoose from 'mongoose';

const { Schema, model } = mongoose;

function addDemoSeedKey(schema) {
  schema.add({ demoSeedKey: { type: String, trim: true, select: false } });
  schema.index({ demoSeedKey: 1 }, { unique: true, sparse: true });
}

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'owner', 'member'], default: 'member' },
  avatar: { type: String, default: '' },
  emailVerifiedAt: { type: Date, default: null },
  refreshTokenHash: { type: String, select: false, default: null },
  resetTokenHash: { type: String, select: false, default: null },
  resetTokenExpiresAt: { type: Date, select: false, default: null },
  verificationTokenHash: { type: String, select: false, default: null }
}, { timestamps: true });
addDemoSeedKey(userSchema);

const workspaceSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  isDefault: { type: Boolean, default: false },
  members: [{
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });
addDemoSeedKey(workspaceSchema);
workspaceSchema.index({ 'members.user': 1 });
workspaceSchema.index({ owner: 1, isDefault: 1 }, { unique: true, partialFilterExpression: { isDefault: true } });

const boardSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null, index: true },
  members: [{
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now }
  }],
  background: { type: String, default: 'violet' },
  visibility: { type: String, enum: ['private', 'workspace'], default: 'private' },
  archivedAt: { type: Date, default: null }
}, { timestamps: true });
addDemoSeedKey(boardSchema);

const listSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 80 },
  boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
  position: { type: Number, required: true, default: 0 }
}, { timestamps: true });
addDemoSeedKey(listSchema);
listSchema.index({ boardId: 1, position: 1 });

const cardSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 10000, default: '' },
  listId: { type: Schema.Types.ObjectId, ref: 'List', required: true, index: true },
  assignedMembers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  labels: [{ type: String, trim: true, maxlength: 30 }],
  dueDate: { type: Date, default: null },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  attachments: [{ name: String, url: String, uploadedAt: { type: Date, default: Date.now } }],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  completedAt: { type: Date, default: null },
  position: { type: Number, default: 0 }
}, { timestamps: true });
addDemoSeedKey(cardSchema);
cardSchema.index({ listId: 1, position: 1 });
cardSchema.index({ title: 'text', description: 'text' });

const commentSchema = new Schema({
  cardId: { type: Schema.Types.ObjectId, ref: 'Card', required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  comment: { type: String, required: true, trim: true, maxlength: 3000 }
}, { timestamps: true });
addDemoSeedKey(commentSchema);
commentSchema.index({ cardId: 1, createdAt: 1 });

const goalSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  targetDate: { type: Date, default: null },
  completedAt: { type: Date, default: null }
}, { timestamps: true });
addDemoSeedKey(goalSchema);
goalSchema.index({ userId: 1, completedAt: 1, targetDate: 1 });

const activitySchema = new Schema({
  boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true, maxlength: 300 },
  entityType: { type: String, enum: ['board', 'list', 'card', 'comment', 'member'], default: 'card' },
  entityId: { type: Schema.Types.ObjectId, default: null }
}, { timestamps: true });
addDemoSeedKey(activitySchema);
activitySchema.index({ boardId: 1, createdAt: -1 });

const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['assignment', 'reminder', 'invitation', 'system'], required: true },
  title: { type: String, required: true, maxlength: 160 },
  body: { type: String, default: '', maxlength: 500 },
  link: { type: String, default: '' },
  readAt: { type: Date, default: null }
}, { timestamps: true });
addDemoSeedKey(notificationSchema);
notificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

export const User = model('User', userSchema);
export const Workspace = model('Workspace', workspaceSchema);
export const Board = model('Board', boardSchema);
export const List = model('List', listSchema);
export const Card = model('Card', cardSchema);
export const Comment = model('Comment', commentSchema);
export const Goal = model('Goal', goalSchema);
export const Activity = model('Activity', activitySchema);
export const Notification = model('Notification', notificationSchema);
