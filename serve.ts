import { spawn } from 'node:child_process';
import { createReadStream, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, resolve, sep } from 'node:path';
import type { Readable, Writable } from 'node:stream';
import { pathToFileURL } from 'node:url';

const base = import.meta.dirname;
const root = resolve(base, 'game');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const server = createServer((request, response) => {
  let path: string;
  try {
    const address = new URL(request.url ?? '/', 'http://127.0.0.1');
    path = resolve(root, '.' + decodeURIComponent(address.pathname));
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (path === root) path = resolve(root, 'index.html');
  if (!path.startsWith(root + sep)) {
    response.writeHead(403).end();
    return;
  }
  try {
    if (!statSync(path).isFile()) throw new Error('Expected a file');
  } catch {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
  createReadStream(path).pipe(response);
});

type CdpReply = { id?: number; error?: { message: string }; result?: any };

async function capture() {
  const executable = process.env.CHROMIUM ?? 'chromium';
  const shots: { query: string; name: string }[] = JSON.parse(readFileSync(resolve(base, 'shots.json'), 'utf8'));
  const output = resolve(base, 'screenshots');
  mkdirSync(output, { recursive: true });
  const profile = mkdtempSync(resolve(tmpdir(), 'blackwater-chromium-'));
  const browser = spawn(executable, [
    '--headless', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
    '--no-first-run', '--no-default-browser-check', '--remote-debugging-pipe',
    '--allow-file-access-from-files', `--user-data-dir=${profile}`,
  ], { stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'] });
  const requests = browser.stdio[3] as Writable;
  const replies = browser.stdio[4] as Readable;
  const pending = new Map<number, (packet: CdpReply) => void>();
  let buffer = '', sequence = 0, failure: Error | undefined;
  function disconnect(error: Error) {
    failure = error;
    for (const complete of pending.values()) complete({ error });
  }
  browser.on('error', disconnect);
  browser.on('exit', code => disconnect(new Error(`Chromium exited with code ${code}`)));
  requests.on('error', disconnect);
  replies.setEncoding('utf8').on('data', (chunk: string) => {
    buffer += chunk;
    const packets = buffer.split('\0');
    buffer = packets.pop() ?? '';
    for (const packet of packets) {
      const reply = JSON.parse(packet) as CdpReply;
      if (reply.id !== undefined) pending.get(reply.id)?.(reply);
    }
  });
  function send(method: string, params = {}, sessionId?: string): Promise<any> {
    if (failure) return Promise.reject(failure);
    const id = ++sequence;
    return new Promise((accept, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Chromium timed out in ${method}`));
      }, 10000);
      pending.set(id, packet => {
        pending.delete(id);
        clearTimeout(timer);
        if (packet.error) reject(new Error(packet.error.message));
        else accept(packet.result);
      });
      requests.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  }
  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (method: string, params?: object) => send(method, params, sessionId);
    await page('Emulation.setDeviceMetricsOverride', { width: 768, height: 480, deviceScaleFactor: 1, mobile: false });
    for (const { query, name } of shots) {
      const url = pathToFileURL(resolve(root, 'index.html')).href + query;
      const navigation = await page('Page.navigate', { url });
      if (navigation.errorText) throw new Error(navigation.errorText);
      let ready = false;
      for (let attempt = 0; attempt < 100 && !ready; attempt++) {
        const { result } = await page('Runtime.evaluate', {
          expression: `location.href === ${JSON.stringify(url)} && window.__shotReady === true`, returnByValue: true,
        });
        ready = result.value === true;
        if (!ready) await new Promise(done => setTimeout(done, 50));
      }
      if (!ready) throw new Error(`The game did not mark ${name} ready`);
      const { data } = await page('Page.captureScreenshot', {
        format: 'jpeg', quality: 88, fromSurface: true, clip: { x: 0, y: 0, width: 768, height: 480, scale: 1 },
      });
      const image = Buffer.from(data, 'base64');
      if (image.length > 256 * 1024) throw new Error(`Image exceeds 256 KiB: ${name}`);
      writeFileSync(resolve(output, name), image);
      console.log(`${name} · 768×480 · ${image.length} bytes`);
    }
  } finally {
    if (browser.pid && browser.exitCode === null && browser.signalCode === null) {
      await new Promise<void>(done => {
        browser.once('exit', () => done());
        browser.kill();
      });
    }
    rmSync(profile, { recursive: true, force: true });
  }
}

const shouldCapture = process.argv.includes('--capture');
const portArg = process.argv.indexOf('--port');
if (shouldCapture) {
  try {
    await capture();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
} else {
  const port = portArg >= 0 ? Number(process.argv[portArg + 1]) : 8080;
  server.listen(port, '127.0.0.1', () => console.log(`Blackwater Watch · http://127.0.0.1:${port}`));
}
