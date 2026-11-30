/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// A stand-in for Claude Code in the end-to-end test (tools/e2e.js): started by LionPhotos the way Claude Code
// is (`-p`, the request on stdin, --mcp-config, --output-format stream-json), it starts the LionPhotos
// connector from that configuration, goes through the tools a request asks for and prints its steps as
// Claude Code does. It never goes to the network.
'use strict';
const fs = require('fs');
const { spawn } = require('child_process');

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const out = (m) => process.stdout.write(`${JSON.stringify(m)}\n`);

let prompt = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => { prompt += d; });
process.stdin.on('end', () => main().catch((err) => { out({ type: 'result', is_error: true, result: String(err?.stack || err) }); process.exit(1); }));

async function main() {
  const cfg = JSON.parse(fs.readFileSync(arg('--mcp-config'), 'utf8')).mcpServers.lionphotos;
  const ch = spawn(cfg.command, cfg.args, { env: { ...process.env, ...cfg.env }, stdio: ['pipe', 'pipe', 'inherit'] });
  let buf = ''; const waiting = new Map(); let n = 0;
  ch.stdout.on('data', (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); try { const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } catch { /* not JSON */ } }
  });
  const rpc = (method, params) => new Promise((resolve) => { const id = ++n; waiting.set(id, resolve); ch.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`); });
  const tool = async (name, args = {}) => {
    out({ type: 'assistant', message: { content: [{ type: 'tool_use', name: `mcp__lionphotos__${name}`, input: args }] } });
    return (await rpc('tools/call', { name, arguments: args })).result;
  };
  const text = (r) => (r?.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'fake-claude-code', version: '1' } });
  out({ type: 'system', subtype: 'init', model: 'fake', mcp_servers: [{ name: 'lionphotos', status: init.result ? 'connected' : 'failed' }] });
  if (!/scope: "chosen"/.test(prompt) || !/complete analysis/.test(prompt)) throw new Error('unexpected request');
  await tool('lionphotos_overview');
  await tool('lionphotos_list_sessions', { scope: 'chosen' });
  const photos = JSON.parse(text(await tool('lionphotos_list_photos', { scope: 'chosen', limit: 20 }))).photos.filter((p) => !p.analyzed_by_claude || p.analyzed_by_claude.how !== 'photo');
  const ids = photos.slice(0, 2).map((p) => p.id);
  out({ type: 'assistant', message: { content: [{ type: 'text', text: `Looking at ${ids.length} photos.` }] } });
  await tool('lionphotos_get_photos', { ids });
  await tool('lionphotos_record_analysis', { items: ids.map((id) => ({ id, seen: 'Fake: a test session.', keywords: ['fake'] })) });
  await tool('lionphotos_propose_descriptions', { items: ids.map((id) => ({ id, headline: 'Fake headline', caption: 'Fake caption.', alt: 'Fake audio description.', keywords: ['fake-keyword'] })) });
  const albums = text(await tool('lionphotos_propose_albums', { albums: [{ name: 'Fake Album', photo_ids: ids }] }));
  ch.kill();
  out({ type: 'result', is_error: false, result: `Analysed ${ids.length} photos. Albums: ${albums}`, num_turns: 6, duration_ms: 1 });
}
