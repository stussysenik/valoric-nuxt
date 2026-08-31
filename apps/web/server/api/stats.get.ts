// Get generation statistics
import { getStorage } from '@valoric/storage';

export default defineEventHandler(() => {
  const storage = getStorage();
  return storage.getStats();
});
