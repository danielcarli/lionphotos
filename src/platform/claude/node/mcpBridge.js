/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The LionPhotos connector for Claude (an MCP server over stdio). The Claude app — or Claude Code — starts it
// with LionPhotos's own program running as Node (ELECTRON_RUN_AS_NODE=1):
//   LionPhotos mcpBridge.js --connect <userData>/claude/connection.json
// It answers the handshake and the list of tools itself, and passes each tool call to LionPhotos through a
// local socket that only exists while the person allows it (the Claude page in LionPhotos), with the key
// written in connection.json. Nothing here goes to the network.
'use strict';

const fs = require('fs');
const net = require('net');
const path = require('path');
const { SERVER, PROTOCOL, INSTRUCTIONS, TOOLS, TOOL_NAMES } = require('../common/mcpTools');

const CALL_TIMEOUT = 180000;
const SUPPORTED = new Set(['2024-11-05', '2025-03-26', '2025-06-18']);
const UNREACHABLE = 'LionPhotos is not open, or the connection with Claude is off. Ask the person to open LionPhotos, '
  + 'go to the Claude tab and turn on "Allow Claude to connect"; then try again.';

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const CONNECT = arg('--connect') || process.env.LIONPHOTOS_MCP_CONNECT || '';

let client = null; // { name, version } of the Claude app, from the handshake
let link = null; // { socket, ready: Promise, pending: Map }

const send = (msg) => process.stdout.write(`${JSON.stringify(msg)}\n`);
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

/** Reads lines of JSON from a stream. */
function lines(stream, onMessage) {
  let buf = '';
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      onMessage(msg);
    }
  });
}

/** The socket to LionPhotos: opened when a tool is called, kept while it lasts. */
function connect() {
  if (link) return link.ready;
  let info;
  try { info = JSON.parse(fs.readFileSync(path.resolve(CONNECT), 'utf8')); } catch { return Promise.reject(new Error('no connection file')); }
  const pending = new Map();
  const socket = net.connect(info.path);
  const me = { socket, pending };
  me.ready = new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.once('connect', () => {
      socket.write(`${JSON.stringify({ hello: true, token: info.token, client })}\n`);
      pending.set('hello', { resolve: (m) => (m.ok ? resolve(me) : reject(new Error(m.error || 'refused'))), reject });
    });
  });
  lines(socket, (m) => {
    const key = m.hello ? 'hello' : m.id;
    const p = pending.get(key);
    if (p) { pending.delete(key); p.resolve(m); }
  });
  const drop = () => {
    for (const p of pending.values()) p.reject(new Error('closed'));
    pending.clear();
    if (link === me) link = null;
  };
  socket.on('close', drop);
  socket.on('error', drop);
  link = me;
  me.ready.catch(() => { if (link === me) link = null; socket.destroy(); });
  return me.ready;
}

let seq = 0;
async function call(name, args) {
  let me;
  try { me = await connect(); } catch { return { content: [{ type: 'text', text: UNREACHABLE }], isError: true }; }
  const id = ++seq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => { me.pending.delete(id); resolve({ content: [{ type: 'text', text: 'LionPhotos took too long to answer.' }], isError: true }); }, CALL_TIMEOUT);
    me.pending.set(id, {
      resolve: (m) => { clearTimeout(timer); resolve(m.result || { content: [{ type: 'text', text: m.error || 'No answer.' }], isError: true }); },
      reject: () => { clearTimeout(timer); resolve({ content: [{ type: 'text', text: UNREACHABLE }], isError: true }); },
    });
    me.socket.write(`${JSON.stringify({ id, name, arguments: args || {} })}\n`);
  });
}

lines(process.stdin, async (msg) => {
  const { id, method, params } = msg || {};
  if (method === 'initialize') {
    client = params?.clientInfo ? { name: String(params.clientInfo.name || ''), version: String(params.clientInfo.version || '') } : null;
    const asked = params?.protocolVersion;
    return reply(id, { protocolVersion: SUPPORTED.has(asked) ? asked : PROTOCOL, capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS });
  }
  if (id === undefined || id === null) return; // a notification (initialized, cancelled…)
  if (method === 'ping') return reply(id, {});
  if (method === 'tools/list') return reply(id, { tools: TOOLS });
  if (method === 'tools/call') {
    const name = params?.name;
    if (!TOOL_NAMES.has(name)) return fail(id, -32602, `Unknown tool: ${name}`);
    return reply(id, await call(name, params.arguments));
  }
  if (method === 'resources/list') return reply(id, { resources: [] });
  if (method === 'prompts/list') return reply(id, { prompts: [] });
  return fail(id, -32601, `Method not found: ${method}`);
});
process.stdin.on('end', () => process.exit(0));
