// LLM-enhanced intent parsing with Tavily content enrichment
// Uses the LLM to extract structured intent from natural language,
// then enriches with real-world data from Tavily search.

import {
  type App,
  button,
  type Cell,
  type ChildEntry,
  cell,
  child,
  Dir,
  type EdgeData,
  each,
  edge,
  input,
  list,
  Role,
  rec,
  Slot,
  SpaceRank,
  stack,
  str,
  text,
  tyList,
  tyRec,
  tyStr,
} from '@valoric/kernel/ir';
import { parseIntent } from '@valoric/kernel/parser';

const TAVILY_BASE = 'https://api.tavily.com';
const LONGCAT_BASE = 'https://api.longcat.ai/openai/v1';
const LONGCAT_MODEL = 'LongCat-2.0';

/** Request: natural language intent. */
interface GenerateRequest {
  intent: string;
}

/** Response: parsed IR + which engine handled it. */
interface GenerateResponse {
  app: import('@valoric/kernel/ir').App;
  mode: 'llm' | 'rule-based' | 'rule-based-fallback';
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { intent } = body as { intent: string };

  if (!intent || !intent.trim()) {
    return { error: 'Missing required field: intent' };
  }

  const config = useRuntimeConfig();
  const apiKey = config.longcatApiKey || process.env.LONGCAT_API_KEY || '';
  const tavilyKey = process.env.TAVILY_API_KEY || '';

  if (!apiKey) {
    // Fallback to rule-based parser
    const app = parseIntent(intent);
    return { app, mode: 'rule-based' };
  }

  try {
    const enhanced = await enhanceWithLlm(
      intent,
      apiKey,
      tavilyKey || undefined,
    );
    return { app: enhanced, mode: 'llm' };
  } catch {
    const app = parseIntent(intent);
    return { app, mode: 'rule-based-fallback' };
  }
});

async function enhanceWithLlm(
  intent: string,
  apiKey: string,
  tavilyKey: string | undefined,
): Promise<ReturnType<typeof parseIntent>> {
  const systemPrompt = `You are an intent parser for a web page generator. Extract structured data from natural language.

Given a user's description, return JSON with:
- "archetype": one of: landing, restaurant, portfolio, shop, blog, saas, event, comic, fitness
- "name": the entity name (e.g. "Marios", "Studio North")
- "tagline": a short tagline if mentioned
- "items": array of items if mentioned (menu items, products, features, etc.)
- "email": email if found
- "phone": phone if found

Respond with ONLY JSON. No markdown, no explanation.

Example: "a restaurant called Marios with pizza pasta salad and steak"
Returns: {"archetype":"restaurant","name":"Marios","items":["pizza","pasta","salad","steak"]}`;

  const response = await fetch(`${LONGCAT_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: LONGCAT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: intent },
      ],
      max_tokens: 150,
      temperature: 0.2,
    }),
  });

  if (!response.ok) throw new Error(`LLM error: ${response.status}`);

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>;
  };

  const content = data.choices?.[0]?.message?.content || '{}';
  const parsed = JSON.parse(content.match(/\{[\s\S]*\}/)?.[0] || '{}');

  // Reconstruct a structured intent string for the kernel parser
  let structuredIntent = `a ${parsed.archetype || 'landing'} page`;
  if (parsed.name) structuredIntent += ` called ${parsed.name}`;
  if (parsed.tagline) structuredIntent += ` — ${parsed.tagline}`;
  if (parsed.items && Array.isArray(parsed.items) && parsed.items.length > 0) {
    structuredIntent += ` with ${parsed.items.join(' ')}`;
  }
  if (parsed.email) structuredIntent += ` email ${parsed.email}`;

  // Enrich items with Tavily search if we have a key and items to enrich
  if (tavilyKey && parsed.archetype && parsed.name) {
    const enriched = await enrichItemsWithTavily(
      parsed.archetype,
      parsed.name,
      parsed.items || [],
      tavilyKey,
    );
    if (enriched.length > 0) {
      // Re-build intent with enriched items
      structuredIntent = `a ${parsed.archetype} page`;
      if (parsed.name) structuredIntent += ` called ${parsed.name}`;
      if (parsed.tagline) structuredIntent += ` — ${parsed.tagline}`;
      structuredIntent += ` with ${enriched.join(' ')}`;
      if (parsed.email) structuredIntent += ` email ${parsed.email}`;
    }
  }

  return parseIntent(structuredIntent);
}

async function enrichItemsWithTavily(
  archetype: string,
  name: string,
  items: string[],
  apiKey: string,
): Promise<string[]> {
  const query = buildTavilyQuery(archetype, name, items);
  try {
    const res = await fetch(`${TAVILY_BASE}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: 3,
        include_answer: true,
        search_depth: 'basic',
      }),
    });
    if (!res.ok) return items;
    const data = (await res.json()) as {
      answer: string;
      results: Array<{ title: string; content: string }>;
    };
    if (!data.answer) return items;
    // Extract additional real-world items from the answer
    const extracted = extractItemsFromText(data.answer, 6);
    // Merge: keep original items, add extracted ones that aren't duplicates
    const merged = [...items];
    for (const item of extracted) {
      if (
        !merged.some(
          (existing) => existing.toLowerCase() === item.toLowerCase(),
        )
      ) {
        merged.push(item);
      }
    }
    return merged;
  } catch {
    return items;
  }
}

function buildTavilyQuery(
  archetype: string,
  name: string,
  items: string[],
): string {
  const itemStr = items.length > 0 ? items.join(', ') : '';
  switch (archetype) {
    case 'restaurant':
      return `${name} restaurant menu popular dishes ${itemStr}`;
    case 'shop':
      return `${name} store products merchandise ${itemStr}`;
    case 'portfolio':
      return `${name} studio portfolio projects ${itemStr}`;
    case 'saas':
      return `${name} software features capabilities ${itemStr}`;
    case 'event':
      return `${name} conference schedule speakers ${itemStr}`;
    case 'fitness':
      return `${name} fitness classes programs ${itemStr}`;
    default:
      return `${name} ${itemStr || 'landing page features'}`;
  }
}

function extractItemsFromText(text: string, max: number): string[] {
  // Try numbered list
  const numbered = text.match(/(?:^|\n)\s*\d+[.)]\s*(.+)/g);
  if (numbered && numbered.length >= 2) {
    return numbered
      .map((l) => l.replace(/^\s*\d+[.)]\s*/, '').trim())
      .filter((l) => l.length > 2 && l.length < 60)
      .slice(0, max);
  }
  // Try comma-separated
  const parts = text.split(/[,;]/).map((s) => s.trim());
  if (parts.length >= 3) {
    return parts.filter((p) => p.length > 2 && p.length < 60).slice(0, max);
  }
  // Try sentences
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10 && s.length < 60)
    .slice(0, max);
}
