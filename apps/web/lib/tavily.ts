// Tavily search enrichment for NLP-generated content
// When a user describes a page (e.g. "a restaurant called Marios"),
// we use Tavily to fetch real-world data to populate the IR with
// richer, more realistic content.

const TAVILY_BASE = 'https://api.tavily.com';

export interface TavilyResult {
  title: string;
  url: string;
  content: string;
}

export interface TavilyResponse {
  answer: string;
  results: TavilyResult[];
}

/**
 * Search Tavily for domain-specific content to enrich generated pages.
 */
export async function enrichWithTavily(
  query: string,
  apiKey: string,
  maxResults = 3,
): Promise<TavilyResponse | null> {
  try {
    const response = await fetch(`${TAVILY_BASE}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: maxResults,
        include_answer: true,
        search_depth: 'basic',
      }),
    });

    if (!response.ok) return null;
    return (await response.json()) as TavilyResponse;
  } catch {
    return null;
  }
}

/**
 * Build a domain-specific enrichment query from parsed intent.
 */
export function buildEnrichmentQuery(
  archetype: string,
  name: string,
  items: string[],
): string {
  const itemStr = items.length > 0 ? items.join(', ') : '';

  switch (archetype) {
    case 'restaurant':
      return `${name} restaurant menu items ${itemStr || 'popular dishes'} descriptions`;
    case 'shop':
      return `${name} online store products ${itemStr || 'merchandise'} descriptions pricing`;
    case 'portfolio':
      return `${name} studio portfolio projects ${itemStr || 'design work'} case studies`;
    case 'saas':
      return `${name} saas product features ${itemStr || 'capabilities'} benefits`;
    case 'event':
      return `${name} conference event schedule speakers ${itemStr || 'talks workshops'}`;
    case 'fitness':
      return `${name} fitness studio classes ${itemStr || 'workout programs'} descriptions`;
    case 'blog':
      return `${name} blog articles topics ${itemStr || 'trending subjects'}`;
    case 'comic':
      return `${name} comic book series volumes ${itemStr || 'story arcs'} descriptions`;
    default:
      return `${name} landing page ${itemStr || 'features'}`;
  }
}

/**
 * Extract structured items from Tavily answer text.
 * Parses numbered lists, comma-separated items, etc.
 */
export function extractItemsFromAnswer(
  answer: string,
  maxItems = 8,
): string[] {
  if (!answer) return [];

  // Try numbered list: "1. Item" or "1) Item"
  const numbered = answer.match(/(?:^|\n)\s*\d+[.)]\s*(.+)/g);
  if (numbered && numbered.length >= 2) {
    return numbered
      .map((l) => l.replace(/^\s*\d+[.)]\s*/, '').trim())
      .filter((l) => l.length > 2 && l.length < 80)
      .slice(0, maxItems);
  }

  // Try comma-separated
  const parts = answer.split(/[,;]/).map((s) => s.trim());
  if (parts.length >= 3) {
    return parts
      .filter((p) => p.length > 2 && p.length < 80)
      .slice(0, maxItems);
  }

  // Try sentence extraction
  const sentences = answer.split(/[.!?]+/).map((s) => s.trim());
  return sentences
    .filter((s) => s.length > 10 && s.length < 80)
    .slice(0, maxItems);
}
