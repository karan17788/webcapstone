import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Activity, Board, Card, Comment, Goal, List, Notification, User, Workspace } from '../models/index.js';
import { assertSafeDemoDatabase, demoSeedPattern } from './demoSeedSafety.js';

const seedPattern = demoSeedPattern();
const seededFilter = { demoSeedKey: { $regex: seedPattern } };
const notThisSeed = { demoSeedKey: { $not: seedPattern } };

async function assertNoExternalReferences() {
  const [users, workspaces, boards, lists, cards] = await Promise.all([
    User.find(seededFilter).select('_id'),
    Workspace.find(seededFilter).select('_id owner members.user'),
    Board.find(seededFilter).select('_id owner members.user'),
    List.find(seededFilter).select('_id'),
    Card.find(seededFilter).select('_id assignedMembers createdBy')
  ]);
  const userIds = users.map((item) => item.id);
  const workspaceIds = workspaces.map((item) => item.id);
  const boardIds = boards.map((item) => item.id);
  const listIds = lists.map((item) => item.id);
  const cardIds = cards.map((item) => item.id);
  const linkedUserIds = new Set([
    ...workspaces.flatMap((item) => [item.owner, ...(item.members || []).map((member) => member.user)]),
    ...boards.flatMap((item) => [item.owner, ...(item.members || []).map((member) => member.user)]),
    ...cards.flatMap((item) => [item.createdBy, ...(item.assignedMembers || [])])
  ].filter(Boolean).map(String));

  const externalReferences = await Promise.all([
    User.exists({ ...notThisSeed, _id: { $in: [...linkedUserIds] } }),
    Workspace.exists({ ...notThisSeed, $or: [{ owner: { $in: userIds } }, { 'members.user': { $in: userIds } }] }),
    Board.exists({
      ...notThisSeed,
      $or: [{ owner: { $in: userIds } }, { 'members.user': { $in: userIds } }, { workspaceId: { $in: workspaceIds } }]
    }),
    List.exists({ ...notThisSeed, boardId: { $in: boardIds } }),
    Card.exists({
      ...notThisSeed,
      $or: [{ listId: { $in: listIds } }, { assignedMembers: { $in: userIds } }, { createdBy: { $in: userIds } }]
    }),
    Comment.exists({ ...notThisSeed, $or: [{ cardId: { $in: cardIds } }, { userId: { $in: userIds } }] }),
    Activity.exists({
      ...notThisSeed,
      $or: [{ boardId: { $in: boardIds } }, { userId: { $in: userIds } }, { entityId: { $in: cardIds } }]
    }),
    Notification.exists({
      ...notThisSeed,
      $or: [{ userId: { $in: userIds } }, { link: { $in: boardIds.map((id) => `/boards/${id}`) } }]
    }),
    Goal.exists({ ...notThisSeed, userId: { $in: userIds } })
  ]);

  if (externalReferences.some(Boolean)) {
    throw new Error('Cleanup stopped: records created after seeding reference demo accounts or projects. Remove those references first; no records were deleted.');
  }
}

async function main() {
  const databaseName = assertSafeDemoDatabase('SPRINTFLOW_DEMO_CLEANUP');
  await connectDatabase();
  await assertNoExternalReferences();

  const results = {};
  for (const [name, Model] of [
    ['comments', Comment],
    ['notifications', Notification],
    ['activity', Activity],
    ['goals', Goal],
    ['tasks', Card],
    ['lists', List],
    ['boards', Board],
    ['workspaces', Workspace],
    ['users', User]
  ]) {
    const result = await Model.deleteMany(seededFilter);
    results[name] = result.deletedCount;
  }

  console.log(`Removed only records tagged by the SprintFlow capstone seed from the confirmed development database (${databaseName}).`);
  console.log(results);
}

try {
  await main();
} catch (error) {
  console.error('Demo cleanup failed:', error.message);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
