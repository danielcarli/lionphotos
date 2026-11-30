/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// The Claude plugin, main side: the local door through which the Claude app (or Claude Code) reaches
// LionPhotos. LionPhotos itself never goes to the network: the connector (mcpBridge.js, started by the
// Claude app) talks to this local socket, which exists only while the plugin is on and the person allows
// it, and only with the key kept in userData/claude/connection.json (readable by this user only). Each tool
// call is answered by the window (it knows the labels and makes the reduced copies); the suggestions wait
// for the person's confirmation there. Adding LionPhotos to the Claude app's configuration changes a file,
// so it is planned, shown and confirmed with the typed code.
'use strict';

const CODE_HELP = 'https://code.claude.com/docs/en/setup';

const { app, shell } = require('electron');
const { spawn, execFile } = require('child_process');
const { TOOLS } = require('../common/mcpTools');
const fs = require('fs');
const net = require('net');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const { t } = require('../../nls/common/nls');

const CALL_TIMEOUT = 170000;
const MAX_FILE = 64 * 1024 * 1024;

/** Reads lines of JSON from a socket. */
function lines(stream, onMessage) {
  let buf = '';
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    buf += chunk;
    if (buf.length > 4 * 1024 * 1024) { stream.destroy(); return; } // nothing sane is that long
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      try { onMessage(JSON.parse(line)); } catch { /* not JSON: ignored */ }
    }
  });
}

class ClaudeMainService {
  /** @param {() => Electron.WebContents} ui · @param {object} ops · @param {(id:string) => boolean} pluginOn */
  constructor(ui, ops, pluginOn) {
    this.ui = ui;
    this.ops = ops;
    this.pluginOn = pluginOn;
    this.dir = path.join(app.getPath('userData'), 'claude');
    this.connFile = path.join(this.dir, 'connection.json');
    this.settingsFile = path.join(this.dir, 'settings.json');
    this.reviewFile = path.join(this.dir, 'review.json');
    this.seenFile = path.join(this.dir, 'seen.json');
    // the local index of what Claude analysed (what it saw, when; never the pictures)
    this.indexFile = path.join(this.dir, 'index.json');
    this.server = null;
    this.token = null;
    this.clients = new Set();
    this.calls = new Map();
    this.seq = 0;
  }

  registerChannels(ipc) {
    ipc.handle('claude:state', () => this.state());
    ipc.handle('claude:setAllowed', (_e, on) => this.setAllowed(!!on));
    ipc.handle('claude:result', (_e, req, res) => this.#answer(Number(req), res));
    ipc.handle('claude:load', (_e, what) => this.#load(what));
    ipc.handle('claude:save', (_e, what, data) => this.#save(what, data));
    ipc.handle('claude:openConfigFolder', () => this.#openConfigFolder());
    // asking Claude from LionPhotos itself: the Claude Code installed on this computer, run without a conversation
    ipc.handle('claude:findCode', () => this.findCode());
    ipc.handle('claude:run', (_e, prompt) => this.run(String(prompt || '')));
    ipc.handle('claude:stop', () => this.stop());
    ipc.handle('claude:signIn', () => this.signIn());
    // the Claude Code installation page, in the browser (asked by a click)
    ipc.handle('claude:openHelp', () => shell.openExternal(CODE_HELP).then(() => true, () => false));
    this.ops.register('claudeAddToApp', { plan: () => this.#planAdd(), run: (plan) => this.#runAdd(plan) });
    // on since the last time: listening again (with a new key)
    if (this.#settings().allowed && this.pluginOn('claude')) this.#listen().catch((err) => console.warn('[claude] listen', err?.message || err));
  }

  // ------------------------------------------------------------------ settings and files
  #settings() { try { return JSON.parse(fs.readFileSync(this.settingsFile, 'utf8')) || {}; } catch { return {}; } }

  #ensureDir() { fs.mkdirSync(this.dir, { recursive: true, mode: 0o700 }); }

  #file(what) { return what === 'review' ? this.reviewFile : what === 'seen' ? this.seenFile : what === 'index' ? this.indexFile : null; }

  #load(what) {
    const f = this.#file(what);
    if (!f) return null;
    try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; }
  }

  #save(what, data) {
    const f = this.#file(what);
    if (!f) return false;
    const text = JSON.stringify(data ?? null);
    if (text.length > MAX_FILE) return false;
    this.#ensureDir();
    fs.writeFileSync(`${f}.tmp`, text, { mode: 0o600 });
    fs.renameSync(`${f}.tmp`, f);
    return true;
  }

  /** The program and the connector the Claude app starts (LionPhotos's own program, running as Node). */
  get bridge() {
    const p = path.join(__dirname, '..', 'node', 'mcpBridge.js');
    return p.replace(/app\.asar([\\/])/, 'app.asar.unpacked$1');
  }

  get command() {
    return { command: process.execPath, args: [this.bridge, '--connect', this.connFile], env: { ELECTRON_RUN_AS_NODE: '1' } };
  }

  /** Where the Claude app keeps its configuration (the Microsoft Store one keeps it inside its package). */
  get desktopConfig() {
    if (process.env.LIONPHOTOS_CLAUDE_CONFIG) return process.env.LIONPHOTOS_CLAUDE_CONFIG;
    if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
      try {
        const pk = path.join(process.env.LOCALAPPDATA, 'Packages');
        for (const d of fs.readdirSync(pk)) {
          if (!/^(Claude|AnthropicPBC)/i.test(d)) continue;
          const dir = path.join(pk, d, 'LocalCache', 'Roaming', 'Claude');
          if (fs.existsSync(dir)) return path.join(dir, 'claude_desktop_config.json');
        }
      } catch { /* no packages */ }
    }
    return path.join(app.getPath('appData'), 'Claude', 'claude_desktop_config.json');
  }

  #readConfig(file) {
    if (!fs.existsSync(file)) return { exists: false, json: {} };
    const text = fs.readFileSync(file, 'utf8');
    if (!text.trim()) return { exists: true, json: {} };
    return { exists: true, json: JSON.parse(text) };
  }

  state() {
    const cmd = this.command;
    const q = (s) => (/[\s"]/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : s);
    let has = false; let exists = false;
    try { const c = this.#readConfig(this.desktopConfig); exists = c.exists; has = !!c.json?.mcpServers?.lionphotos; } catch { exists = true; }
    return {
      allowed: !!this.#settings().allowed,
      listening: !!this.server,
      clients: [...this.clients].map((c) => ({ name: c.name || '', version: c.version || '' })),
      command: cmd,
      config: { lionphotos: { command: cmd.command, args: cmd.args, env: cmd.env } },
      desktop: { path: this.desktopConfig, exists, has },
      code: `claude mcp add lionphotos --scope user -e ELECTRON_RUN_AS_NODE=1 -- ${[cmd.command, ...cmd.args].map(q).join(' ')}`,
    };
  }

  // ------------------------------------------------------------------ the local door
  get socketPath() {
    if (process.platform === 'win32') {
      const h = crypto.createHash('sha1').update(app.getPath('userData')).digest('hex').slice(0, 12);
      return `\\\\.\\pipe\\lionphotos-claude-${h}`;
    }
    const p = path.join(this.dir, 'claude.sock');
    // a Unix socket's path is short (about 100 bytes): a long user folder uses the temporary folder
    if (Buffer.byteLength(p) < 100) return p;
    const h = crypto.createHash('sha1').update(app.getPath('userData')).digest('hex').slice(0, 12);
    return path.join(os.tmpdir(), `lionphotos-claude-${h}.sock`);
  }

  async setAllowed(on) {
    this.#ensureDir();
    fs.writeFileSync(this.settingsFile, JSON.stringify({ ...this.#settings(), allowed: on }), { mode: 0o600 });
    if (on && this.pluginOn('claude')) await this.#listen();
    else this.#close();
    return this.state();
  }

  /** The plugin turned off (Settings): the door closes; on again, it opens if the person had allowed it. */
  pluginChanged() {
    if (!this.pluginOn('claude')) this.#close();
    else if (this.#settings().allowed && !this.server) this.#listen().catch(() => {});
    this.#status();
  }

  async #listen() {
    if (this.server) return;
    this.#ensureDir();
    const where = this.socketPath;
    if (process.platform !== 'win32') fs.rmSync(where, { force: true });
    this.token = crypto.randomBytes(32).toString('hex');
    const server = net.createServer((socket) => this.#accept(socket));
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(where, resolve); });
    if (process.platform !== 'win32') fs.chmodSync(where, 0o600);
    fs.writeFileSync(this.connFile, JSON.stringify({ path: where, token: this.token }), { mode: 0o600 });
    fs.chmodSync(this.connFile, 0o600);
    this.server = server;
    this.#status();
  }

  #close() {
    if (!this.server) return;
    const server = this.server;
    this.server = null;
    this.token = null;
    for (const c of this.clients) c.socket.destroy();
    this.clients.clear();
    server.close();
    fs.rmSync(this.connFile, { force: true });
    if (process.platform !== 'win32') fs.rmSync(this.socketPath, { force: true });
    this.#status();
  }

  dispose() { this.stop(); this.#close(); }

  // ------------------------------------------------------------------ asking Claude from here (Claude Code)
  /**
   * The Claude Code installed on this computer (it signs in with the person's Claude account): where it is
   * and its version, or { found: false }. Nothing goes to the network here.
   */
  /**
   * Finds Claude Code: installed on its own (the PATH and the usual places, winget included), or the one that
   * comes with the Claude app, or with the Claude Code extension of an editor (VS Code, Cursor, Windsurf). The
   * first one that answers --version is used; `from` says which kind it is.
   */
  async findCode() {
    const override = process.env.LIONPHOTOS_E2E && process.env.LIONPHOTOS_CLAUDE_CODE;
    if (override) { this.code = { found: true, command: JSON.parse(override), version: 'test', from: 'own' }; return { found: true, version: 'test', from: 'own' }; }
    for (const { file, from } of this.#codeCandidates()) {
      const version = await new Promise((resolve) => {
        execFile(file, ['--version'], { timeout: 8000, windowsHide: true, shell: /\.cmd$/i.test(file) }, (err, out) => resolve(err ? null : String(out).trim().split('\n')[0]));
      });
      if (version === null) continue; // there, but it does not run (a broken or half-updated copy): the next one
      this.code = { found: true, command: [file], version, from };
      return { found: true, path: file, version, from };
    }
    this.code = null;
    return { found: false };
  }

  #codeCandidates() {
    const win = process.platform === 'win32';
    const mac = process.platform === 'darwin';
    const exe = win ? 'claude.exe' : 'claude';
    const home = os.homedir();
    const env = (k) => process.env[k] || '';
    const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };
    const subdirs = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { return []; } };
    const num = (s) => String(s).split(/[^0-9]+/).filter(Boolean).map(Number);
    const newestFirst = (names) => names.sort((x, y) => { const a = num(x); const b = num(y); for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (b[i] || 0) - (a[i] || 0); if (d) return d; } return 0; });
    const out = [];
    const seen = new Set();
    const add = (file, from) => { const k = win ? file.toLowerCase() : file; if (!seen.has(k) && isFile(file)) { seen.add(k); out.push({ file, from }); } };
    // installed on its own
    const names = win ? ['claude.exe', 'claude.cmd'] : ['claude'];
    const dirs = [...env('PATH').split(path.delimiter).filter(Boolean),
      path.join(home, '.local', 'bin'), path.join(home, '.claude', 'local'), path.join(home, '.npm-global', 'bin'),
      ...(win ? [path.join(env('APPDATA'), 'npm'), path.join(env('LOCALAPPDATA'), 'Programs', 'claude'), path.join(env('LOCALAPPDATA'), 'Microsoft', 'WinGet', 'Links')]
        : ['/usr/local/bin', '/opt/homebrew/bin'])];
    for (const d of dirs) for (const n of names) add(path.join(d, n), 'own');
    if (win && env('LOCALAPPDATA')) {
      const pk = path.join(env('LOCALAPPDATA'), 'Microsoft', 'WinGet', 'Packages');
      for (const d of subdirs(pk).filter((x) => /^Anthropic\.ClaudeCode/i.test(x))) add(path.join(pk, d, exe), 'own');
    }
    // the one that comes with the Claude app: <its folder>/claude-code/<version>/claude
    const appDirs = [];
    if (win) {
      if (env('APPDATA')) appDirs.push(path.join(env('APPDATA'), 'Claude'));
      if (env('LOCALAPPDATA')) {
        const data = path.join(env('LOCALAPPDATA'), 'Claude-Data');
        appDirs.push(data, ...subdirs(data).map((d) => path.join(data, d)));
        const pk = path.join(env('LOCALAPPDATA'), 'Packages');
        for (const d of subdirs(pk).filter((x) => /^(Claude|AnthropicPBC)/i.test(x))) appDirs.push(path.join(pk, d, 'LocalCache', 'Roaming', 'Claude'));
      }
    } else if (mac) appDirs.push(path.join(home, 'Library', 'Application Support', 'Claude'));
    else appDirs.push(path.join(env('XDG_CONFIG_HOME') || path.join(home, '.config'), 'Claude'));
    for (const base of appDirs) {
      const cc = path.join(base, 'claude-code');
      for (const v of newestFirst(subdirs(cc))) {
        add(path.join(cc, v, exe), 'app');
        for (const inner of subdirs(path.join(cc, v))) add(path.join(cc, v, inner, exe), 'app');
      }
    }
    // the one that comes with the editor extension
    for (const ed of ['.vscode', '.vscode-insiders', '.cursor', '.windsurf']) {
      const ext = path.join(home, ed, 'extensions');
      for (const d of newestFirst(subdirs(ext).filter((x) => /^anthropic\.claude-code-/i.test(x)))) add(path.join(ext, d, 'resources', 'native-binary', exe), 'editor');
    }
    return out;
  }

  /**
   * Opens Claude Code in a window of its own so the person can sign in with their Claude account (asked by a
   * click, when a request said it is not signed in). LionPhotos only starts it; the sign-in is between the
   * person and Claude.
   */
  signIn() {
    const file = this.code?.found && this.code.version !== 'test' ? this.code.command[0] : null;
    if (!file) return false;
    const cwd = path.join(this.dir, 'run');
    fs.mkdirSync(cwd, { recursive: true, mode: 0o700 });
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    const start = (cmd, args, next) => {
      const ch = spawn(cmd, args, { cwd, env, detached: true, stdio: 'ignore', windowsHide: false });
      ch.on('error', () => next?.());
      ch.unref();
    };
    if (process.platform === 'win32') start(/\.cmd$/i.test(file) ? 'cmd.exe' : file, /\.cmd$/i.test(file) ? ['/d', '/k', file] : []);
    else if (process.platform === 'darwin') start('open', ['-a', 'Terminal', file]);
    else start('x-terminal-emulator', ['-e', file], () => start('gnome-terminal', ['--', file], () => start('konsole', ['-e', file], () => start('xterm', ['-e', file]))));
    return true;
  }

  /**
   * Runs Claude Code with one request, without a conversation: only the LionPhotos tools allowed (nothing
   * else — no shell, no files, no web), in a folder of its own, signed in as the person. Its steps come to the
   * window as they happen ('claude:runEvent'); what it proposes waits for review, as always.
   */
  async run(prompt) {
    if (this.child) return { error: 'busy' };
    if (!this.server) return { error: 'off' };
    if (!this.code) await this.findCode();
    if (!this.code?.found) return { error: 'noCode' };
    const runDir = path.join(this.dir, 'run');
    fs.mkdirSync(runDir, { recursive: true, mode: 0o700 });
    const mcpFile = path.join(this.dir, 'run-mcp.json');
    fs.writeFileSync(mcpFile, JSON.stringify({ mcpServers: { lionphotos: { type: 'stdio', ...this.state().config.lionphotos } } }), { mode: 0o600 });
    const allowed = TOOLS.map((x) => `mcp__lionphotos__${x.name}`).join(',');
    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--mcp-config', mcpFile, '--strict-mcp-config',
      '--allowedTools', allowed, '--disallowedTools', 'Bash,Edit,Write,NotebookEdit,WebFetch,WebSearch', '--permission-mode', 'dontAsk'];
    const [cmd, ...pre] = this.code.command;
    const shellCmd = /\.cmd$/i.test(cmd);
    const q = (a) => (shellCmd && /[\s"&|<>^]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a);
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    if (process.env.LIONPHOTOS_E2E && process.env.LIONPHOTOS_CLAUDE_CODE) env.ELECTRON_RUN_AS_NODE = '1';
    const child = spawn(shellCmd ? q(cmd) : cmd, [...pre, ...args].map(q), { cwd: runDir, env, windowsHide: true, shell: shellCmd, stdio: ['pipe', 'pipe', 'pipe'] });
    this.child = child;
    const send = (ev) => { const ui = this.ui(); if (ui && !ui.isDestroyed()) ui.send('claude:runEvent', ev); };
    let err = '';
    let failed = '';
    send({ kind: 'start' });
    lines(child.stdout, (m) => {
      if (m.type === 'system' && m.subtype === 'init') send({ kind: 'init', model: m.model || '', servers: (m.mcp_servers || []).map((x) => `${x.name}:${x.status}`) });
      else if (m.type === 'assistant') {
        for (const c of m.message?.content || []) {
          if (c.type === 'text' && c.text?.trim()) send({ kind: 'text', text: c.text.slice(0, 4000) });
          else if (c.type === 'tool_use') send({ kind: 'tool', name: String(c.name || '').replace(/^mcp__lionphotos__/, '') });
        }
      } else if (m.type === 'result') {
        if (m.is_error) failed = String(m.result || '');
        send({ kind: 'result', ok: !m.is_error, text: String(m.result || '').slice(0, 6000), turns: m.num_turns || 0, ms: m.duration_ms || 0 });
      }
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (d) => { err = (err + d).slice(-4000); });
    let gone = false; // the program is not there (any more) or cannot be started
    child.on('error', (e) => { err += String(e?.message || e); if (/ENOENT|EACCES|EPERM|UNKNOWN/.test(e?.code || '')) gone = true; });
    child.on('close', (code) => {
      if (this.child === child) this.child = null;
      clearTimeout(this.stopTimer);
      // not signed in (or the sign-in expired): Claude Code says so and asks for /login
      const signIn = (code || failed) && /\/login|not logged in|log ?in to|invalid api key|oauth token|authenticat/i.test(`${failed}\n${err}`);
      if (gone) this.code = null;
      send({ kind: 'end', code, error: code ? err.trim().split('\n').slice(-3).join(' ') : '', signIn: !!signIn, noCode: gone });
    });
    child.stdin.end(prompt);
    return { ok: true };
  }

  /** Stops a request asked from here: first politely (the turn ends), then for sure. */
  stop() {
    const child = this.child;
    if (!child) return false;
    try { child.kill('SIGINT'); } catch { /* gone */ }
    this.stopTimer = setTimeout(() => { try { child.kill('SIGTERM'); } catch { /* gone */ } }, 5000);
    return true;
  }

  #accept(socket) {
    let me = null;
    socket.on('error', () => {});
    socket.on('close', () => { if (me) { this.clients.delete(me); this.#status(); } });
    lines(socket, (msg) => {
      if (!me) {
        const ok = msg?.hello && typeof msg.token === 'string' && this.token && msg.token.length === this.token.length
          && crypto.timingSafeEqual(Buffer.from(msg.token), Buffer.from(this.token));
        socket.write(`${JSON.stringify({ hello: true, ok: !!ok, error: ok ? undefined : 'refused' })}\n`);
        if (!ok) { socket.end(); return; }
        me = { socket, name: String(msg.client?.name || '').slice(0, 80), version: String(msg.client?.version || '').slice(0, 40) };
        this.clients.add(me);
        this.#status();
        return;
      }
      if (msg?.id !== undefined && typeof msg.name === 'string') this.#forward(socket, msg, me);
    });
  }

  /** A tool call, answered by the window. */
  #forward(socket, msg, me) {
    const back = (result) => { if (!socket.destroyed) socket.write(`${JSON.stringify({ id: msg.id, result })}\n`); };
    const text = (s) => ({ content: [{ type: 'text', text: s }], isError: true });
    const ui = this.ui();
    if (!this.pluginOn('claude') || !this.server) return back(text('The connection with Claude is off in LionPhotos.'));
    if (!ui || ui.isDestroyed()) return back(text('The LionPhotos window is not open.'));
    const req = ++this.seq;
    const timer = setTimeout(() => { if (this.calls.delete(req)) back(text('LionPhotos took too long to answer.')); }, CALL_TIMEOUT);
    this.calls.set(req, { back, timer });
    ui.send('claude:call', { req, name: msg.name, arguments: msg.arguments || {}, client: me.name });
  }

  #answer(req, res) {
    const c = this.calls.get(req);
    if (!c) return false;
    this.calls.delete(req);
    clearTimeout(c.timer);
    c.back(res && Array.isArray(res.content) ? res : { content: [{ type: 'text', text: 'No answer.' }], isError: true });
    return true;
  }

  #status() {
    const ui = this.ui();
    if (ui && !ui.isDestroyed()) ui.send('claude:status', { listening: !!this.server, clients: [...this.clients].map((c) => ({ name: c.name, version: c.version })) });
  }

  // ------------------------------------------------------------------ the Claude app's configuration
  async #openConfigFolder() {
    let dir = path.dirname(this.desktopConfig);
    while (!fs.existsSync(dir) && path.dirname(dir) !== dir) dir = path.dirname(dir);
    return shell.openPath(dir).then((e) => !e);
  }

  #planAdd() {
    const file = this.desktopConfig;
    let c;
    try { c = this.#readConfig(file); } catch { throw new Error(t('main.claude.configBroken', { file })); }
    const json = c.json && typeof c.json === 'object' && !Array.isArray(c.json) ? c.json : {};
    const next = { ...json, mcpServers: { ...(json.mcpServers || {}), lionphotos: this.state().config.lionphotos } };
    return {
      file, exists: c.exists, text: `${JSON.stringify(next, null, 2)}\n`,
      view: {
        title: t('main.claude.add.title'),
        message: c.exists ? t('main.claude.add.message') : t('main.claude.add.messageNew'),
        items: [{ label: path.basename(file), detail: path.dirname(file) }], more: 0, count: 1,
        note: t('main.claude.add.note'),
        confirmLabel: t('main.claude.add.confirm'),
      },
    };
  }

  async #runAdd(plan) {
    fs.mkdirSync(path.dirname(plan.file), { recursive: true });
    if (plan.exists) fs.copyFileSync(plan.file, `${plan.file}.bak`);
    fs.writeFileSync(`${plan.file}.tmp`, plan.text);
    fs.renameSync(`${plan.file}.tmp`, plan.file);
    return { added: true, file: plan.file };
  }
}

module.exports = { ClaudeMainService };
