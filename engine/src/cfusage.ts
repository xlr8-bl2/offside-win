/**
 * `cf:usage`: what the site uses on Cloudflare, day by day, against the free
 * plan's limits (owner, 30 October: the Workers Paid plan lapsed).
 *
 * Reads the account's analytics (GraphQL) for the last seven days: Worker
 * requests and CPU time per request, and D1 rows read and written. Then the
 * database's size. Prints numbers only; nothing here is secret.
 */

import { config } from './config.ts';
import { d1Create } from './d1setup.ts';
import { select } from './store.d1.ts';

const API = 'https://api.cloudflare.com/client/v4';

const FREE = { requests: 100_000, cpuMs: 10, rowsRead: 5_000_000, rowsWritten: 100_000, dbBytes: 500 * 1024 * 1024 };

async function gql(token: string, query: string, variables: Record<string, unknown>): Promise<any> {
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json().catch(() => null) as any;
  if (!res.ok || body?.errors?.length) throw new Error(`analytics: ${res.status} ${JSON.stringify(body?.errors ?? []).slice(0, 300)}`);
  return body.data;
}

const pct = (v: number, lim: number) => `${Math.round((v / lim) * 100)}%`;

export async function cfUsage(): Promise<void> {
  const { accountId, token } = config.d1;
  if (!accountId || !token) throw new Error('CF_ACCOUNT_ID and CF_API_TOKEN must be set');
  const until = new Date();
  const since = new Date(until.getTime() - 7 * 86400_000);
  const day = (d: Date) => d.toISOString().slice(0, 10);

  const plan = await fetch(`${API}/accounts/${accountId}/workers/account-settings`, { headers: { authorization: `Bearer ${token}` } })
    .then((r) => r.json()).catch(() => null) as any;
  console.log(`workers account settings: ${JSON.stringify(plan?.result ?? plan?.errors ?? null).slice(0, 200)}`);

  const w = await gql(token, `query($a: String!, $s: Date!, $u: Date!) { viewer { accounts(filter: {accountTag: $a}) {
    workersInvocationsAdaptive(limit: 1000, filter: {date_geq: $s, date_leq: $u}) {
      sum { requests errors subrequests } quantiles { cpuTimeP50 cpuTimeP99 } dimensions { date scriptName status } } } } }`,
    { a: accountId, s: day(since), u: day(until) });
  const rows = (w?.viewer?.accounts?.[0]?.workersInvocationsAdaptive ?? []) as any[];
  const byDay = new Map<string, { req: number; err: number; p50: number[]; p99: number[]; status: Record<string, number> }>();
  for (const r of rows) {
    const d = byDay.get(r.dimensions.date) ?? { req: 0, err: 0, p50: [], p99: [], status: {} };
    d.req += r.sum.requests; d.err += r.sum.errors;
    d.p50.push(r.quantiles.cpuTimeP50); d.p99.push(r.quantiles.cpuTimeP99);
    d.status[r.dimensions.status] = (d.status[r.dimensions.status] ?? 0) + r.sum.requests;
    byDay.set(r.dimensions.date, d);
  }
  console.log('\nWorker, per day (free plan: 100,000 requests, 10 ms CPU each):');
  for (const [d, v] of [...byDay].sort()) {
    const p50 = Math.max(...v.p50) / 1000, p99 = Math.max(...v.p99) / 1000;
    console.log(`  ${d}  requests ${v.req} (${pct(v.req, FREE.requests)})  errors ${v.err}  CPU p50 ${p50.toFixed(1)} ms  p99 ${p99.toFixed(1)} ms  ${JSON.stringify(v.status)}`);
  }

  const dbId = await d1Create();
  const d = await gql(token, `query($a: String!, $s: Date!, $u: Date!, $db: String!) { viewer { accounts(filter: {accountTag: $a}) {
    d1AnalyticsAdaptiveGroups(limit: 100, filter: {date_geq: $s, date_leq: $u, databaseId: $db}) {
      sum { readQueries writeQueries rowsRead rowsWritten } dimensions { date } } } } }`,
    { a: accountId, s: day(since), u: day(until), db: dbId });
  console.log('\nD1, per day (free plan: 5,000,000 rows read, 100,000 rows written):');
  for (const g of ((d?.viewer?.accounts?.[0]?.d1AnalyticsAdaptiveGroups ?? []) as any[]).sort((a, b) => a.dimensions.date.localeCompare(b.dimensions.date))) {
    const s = g.sum;
    console.log(`  ${g.dimensions.date}  queries ${s.readQueries + s.writeQueries}  rows read ${s.rowsRead} (${pct(s.rowsRead, FREE.rowsRead)})  rows written ${s.rowsWritten} (${pct(s.rowsWritten, FREE.rowsWritten)})`);
  }

  // Which statements read and write the rows: the top 25 of the last two days.
  // SQL text only (bound values are not in it), so nothing here is secret.
  try {
    const twoDays = new Date(until.getTime() - 2 * 86400_000).toISOString();
    const q = await gql(token, `query($a: String!, $s: Time!, $u: Time!, $db: String!) { viewer { accounts(filter: {accountTag: $a}) {
      d1QueriesAdaptiveGroups(limit: 1000, filter: {datetime_geq: $s, datetime_leq: $u, databaseId: $db}) {
        count sum { rowsRead rowsWritten queryDurationMs } dimensions { query } } } } }`,
      { a: accountId, s: twoDays, u: until.toISOString(), db: dbId });
    const groups = ((q?.viewer?.accounts?.[0]?.d1QueriesAdaptiveGroups ?? []) as any[]);
    const show = (key: 'rowsRead' | 'rowsWritten') => {
      const top = [...groups].sort((a, b) => b.sum[key] - a.sum[key]).slice(0, 25);
      console.log(`\nD1, top statements by ${key} over the last 48 h (calls, rows read, rows written, ms):`);
      for (const g of top) {
        if (!g.sum[key]) continue;
        const sql = String(g.dimensions.query ?? '').replace(/\s+/g, ' ').slice(0, 220);
        console.log(`  ${g.count}  r ${g.sum.rowsRead}  w ${g.sum.rowsWritten}  ${Math.round(g.sum.queryDurationMs)}ms  ${sql}`);
      }
    };
    show('rowsRead');
    show('rowsWritten');
  } catch (err) {
    console.log(`\nD1 per-statement analytics unavailable: ${err instanceof Error ? err.message.slice(0, 300) : String(err)}`);
  }

  const info = await fetch(`${API}/accounts/${accountId}/d1/database/${dbId}`, { headers: { authorization: `Bearer ${token}` } })
    .then((r) => r.json()).catch(() => null) as any;
  const bytes = Number(info?.result?.file_size ?? 0);
  console.log(`\nD1 size: ${(bytes / 1e6).toFixed(0)} MB (free plan: 500 MB a database, ${pct(bytes, FREE.dbBytes)})`);

  await tableSizes();
}

/**
 * What each table holds: rows, and the bytes of its values (the sum of
 * length() over every column, so indexes and page overhead come on top).
 * Reads every row of every table once. Numbers only.
 */
async function tableSizes(): Promise<void> {
  const tables = await select<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name`);
  const out: Array<{ name: string; rows: number; bytes: number }> = [];
  for (const { name } of tables) {
    try {
      const cols = await select<{ name: string }>(`SELECT name FROM pragma_table_info(?)`, [name]);
      const sum = cols.map((c) => `COALESCE(length("${c.name.replace(/"/g, '""')}"), 0)`).join(' + ') || '0';
      const [r] = await select<{ n: number; b: number }>(`SELECT COUNT(*) AS n, COALESCE(SUM(${sum}), 0) AS b FROM "${name.replace(/"/g, '""')}"`);
      out.push({ name, rows: Number(r?.n ?? 0), bytes: Number(r?.b ?? 0) });
    } catch (err) {
      console.log(`  ${name}: could not size (${err instanceof Error ? err.message.slice(0, 120) : String(err)})`);
    }
  }
  out.sort((a, b) => b.bytes - a.bytes);
  const total = out.reduce((t, x) => t + x.bytes, 0);
  console.log(`\nD1 tables by the size of their values (${(total / 1e6).toFixed(0)} MB in all, before indexes):`);
  for (const t of out) console.log(`  ${t.name.padEnd(24)} ${String(t.rows).padStart(9)} rows  ${(t.bytes / 1e6).toFixed(1).padStart(7)} MB`);
}
