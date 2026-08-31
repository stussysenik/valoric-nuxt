// Get a single app by ID
import { getStorage } from '@valoric/storage';

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id');
  if (!id) return { error: 'No id provided' };

  const storage = getStorage();
  const app = storage.getApp(id);
  if (!app) return { error: 'App not found' };

  return app;
});
