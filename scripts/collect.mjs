#!/usr/bin/env node
/**
 * GarbaPark — Gemini data collector
 * ---------------------------------------------------------------
 * Runs inside GitHub Actions (where GEMINI_API_KEY lives) and writes
 * plain JSON into docs/data/. The website then reads those files and
 * NEVER calls Gemini at runtime, so it keeps working if the key is
 * removed, rate-limited or becomes paid.
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/collect.mjs
 *   ONLY=faq,tips FORCE=1 node scripts/collect.mjs
 *
 * Env:
 *   GEMINI_API_KEY  required (Actions secret)
 *   GEMINI_MODEL    optional, default gemini-2.5-flash
 *   ONLY            optional, comma-separated dataset keys
 *   FORCE           optional, "1" to regenerate existing files
 */

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const OUT_DIR = path.resolve('docs/data');
const FORCE = process.env.FORCE === '1';
const ONLY = (process.env.ONLY || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/* ------------------------------------------------------------------ *
 * Shared rules for every prompt.
 * The site must never ship invented venue names, addresses, prices or
 * statistics, so we only generate general guidance copy here.
 * ------------------------------------------------------------------ */
const GUARDRAIL = `
Hard rules:
- Write for people attending Navratri garba nights in Vadodara, Gujarat, India.
- Do NOT invent venue names, addresses, phone numbers, prices, ticket rates, or statistics.
- Do NOT state anything as a verified fact about a real place. General advice only.
- Use simple, warm English. Gujarati and Hindi must be natural, everyday language.
- No emoji. No marketing hype.
`.trim();

const wrap = (itemSchema) => ({
  type: 'OBJECT',
  properties: { items: { type: 'ARRAY', items: itemSchema } },
  required: ['items'],
});

/* ------------------------------------------------------------------ *
 * Datasets
 * ------------------------------------------------------------------ */
const JOBS = [
  {
    key: 'faq',
    title: 'Frequently asked questions',
    prompt: `Write 16 frequently asked questions and answers about parking at Navratri garba venues in Vadodara.
Cover: booking ahead vs paying at the gate, season pass vs daily pass, what happens if the network fails,
refunds for an unused daily pass, what to do if the gate camera does not read the number plate,
two-wheeler vs car parking, safety of helmets and belongings, arriving late, leaving early,
overstaying, and paying by UPI vs cash.
Each answer should be 2-4 sentences and practical.`,
    schema: wrap({
      type: 'OBJECT',
      properties: {
        q: { type: 'STRING' },
        a: { type: 'STRING' },
        tags: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: ['q', 'a', 'tags'],
    }),
  },
  {
    key: 'tips',
    title: 'Rider parking tips',
    prompt: `Write 14 short, practical tips for someone parking a two-wheeler or car at a crowded Navratri garba venue in Vadodara at night.
Cover arriving early, avoiding the 9pm rush, noting your parking row, helmet safety, valuables,
following the attendant, not blocking the exit lane, keeping the pass QR ready, and what to do if you lose your vehicle in the lot.
Each tip: a short title and one or two sentences of body text.`,
    schema: wrap({
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING' },
        body: { type: 'STRING' },
        category: { type: 'STRING' },
      },
      required: ['title', 'body', 'category'],
    }),
  },
  {
    key: 'glossary',
    title: 'Trilingual parking terms',
    prompt: `Create 18 terms a rider or parking attendant would need at a Navratri garba venue in Vadodara.
For each term give the English word, the natural Gujarati equivalent, the natural Hindi equivalent,
and a one-line plain-English meaning. Include terms like parking slot, season pass, daily pass, number plate,
gate, barrier, wallet, refund, overstay, attendant, two-wheeler, car, queue, receipt, booking, entry, exit, helpline.`,
    schema: wrap({
      type: 'OBJECT',
      properties: {
        en: { type: 'STRING' },
        gu: { type: 'STRING' },
        hi: { type: 'STRING' },
        meaning: { type: 'STRING' },
      },
      required: ['en', 'gu', 'hi', 'meaning'],
    }),
  },
  {
    key: 'copy',
    title: 'UI copy in three languages',
    prompt: `Write the interface text for a parking booking app, in English, Gujarati and Hindi.
Provide these keys exactly: app_tagline, book_parking, season_pass, daily_pass, choose_venue, choose_date,
choose_vehicle, add_vehicle, number_plate, pay_now, payment_success, payment_failed, gate_open,
pass_not_found, try_qr_or_cash, wallet_balance, top_up, refund_issued, overstay_charge,
remember_parking_spot, clear_parking_spot, help.
Keep each string short enough for a phone button or label.`,
    schema: wrap({
      type: 'OBJECT',
      properties: {
        key: { type: 'STRING' },
        en: { type: 'STRING' },
        gu: { type: 'STRING' },
        hi: { type: 'STRING' },
      },
      required: ['key', 'en', 'gu', 'hi'],
    }),
  },
  {
    key: 'checklist',
    title: 'Organiser peak-night checklist',
    prompt: `Write a practical operating checklist for a garba venue organiser running digital parking on a peak Navratri night in Vadodara.
Include checks for before the gates open, during the 8pm-11pm rush, and at closing time.
Cover camera and barrier readiness, offline fallback, cash float, attendant briefing, queue management,
handling a dead phone, and end-of-night reconciliation.
Each item: a phase (before, during, or closing), a short action, and one sentence of detail.`,
    schema: wrap({
      type: 'OBJECT',
      properties: {
        phase: { type: 'STRING' },
        action: { type: 'STRING' },
        detail: { type: 'STRING' },
      },
      required: ['phase', 'action', 'detail'],
    }),
  },
  {
    key: 'seo',
    title: 'Page titles and descriptions',
    prompt: `Write SEO titles and meta descriptions for these pages of a Vadodara Navratri parking website:
home, book parking, season pass, daily pass, find my vehicle, help.
For each page give the page key, a title under 60 characters, and a description under 155 characters.
Mention Vadodara and Navratri naturally. No keyword stuffing.`,
    schema: wrap({
      type: 'OBJECT',
      properties: {
        page: { type: 'STRING' },
        title: { type: 'STRING' },
        description: { type: 'STRING' },
      },
      required: ['page', 'title', 'description'],
    }),
  },
];

/* ------------------------------------------------------------------ *
 * Gemini call with retry
 * ------------------------------------------------------------------ */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callGemini(job, attempt = 1) {
  const url = `${API_BASE}/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: `${job.prompt}\n\n${GUARDRAIL}` }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
      responseSchema: job.schema,
    },
  };

  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    if (attempt < 5) {
      await sleep(2000 * attempt);
      return callGemini(job, attempt + 1);
    }
    throw new Error(`network error: ${err.message}`);
  }

  if (res.status === 429 || res.status === 503 || res.status >= 500) {
    if (attempt < 5) {
      const wait = 15000 * attempt;
      console.log(`    ${res.status} — backing off ${wait / 1000}s (attempt ${attempt}/5)`);
      await sleep(wait);
      return callGemini(job, attempt + 1);
    }
    throw new Error(`Gemini returned ${res.status} after 5 attempts`);
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini ${res.status}: ${text.slice(0, 400)}`);
  }

  const data = await res.json();
  const cand = data?.candidates?.[0];
  const text = cand?.content?.parts?.map((p) => p.text || '').join('') || '';

  if (!text.trim()) {
    const reason = cand?.finishReason || 'unknown';
    if (attempt < 3 && reason === 'MAX_TOKENS') {
      console.log(`    truncated (${reason}) — retrying`);
      await sleep(1500);
      return callGemini(job, attempt + 1);
    }
    throw new Error(`empty response (finishReason: ${reason})`);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Last resort: pull the outermost JSON object out of the text.
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('response was not JSON');
    parsed = JSON.parse(text.slice(start, end + 1));
  }

  const items = Array.isArray(parsed) ? parsed : parsed.items;
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('response contained no items');
  }
  return items;
}

/* ------------------------------------------------------------------ *
 * Main
 * ------------------------------------------------------------------ */
async function main() {
  if (!API_KEY) {
    console.error('GEMINI_API_KEY is not set.');
    console.error('Add it in: Settings -> Secrets and variables -> Actions -> New repository secret.');
    process.exit(1);
  }

  await mkdir(OUT_DIR, { recursive: true });

  const targets = ONLY.length ? JOBS.filter((j) => ONLY.includes(j.key)) : JOBS;
  if (!targets.length) {
    console.error(`No matching datasets for ONLY="${ONLY.join(',')}"`);
    process.exit(1);
  }

  console.log(`Model: ${MODEL}`);
  console.log(`Datasets: ${targets.map((t) => t.key).join(', ')}\n`);

  const meta = {
    status: 'collected',
    generated_at: new Date().toISOString(),
    model: MODEL,
    datasets: {},
  };

  // Keep counts for datasets we are not regenerating this run.
  const metaPath = path.join(OUT_DIR, '_meta.json');
  if (existsSync(metaPath)) {
    try {
      const prev = JSON.parse(await readFile(metaPath, 'utf8'));
      if (prev?.datasets) meta.datasets = { ...prev.datasets };
    } catch {
      /* ignore a corrupt meta file */
    }
  }

  let failures = 0;

  for (const job of targets) {
    const file = path.join(OUT_DIR, `${job.key}.json`);

    if (existsSync(file) && !FORCE) {
      console.log(`- ${job.key}: already collected, skipping (set FORCE=1 to regenerate)`);
      continue;
    }

    console.log(`- ${job.key}: ${job.title} ...`);
    try {
      const items = await callGemini(job);
      const payload = {
        dataset: job.key,
        title: job.title,
        model: MODEL,
        generated_at: new Date().toISOString(),
        count: items.length,
        items,
      };
      await writeFile(file, JSON.stringify(payload, null, 2) + '\n', 'utf8');
      meta.datasets[job.key] = { count: items.length, generated_at: payload.generated_at };
      console.log(`    ok — ${items.length} items`);
    } catch (err) {
      failures += 1;
      console.error(`    FAILED — ${err.message}`);
      meta.datasets[job.key] = { count: 0, error: err.message };
    }

    // Be polite to the free tier between calls.
    await sleep(1500);
  }

  meta.total_items = Object.values(meta.datasets).reduce((n, d) => n + (d.count || 0), 0);
  await writeFile(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

  console.log(`\nWrote ${meta.total_items} items to docs/data/`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const rows = Object.entries(meta.datasets)
      .map(([k, v]) => `| ${k} | ${v.count ?? 0} | ${v.error ? 'error' : 'ok'} |`)
      .join('\n');
    const summary = `## Gemini data collection\n\nModel: \`${MODEL}\`\n\n| Dataset | Items | Status |\n|---|---|---|\n${rows}\n\n**Total: ${meta.total_items} items**\n`;
    await writeFile(process.env.GITHUB_STEP_SUMMARY, summary, { flag: 'a' });
  }

  if (failures === targets.length) process.exit(1);
}

main().catch((err) => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
