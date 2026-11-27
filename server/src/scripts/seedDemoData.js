import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Activity, Board, Card, Comment, List, Notification, User, Workspace } from '../models/index.js';
import { assertSafeDemoDatabase, demoSeedKey } from './demoSeedSafety.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date();
const passwordByUser = new Map();
const userByKey = new Map();
const boardByKey = new Map();
const listByBoardAndStatus = new Map();
const cardRecords = [];

const users = [
  { key: 'karan-kumar', name: 'Karan Kumar', email: 'karan.kumar.demo@example.com', role: 'admin' },
  { key: 'rahul-sharma', name: 'Rahul Sharma', email: 'rahul.sharma.demo@example.com', role: 'owner' },
  { key: 'priya-verma', name: 'Priya Verma', email: 'priya.verma.demo@example.com', role: 'owner' },
  { key: 'ananya-singh', name: 'Ananya Singh', email: 'ananya.singh.demo@example.com', role: 'member' },
  { key: 'arjun-mehta', name: 'Arjun Mehta', email: 'arjun.mehta.demo@example.com', role: 'member' },
  { key: 'riya-kapoor', name: 'Riya Kapoor', email: 'riya.kapoor.demo@example.com', role: 'member' },
  { key: 'aman-gupta', name: 'Aman Gupta', email: 'aman.gupta.demo@example.com', role: 'member' },
  { key: 'neha-sharma', name: 'Neha Sharma', email: 'neha.sharma.demo@example.com', role: 'member' }
];

const task = (title, status, priority, assignee, label = 'feature') => ({ title, status, priority, assignee, label });
const boards = [
  {
    key: 'website-development',
    title: 'Website Development',
    description: 'Plan and deliver the public website experience, responsive layouts, and release quality.',
    owner: 'karan-kumar',
    members: ['karan-kumar', 'rahul-sharma', 'priya-verma', 'neha-sharma'],
    tasks: [
      task('Design Homepage', 'inProgress', 'high', 'priya-verma', 'design'),
      task('Create Responsive Navbar', 'completed', 'high', 'karan-kumar', 'design'),
      task('Build Landing Page Sections', 'inProgress', 'medium', 'rahul-sharma'),
      task('Implement Login Interface', 'pending', 'high', 'neha-sharma'),
      task('Optimize Hero Image Loading', 'pending', 'low', 'priya-verma', 'performance'),
      task('Connect Contact Form API', 'overdue', 'urgent', 'rahul-sharma'),
      task('Add SEO Metadata', 'completed', 'medium', 'neha-sharma'),
      task('Validate Cross-Browser Behavior', 'inProgress', 'medium', 'karan-kumar', 'qa')
    ]
  },
  {
    key: 'mobile-app-development',
    title: 'Mobile App Development',
    description: 'Build the mobile experience with reliable authentication, navigation, and offline-friendly states.',
    owner: 'rahul-sharma',
    members: ['rahul-sharma', 'ananya-singh', 'arjun-mehta', 'aman-gupta'],
    tasks: [
      task('Create Login Interface', 'completed', 'high', 'ananya-singh', 'design'),
      task('Build Dashboard Screen', 'inProgress', 'high', 'rahul-sharma'),
      task('Implement Notification Preferences', 'pending', 'medium', 'aman-gupta'),
      task('Connect Authentication API', 'inProgress', 'urgent', 'arjun-mehta'),
      task('Fix Android Navigation Bug', 'overdue', 'high', 'rahul-sharma', 'bug'),
      task('Add Offline State Handling', 'pending', 'low', 'ananya-singh'),
      task('Test Mobile Responsiveness', 'completed', 'medium', 'aman-gupta', 'qa'),
      task('Prepare Store Listing Assets', 'inProgress', 'low', 'arjun-mehta', 'design')
    ]
  },
  {
    key: 'ecommerce-platform',
    title: 'E-Commerce Platform',
    description: 'Deliver the product catalogue, checkout journey, order history, and reliable commerce APIs.',
    owner: 'priya-verma',
    members: ['priya-verma', 'riya-kapoor', 'aman-gupta', 'karan-kumar'],
    tasks: [
      task('Create Product Catalog API', 'inProgress', 'high', 'karan-kumar'),
      task('Implement Shopping Cart', 'inProgress', 'urgent', 'riya-kapoor'),
      task('Add Checkout Flow', 'inProgress', 'high', 'priya-verma'),
      task('Integrate Payment Gateway', 'pending', 'medium', 'aman-gupta'),
      task('Build Order History', 'completed', 'medium', 'riya-kapoor'),
      task('Configure MongoDB Indexes', 'pending', 'low', 'karan-kumar', 'performance'),
      task('Add Inventory Validation', 'completed', 'high', 'aman-gupta'),
      task('Perform API Testing', 'overdue', 'high', 'priya-verma', 'qa')
    ]
  },
  {
    key: 'marketing-campaign',
    title: 'Marketing Campaign',
    description: 'Coordinate campaign content, audience segments, measurement, and launch readiness.',
    owner: 'ananya-singh',
    members: ['ananya-singh', 'neha-sharma', 'rahul-sharma', 'riya-kapoor'],
    tasks: [
      task('Draft Campaign Landing Copy', 'inProgress', 'medium', 'ananya-singh', 'content'),
      task('Create Email Campaign Templates', 'pending', 'medium', 'neha-sharma', 'content'),
      task('Configure Analytics Events', 'inProgress', 'high', 'rahul-sharma'),
      task('Review Ad Creative', 'completed', 'high', 'riya-kapoor', 'design'),
      task('Launch Tracking Dashboard', 'pending', 'low', 'ananya-singh'),
      task('Plan Content Calendar', 'completed', 'medium', 'neha-sharma', 'content'),
      task('Segment Audience Lists', 'overdue', 'high', 'riya-kapoor'),
      task('Review Campaign Metrics', 'inProgress', 'medium', 'rahul-sharma', 'qa')
    ]
  },
  {
    key: 'ui-ux-redesign',
    title: 'UI/UX Redesign',
    description: 'Refresh core workflows through research, accessible design patterns, and validated prototypes.',
    owner: 'arjun-mehta',
    members: ['arjun-mehta', 'priya-verma', 'neha-sharma', 'aman-gupta'],
    tasks: [
      task('Map Primary User Journey', 'completed', 'high', 'priya-verma', 'design'),
      task('Design Dashboard Wireframes', 'inProgress', 'high', 'arjun-mehta', 'design'),
      task('Create Component Library', 'pending', 'medium', 'neha-sharma', 'design'),
      task('Audit Accessibility Contrast', 'inProgress', 'medium', 'aman-gupta', 'qa'),
      task('Prototype Board Interactions', 'completed', 'high', 'arjun-mehta', 'design'),
      task('Validate Mobile Layout', 'overdue', 'high', 'priya-verma', 'qa'),
      task('Prepare Design Handoff', 'pending', 'low', 'neha-sharma', 'design'),
      task('Review User Feedback', 'inProgress', 'medium', 'aman-gupta')
    ]
  },
  {
    key: 'customer-management-system',
    title: 'Customer Management System',
    description: 'Develop customer profiles, search, activity history, access rules, and team-facing notifications.',
    owner: 'riya-kapoor',
    members: ['riya-kapoor', 'karan-kumar', 'arjun-mehta', 'ananya-singh'],
    tasks: [
      task('Model Customer Profiles', 'inProgress', 'high', 'riya-kapoor'),
      task('Develop Authentication API', 'pending', 'high', 'karan-kumar'),
      task('Build Customer Search', 'completed', 'medium', 'arjun-mehta'),
      task('Implement Activity Timeline', 'inProgress', 'medium', 'ananya-singh'),
      task('Add Role Permissions Checks', 'inProgress', 'urgent', 'karan-kumar', 'security'),
      task('Create User Profile View', 'inProgress', 'medium', 'riya-kapoor', 'design'),
      task('Implement Notifications', 'pending', 'low', 'ananya-singh'),
      task('Prepare Project Documentation', 'completed', 'low', 'arjun-mehta', 'docs')
    ]
  }
];

const commentTexts = [
  'Homepage design looks great. The hierarchy is much clearer now.',
  'API integration is almost complete; I am checking the error responses next.',
  'Please review the updated dashboard before we move this card to Done.',
  'I have fixed the responsive layout and checked the smaller breakpoint.',
  'Testing is completed successfully on the current staging build.',
  'The acceptance criteria are clear. I have added the remaining edge cases.',
  'This is ready for a quick design review from the product team.',
  'I found one validation gap and added it to the task checklist.',
  'The latest changes are in place; could someone verify the empty state?',
  'I will share the API contract after the response shape is finalized.',
  'The mobile view is much easier to scan after the spacing update.',
  'We should keep the existing permission checks when merging this work.',
  'The query is returning the expected results for the current sample set.',
  'I have documented the setup steps so the rest of the team can follow them.',
  'The revised copy is ready for a final pass.',
  'Performance looks good locally; please confirm it on a production-sized dataset.',
  'I have added a follow-up item for the cases that are outside this release.',
  'Looks good to me. The implementation matches the agreed scope.'
];

const dateOffset = (days) => new Date(now.getTime() + days * DAY_MS);

async function upsertSeeded(Model, key, values, createdAt, updatedAt = createdAt) {
  return Model.findOneAndUpdate(
    { demoSeedKey: key },
    {
      $set: { ...values, updatedAt },
      $setOnInsert: { demoSeedKey: key, createdAt }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true, timestamps: false }
  );
}

async function assertDemoEmailsAvailable() {
  for (const user of users) {
    const existing = await User.findOne({ email: user.email }).select('+demoSeedKey');
    const expectedKey = demoSeedKey('user', user.key);
    if (existing && existing.demoSeedKey !== expectedKey) {
      throw new Error(`Refusing to overwrite an existing account at ${user.email}; choose a different demo database or email set`);
    }
  }
}

async function seedUsers() {
  for (const userData of users) {
    const key = demoSeedKey('user', userData.key);
    const password = `Sf-${randomBytes(24).toString('base64url')}`;
    passwordByUser.set(userData.key, password);
    const createdAt = dateOffset(-90);
    const values = {
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar: '',
      emailVerifiedAt: createdAt,
      password: await bcrypt.hash(password, 12),
      refreshTokenHash: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      verificationTokenHash: null
    };
    const seededUser = await upsertSeeded(
      User,
      key,
      values,
      createdAt,
      now
    );
    userByKey.set(userData.key, seededUser);
  }
}

async function seedWorkspace() {
  const owner = userByKey.get('karan-kumar');
  const existingDemoWorkspace = await Workspace.findOne({ demoSeedKey: demoSeedKey('workspace', 'capstone') });
  const isDefault = existingDemoWorkspace
    ? existingDemoWorkspace.isDefault
    : !(await Workspace.exists({ owner: owner.id, isDefault: true }));
  const createdAt = dateOffset(-90);
  const members = users.map((user) => ({
    user: userByKey.get(user.key).id,
    role: user.key === 'karan-kumar' ? 'owner' : user.key === 'rahul-sharma' ? 'admin' : 'member',
    joinedAt: dateOffset(-65 + users.indexOf(user))
  }));
  return upsertSeeded(
    Workspace,
    demoSeedKey('workspace', 'capstone'),
    {
      name: 'SprintFlow Capstone Demo',
      description: 'A dedicated fictional team workspace for the SprintFlow university capstone presentation.',
      owner: owner.id,
      isDefault,
      members
    },
    createdAt,
    now
  );
}

async function seedBoardsAndTasks(workspace) {
  for (let boardIndex = 0; boardIndex < boards.length; boardIndex += 1) {
    const boardPlan = boards[boardIndex];
    const owner = userByKey.get(boardPlan.owner);
    const boardCreatedAt = dateOffset(-(90 - boardIndex * 8));
    const boardMembers = boardPlan.members.map((key) => ({
      user: userByKey.get(key).id,
      role: key === boardPlan.owner ? 'owner' : 'member',
      joinedAt: dateOffset(-(70 - boardIndex * 4))
    }));
    const board = await upsertSeeded(
      Board,
      demoSeedKey('board', boardPlan.key),
      {
        title: boardPlan.title,
        description: boardPlan.description,
        owner: owner.id,
        workspaceId: workspace.id,
        members: boardMembers,
        background: ['blue', 'violet', 'emerald', 'orange', 'indigo', 'rose'][boardIndex],
        visibility: 'workspace',
        archivedAt: null
      },
      boardCreatedAt,
      dateOffset(-1 - boardIndex)
    );
    boardByKey.set(boardPlan.key, board);

    const statusLists = [
      ['pending', 'To do'],
      ['inProgress', 'In progress'],
      ['overdue', 'Overdue'],
      ['completed', 'Done']
    ];
    for (let position = 0; position < statusLists.length; position += 1) {
      const [status, title] = statusLists[position];
      const list = await upsertSeeded(
        List,
        demoSeedKey('list', `${boardPlan.key}:${status}`),
        { title, boardId: board.id, position },
        boardCreatedAt,
        dateOffset(-1 - boardIndex)
      );
      listByBoardAndStatus.set(`${boardPlan.key}:${status}`, list);
    }

    const positionByStatus = new Map(statusLists.map(([status]) => [status, 0]));
    for (let taskIndex = 0; taskIndex < boardPlan.tasks.length; taskIndex += 1) {
      const taskPlan = boardPlan.tasks[taskIndex];
      const list = listByBoardAndStatus.get(`${boardPlan.key}:${taskPlan.status}`);
      const assignedUser = userByKey.get(taskPlan.assignee);
      const boardAge = 90 - boardIndex * 8;
      const createdAt = dateOffset(-Math.max(12, boardAge - 12 - (taskIndex % 18)));
      let dueDate;
      let completedAt = null;
      if (taskPlan.status === 'overdue') {
        dueDate = dateOffset(-(1 + taskIndex % 8));
      } else if (taskPlan.status === 'completed') {
        dueDate = dateOffset(-(8 + taskIndex % 16));
        completedAt = dateOffset(-(taskIndex % 7));
      } else if (taskPlan.status === 'pending') {
        dueDate = dateOffset(9 + (taskIndex % 28));
      } else {
        dueDate = dateOffset(3 + (taskIndex % 20));
      }
      const position = positionByStatus.get(taskPlan.status);
      positionByStatus.set(taskPlan.status, position + 1);
      const seededCard = await upsertSeeded(
        Card,
        demoSeedKey('card', `${boardPlan.key}:${taskIndex + 1}`),
        {
          title: taskPlan.title,
          description: `Deliver ${taskPlan.title.toLowerCase()} for the ${boardPlan.title} workstream and confirm the acceptance criteria with the assigned teammate.`,
          listId: list.id,
          assignedMembers: [assignedUser.id],
          labels: [taskPlan.label],
          dueDate,
          priority: taskPlan.priority,
          attachments: [],
          createdBy: owner.id,
          completedAt,
          position
        },
        createdAt,
        completedAt || dateOffset(-((taskIndex % 3) + 1))
      );
      cardRecords.push({
        card: seededCard,
        board: boardPlan,
        task: taskPlan,
        boardId: board.id,
        ownerId: owner.id
      });
    }
  }
}

async function seedComments() {
  const comments = [];
  for (let index = 0; index < commentTexts.length; index += 1) {
    const record = cardRecords[(index * 5 + 2) % cardRecords.length];
    const authorKey = record.board.members[(index + 1) % record.board.members.length];
    const taskAgeDays = Math.floor((now.getTime() - record.card.createdAt.getTime()) / DAY_MS);
    const createdAt = dateOffset(-Math.min(taskAgeDays, index % 20));
    const comment = await upsertSeeded(
      Comment,
      demoSeedKey('comment', `comment-${index + 1}`),
      {
        cardId: record.card.id,
        userId: userByKey.get(authorKey).id,
        comment: commentTexts[index]
      },
      createdAt,
      createdAt
    );
    comments.push({ comment, record, authorId: userByKey.get(authorKey).id });
  }
  return comments;
}

async function seedNotifications() {
  const notifications = [];
  for (let index = 0; index < 18; index += 1) {
    const record = cardRecords[(index * 7 + 4) % cardRecords.length];
    const recipientKey = record.board.members[(index + 2) % record.board.members.length];
    const recipient = userByKey.get(recipientKey);
    const createdAt = dateOffset(-(index % 24));
    const type = ['assignment', 'reminder', 'invitation', 'system'][index % 4];
    const content = [
      ['A task was assigned to you', `You are assigned to ${record.task.title}.`],
      ['A deadline is approaching', `${record.task.title} is on your project schedule.`],
      ['You were added to a project', `You are part of ${record.board.title}.`],
      ['Project update', `${record.board.title} has recent team activity.`]
    ][index % 4];
    const notification = await upsertSeeded(
      Notification,
      demoSeedKey('notification', `notification-${index + 1}`),
      {
        userId: recipient.id,
        type,
        title: content[0],
        body: content[1],
        link: `/boards/${record.boardId}`,
        readAt: index % 3 === 0 ? null : dateOffset(-(Math.max(0, index % 18)))
      },
      createdAt,
      createdAt
    );
    notifications.push(notification);
  }
  return notifications;
}

async function seedActivity(comments) {
  const entries = [];
  for (let index = 0; index < boards.length; index += 1) {
    const boardPlan = boards[index];
    const board = boardByKey.get(boardPlan.key);
    entries.push({
      key: `board-created-${boardPlan.key}`,
      boardId: board.id,
      userId: userByKey.get(boardPlan.owner).id,
      action: `created the ${boardPlan.title} board`,
      entityType: 'board',
      entityId: board.id
    });
  }
  for (let index = 0; index < 12; index += 1) {
    const record = cardRecords[(index * 3 + 1) % cardRecords.length];
    const actorKey = record.board.members[(index + 2) % record.board.members.length];
    const action = record.task.status === 'completed'
      ? `completed task ${record.task.title}`
      : record.task.status === 'overdue'
        ? `flagged task ${record.task.title} as overdue`
        : `updated task ${record.task.title}`;
    entries.push({
      key: `task-event-${index + 1}`,
      boardId: record.boardId,
      userId: userByKey.get(actorKey).id,
      action,
      entityType: 'card',
      entityId: record.card.id
    });
  }
  for (let index = 0; index < 3; index += 1) {
    const record = cardRecords[(index * 9 + 3) % cardRecords.length];
    const actorKey = record.board.members[(index + 1) % record.board.members.length];
    entries.push({
      key: `member-invited-${index + 1}`,
      boardId: record.boardId,
      userId: userByKey.get(record.board.owner).id,
      action: `invited ${userByKey.get(actorKey).name}`,
      entityType: 'member',
      entityId: userByKey.get(actorKey).id
    });
  }
  for (let index = 0; index < 3; index += 1) {
    const { comment, record, authorId } = comments[index * 4];
    entries.push({
      key: `comment-added-${index + 1}`,
      boardId: record.boardId,
      userId: authorId,
      action: 'added a comment',
      entityType: 'comment',
      entityId: comment.id,
      createdAt: new Date(Math.min(now.getTime(), comment.createdAt.getTime() + DAY_MS))
    });
  }
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    const { key, createdAt: eventDate, ...activityValues } = entry;
    const createdAt = eventDate || dateOffset(-(index % 24));
    await upsertSeeded(
      Activity,
      demoSeedKey('activity', key),
      activityValues,
      createdAt,
      createdAt
    );
  }
}

async function main() {
  const databaseName = assertSafeDemoDatabase('SPRINTFLOW_DEMO_SEED');
  await connectDatabase();
  await Promise.all([User, Workspace, Board, List, Card, Comment, Notification, Activity].map((Model) => Model.init()));
  await assertDemoEmailsAvailable();
  await seedUsers();
  const workspace = await seedWorkspace();
  await seedBoardsAndTasks(workspace);
  const comments = await seedComments();
  await seedNotifications();
  await seedActivity(comments);

  const counts = await Promise.all([
    User.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:user:' } }),
    Workspace.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:workspace:' } }),
    Board.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:board:' } }),
    Card.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:card:' } }),
    Comment.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:comment:' } }),
    Notification.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:notification:' } }),
    Activity.countDocuments({ demoSeedKey: { $regex: '^sprintflow-capstone-demo-v1:activity:' } })
  ]);
  console.log(`Seed complete in the explicitly confirmed development database (${databaseName}).`);
  console.log(`Created or refreshed: ${counts[0]} users, ${counts[1]} workspace, ${counts[2]} boards, ${counts[3]} tasks, ${counts[4]} comments, ${counts[5]} notifications, ${counts[6]} activity records.`);
  console.log('\nDemo login credentials (passwords are generated and only shown after successful seeding):');
  for (const user of users) {
    console.log(`${user.name} | ${user.email} | ${passwordByUser.get(user.key)}`);
  }
}

try {
  await main();
} catch (error) {
  console.error('Demo seed failed:', error.message);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
