#!/usr/bin/env node
/**
 * Migration runner — applies pending SQL files from supabase/migrations/ in order.
 *
 * Required in .env.local:  DATABASE_URL  (direct or session-mode pooler URL)
 * Usage: npm run db:migrate
 */

import { readdirSync, readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { resolve4 } from 'dns/promises'
import pg from 'pg'

const { Client } = pg

// ─── Load .env.local ──────────────────────────────────────────────────────────

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function loadEnv() {
  try {
    const raw = readFileSync(join(root, '.env.local'), 'utf8')
    for (const line of raw.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      const key = trimmed.slice(0, eq).trim()
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
      if (!(key in process.env)) process.env[key] = val
    }
  } catch { /* CI uses real env vars */ }
}

loadEnv()

// ─── Force IPv4: resolve hostname → A record before connecting ───────────────
//
// Supabase hostnames sometimes serve only AAAA (IPv6) records, which fail on
// networks without a working IPv6 route. We explicitly resolve to an A record
// so pg connects over IPv4 regardless of the system's DNS preference.

async function connectIPv4(connectionString, timeoutMs = 8000) {
  const u = new URL(connectionString)
  const hostname = u.hostname
  let host = hostname

  try {
    const addrs = await resolve4(hostname)
    if (addrs.length > 0) host = addrs[0]
  } catch {
    // No A record — fall through with original hostname
  }

  const client = new Client({
    host,
    port: parseInt(u.port) || 5432,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ''),
    ssl: {
      rejectUnauthorized: false,
      // Keep the original hostname in the TLS SNI header so Supabase's pooler
      // (Supavisor) can identify the tenant even when we connect via IPv4 IP.
      servername: hostname,
    },
    connectionTimeoutMillis: timeoutMs,
  })

  await client.connect()
  return client
}

// ─── Build pooler candidates from a direct Supabase URL ──────────────────────
//
// Direct URL:  postgresql://postgres:[pwd]@db.[ref].supabase.co:5432/postgres
// Pooler URL:  postgresql://postgres.[ref]:[pwd]@aws-0-[region].pooler.supabase.com:5432/postgres

function poolerCandidates(rawUrl) {
  let u
  try { u = new URL(rawUrl) } catch { return [rawUrl] }

  const m = u.hostname.match(/^db\.(.+)\.supabase\.co$/)
  if (!m) return [rawUrl] // already a pooler URL or non-Supabase

  const ref = m[1]
  const pwd = encodeURIComponent(decodeURIComponent(u.password))
  const regions = ['eu-central-1', 'eu-west-1', 'eu-west-2', 'us-east-1', 'us-west-1', 'ap-southeast-1']

  return regions.map(r =>
    `postgresql://postgres.${ref}:${pwd}@aws-0-${r}.pooler.supabase.com:5432/postgres`
  )
}

// ─── Connect ──────────────────────────────────────────────────────────────────

const rawUrl = process.env.DATABASE_URL

if (!rawUrl) {
  console.error('\n❌  DATABASE_URL is not set in .env.local.\n')
  process.exit(1)
}

const candidates = poolerCandidates(rawUrl)
const converting = candidates.length > 1

let client = null
let lastError = null

for (const url of candidates) {
  const label = url.match(/aws-0-([^.]+)/)?.[1] ?? url.replace(/:[^@]+@/, ':***@')
  try {
    client = await connectIPv4(url)
    if (converting) console.log(`Connected via session pooler (${label}).\n`)
    break
  } catch (err) {
    lastError = err
    if (converting) {
      process.stderr.write(`  ✗ ${label}: ${err.code ?? err.message}\n`)
    }
  }
}

if (!client) {
  console.error(
    `\n❌  Could not connect to the database.\n` +
    `    Last error: ${lastError?.message}\n\n` +
    `    If using the Supabase direct URL, replace DATABASE_URL with the\n` +
    `    Session Mode pooler URL from:\n` +
    `    Supabase dashboard → Connect → Session mode → URI\n`
  )
  process.exit(1)
}

// Do not mix the legacy ledger with migrations applied through the Supabase CLI.
const { rows: cliHistory } = await client.query("SELECT to_regclass('supabase_migrations.schema_migrations') AS ledger")
if (cliHistory[0]?.ledger) {
  console.error('This project uses Supabase CLI migration history. Run: npx supabase db push --linked')
  await client.end()
  process.exit(1)
}

// ─── Ensure migration tracking table ─────────────────────────────────────────

await client.query(`
  CREATE TABLE IF NOT EXISTS public._migrations (
    filename   TEXT        PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`)

// ─── Discover migration files ─────────────────────────────────────────────────

const migrationsDir = join(root, 'supabase', 'migrations')
const files = readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort()

if (files.length === 0) {
  console.log('No migration files found.')
  await client.end()
  process.exit(0)
}

// ─── Apply pending migrations ─────────────────────────────────────────────────

const { rows: applied } = await client.query('SELECT filename FROM public._migrations')
const appliedSet = new Set(applied.map(r => r.filename))

let ran = 0
for (const file of files) {
  if (appliedSet.has(file)) { console.log(`  ✓  ${file}`); continue }

  process.stdout.write(`  →  ${file} … `)
  const sql = readFileSync(join(migrationsDir, file), 'utf8')

  try {
    await client.query('BEGIN')
    await client.query(sql)
    await client.query('INSERT INTO public._migrations (filename) VALUES ($1)', [file])
    await client.query('COMMIT')
    console.log('done')
    ran++
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(`\n\n❌  Failed on ${file}:\n    ${err.message}\n`)
    await client.end()
    process.exit(1)
  }
}

await client.end()
console.log(ran === 0 ? '\nDatabase is up to date.' : `\n✓ Applied ${ran} migration${ran !== 1 ? 's' : ''}.`)
