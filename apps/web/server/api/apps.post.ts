// Save a generated app to storage

import { fold } from '@valoric/kernel/runtime';
import { compile as compileSSG } from '@valoric/ssg';
import { getStorage } from '@valoric/storage';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { id, name, archetype, intent, ir } = body;

  if (!id || !name || !intent || !ir) {
    return { error: 'Missing required fields: id, name, intent, ir' };
  }

  // Generate SSG output for caching
  const rt = fold(ir);
  const ssgResult = compileSSG(ir, rt, { title: name, inlineCss: true });

  const storage = getStorage();
  const appId = storage.saveApp({
    id,
    name,
    archetype: archetype || 'generated',
    intent,
    ir,
    ssgHtml: ssgResult.html,
    generatedMs: body.generatedMs,
    tags: body.tags,
  });

  return { id: appId, saved: true, bytes: ssgResult.stats.bytes };
});
