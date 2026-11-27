import { Board, User, Workspace } from '../models/index.js';

export async function ensureDefaultWorkspace(userId) {
  let workspace = await Workspace.findOne({ owner: userId, isDefault: true });
  if (!workspace) {
    const user = await User.findById(userId).select('name');
    if (!user) {
      const error = new Error('User account no longer exists');
      error.status = 404;
      throw error;
    }
    try {
      workspace = await Workspace.create({
        name: `${user.name}'s Workspace`,
        owner: userId,
        isDefault: true,
        members: [{ user: userId, role: 'owner' }]
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      workspace = await Workspace.findOne({ owner: userId, isDefault: true });
      if (!workspace) throw error;
    }
  }
  await Board.updateMany({ owner: userId, workspaceId: null }, { $set: { workspaceId: workspace.id } });
  return workspace;
}
