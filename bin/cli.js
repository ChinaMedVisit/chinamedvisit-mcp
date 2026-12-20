#!/usr/bin/env node
/**
 * ChinaMedVisit Zero-Dependency MCP Stdio-to-HTTPS JSON-RPC 2.0 Bridge
 *
 * - Pass `--help` / `-h` for human-readable CLI usage.
 * - Otherwise operates as a spec-compliant newline-delimited JSON-RPC 2.0 MCP
 *   stdio server forwarding requests to `https://chinamedvisit.com/api/mcp`.
 */

import readline from 'node:readline';

const ENDPOINT = process.env.CHINAMEDVISIT_MCP_URL || 'https://chinamedvisit.com/api/mcp';

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('ChinaMedVisit MCP Stdio Bridge v2.0.0 — Verified China International Hospital Directory (112 Hospitals / 13 Cities)');
  console.log(`Remote MCP Endpoint: ${ENDPOINT}`);
  console.log('Official Website:    https://chinamedvisit.com');
  console.log('Quick CLI Client:    npx chinamedvisit-cli [tools|demo|call <tool> <jsonArgs>]');
  console.log('\nUsage:');
  console.log('  node bin/cli.js              Start JSON-RPC 2.0 MCP stdio bridge (reads stdin, writes stdout)');
  console.log('  node bin/cli.js --help       Display this help message');
  console.log('\nSupported Live MCP Tools:');
  console.log('  - estimate_china_medical_cost');
  console.log('  - lookup_tier3a_international_hospital');
  console.log('  - get_medical_tourism_itinerary_plan');
  console.log('  - get_bilingual_hospital_phrasebook');
  console.log('  - check_china_medical_visa_and_payment_prep');
  console.log('  - compare_tier3a_imc_vs_private_hospital');
  process.exit(0);
}

let sessionId = null;

/**
 * Parse either pure JSON or Server-Sent Events (`text/event-stream`) payload(s)
 * returned by a Streamable HTTP MCP endpoint.
 * @param {string} text
 * @returns {object[]}
 */
function parseMcpResponseBody(text) {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed : [parsed];
  }

  const messages = [];
  const lines = trimmed.split(/\r?\n/);
  let dataLines = [];

  const flushEvent = () => {
    if (dataLines.length === 0) return;
    const payload = dataLines.join('\n').trim();
    dataLines = [];
    if (!payload || payload === '[DONE]') return;
    try {
      const parsed = JSON.parse(payload);
      if (Array.isArray(parsed)) {
        messages.push(...parsed);
      } else {
        messages.push(parsed);
      }
    } catch {
      // Ignore non-JSON SSE keepalive/comment payloads
    }
  };

  for (const line of lines) {
    if (line === '') {
      flushEvent();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  flushEvent();

  return messages;
}

function writeJsonLine(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

async function handleLine(rawLine) {
  const line = rawLine.trim();
  if (!line) return;

  let msg;
  try {
    msg = JSON.parse(line);
  } catch (err) {
    writeJsonLine({
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32700,
        message: `Parse error: ${err.message}`,
      },
    });
    return;
  }

  const isNotification =
    (typeof msg.method === 'string' && msg.method.startsWith('notifications/')) ||
    msg.id === undefined;

  // Per MCP JSON-RPC 2.0 spec, notifications must NOT receive a stdout response.
  if (isNotification) {
    return;
  }

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  };
  if (sessionId) {
    headers['Mcp-Session-Id'] = sessionId;
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify(msg),
    });

    const returnedSession = res.headers.get('mcp-session-id');
    if (returnedSession) {
      sessionId = returnedSession;
    }

    const bodyText = await res.text();
    if (!res.ok) {
      writeJsonLine({
        jsonrpc: '2.0',
        id: msg.id ?? null,
        error: {
          code: -32603,
          message: `Upstream MCP HTTP ${res.status}: ${bodyText.slice(0, 300)}`,
        },
      });
      return;
    }

    const responses = parseMcpResponseBody(bodyText);
    if (responses.length === 0) {
      writeJsonLine({
        jsonrpc: '2.0',
        id: msg.id ?? null,
        error: {
          code: -32603,
          message: 'Upstream MCP server returned an empty response body.',
        },
      });
      return;
    }

    for (const r of responses) {
      if (r && typeof r === 'object') {
        if (r.id === undefined && msg.id !== undefined) {
          r.id = msg.id;
        }
        writeJsonLine(r);
      }
    }
  } catch (err) {
    writeJsonLine({
      jsonrpc: '2.0',
      id: msg.id ?? null,
      error: {
        code: -32603,
        message: `Bridge network error contacting ${ENDPOINT}: ${err.message}`,
      },
    });
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

// Process piped JSON-RPC lines sequentially so responses never interleave or drop before close.
let queue = Promise.resolve();
rl.on('line', (line) => {
  queue = queue.then(() => handleLine(line));
});

rl.on('close', () => {
  queue.finally(() => {
    process.exitCode = 0;
  });
});
