// ============================================================
// PIPELINE — exposes intermediate stages for visualization
// Wraps the kernel's parseIntent to surface the IR construction step.
// ============================================================

import { type App, parseIntent as kernelParseIntent } from '@valoric/kernel';

export interface ParsedIntent {
  archetype: string;
  name: string;
  params: Record<string, string>;
  raw: string;
}

/**
 * Parse intent string into structured data (without building the full App).
 * Mirrors the kernel's internal extractIntent for visualization.
 */
export function parseIntent(input: string): ParsedIntent {
  const raw = input.trim();
  const lower = raw.toLowerCase();

  // Detect archetype (mirrors kernel/parser.ts)
  let archetype = 'landing';
  if (/(restaurant|cafe|pizza|burger|food|menu|dining)/.test(lower))
    archetype = 'restaurant';
  else if (
    /(portfolio|artist|designer|photographer|creative|studio)/.test(lower)
  )
    archetype = 'portfolio';
  else if (/(shop|store|sell|product|commerce|buy|cart)/.test(lower))
    archetype = 'shop';
  else if (/(blog|article|write|journal|post|news)/.test(lower))
    archetype = 'blog';
  else if (/(saas|app|software|tool|platform|dashboard)/.test(lower))
    archetype = 'saas';
  else if (/(event|wedding|conference|meetup|festival|party)/.test(lower))
    archetype = 'event';
  else if (/(comic|book|library|read|story)/.test(lower)) archetype = 'comic';
  else if (/(fitness|gym|health|workout|yoga)/.test(lower))
    archetype = 'fitness';

  // Extract name
  let name = 'Untitled';
  const nameMatch = raw.match(
    /(?:called|named|for)\s+["']?([A-Z][A-Za-z0-9' ]{1,40})["']?/,
  );
  if (nameMatch) name = nameMatch[1].trim();
  else {
    const forMatch = raw.match(/^([A-Z][A-Za-z0-9' ]{1,30})\s+(is|has|with|—)/);
    if (forMatch) name = forMatch[1].trim();
  }

  // Extract params
  const params: Record<string, string> = {};
  const itemsMatch = raw.match(
    /(?:with|featuring|including|offering)\s+(.+?)(?:\.|$)/i,
  );
  if (itemsMatch) params.items = itemsMatch[1].trim();
  const taglineMatch = raw.match(
    /(?:tagline|slogan|about|description)[:\s]+["']?(.+?)["']?(?:\.|$)/i,
  );
  if (taglineMatch) params.tagline = taglineMatch[1].trim();
  const emailMatch = raw.match(/([\w.+-]+@[\w-]+\.\w+)/);
  if (emailMatch) params.email = emailMatch[1];
  const phoneMatch = raw.match(/(\+?\d[\d\s-]{7,15}\d)/);
  if (phoneMatch) params.phone = phoneMatch[1].trim();

  return { archetype, name, params, raw };
}

/**
 * Build IR from intent string — delegates to the kernel.
 */
export function buildIR(intent: ParsedIntent): App {
  // Reconstruct an intent-like string for the kernel parser
  // The kernel's parseIntent handles the full pipeline
  return kernelParseIntent(intent.raw);
}
