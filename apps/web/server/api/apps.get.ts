// List all stored apps
import { getStorage } from '@valoric/storage';

export default defineEventHandler((event) => {
  const query = getQuery(event);
  const limit = Math.min(Number(query.limit) || 50, 100);
  const offset = Number(query.offset) || 0;
  const archetype = query.archetype as string | undefined;

  const storage = getStorage();

  if (archetype) {
    return storage.listByArchetype(archetype, limit);
  }

  return storage.listApps(limit, offset);
});
