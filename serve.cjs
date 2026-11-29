const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {validateTarget} = require('./armory.cjs');
const {sync, readConfig, writeConfig} = require('./sync-character.cjs');

const root = path.join(__dirname, 'dist');
const PORT = 8031;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function readSnapshot() {
  try {
    const text = fs.readFileSync(path.join(root, 'character-data.js'), 'utf8');
    const prefix = 'window.hordeCharacterSnapshot = ';
    if (!text.startsWith(prefix)) return null;
    return JSON.parse(text.slice(prefix.length).trim().replace(/;$/, ''));
  } catch {
    return null;
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 4096) {
        reject(new Error('Request body is too large.'));
        req.destroy();
      } else {
        chunks.push(c);
      }
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function createGuideServer(opts) {
  const {refresh = sync, configFile} = opts || {};
  const cfgFile = typeof configFile === 'string' ? configFile : path.join(__dirname, 'character.json');
  let pending = null;

  function refreshOnce() {
    if (!pending) {
      const job = Promise.resolve().then(() => refresh()).finally(() => {
        if (pending === job) pending = null;
      });
      pending = job;
    }
    return pending;
  }

  const server = http.createServer(async (req, res) => {
    const host = req.headers.host || '';
    if (!/^127\.0\.0\.1:\d+$/.test(host)) {
      res.writeHead(403).end('Local access only');
      return;
    }
    const origin = 'http://' + host;
    if (req.headers.origin && req.headers.origin !== origin) {
      res.writeHead(403).end('Open the guide at ' + origin);
      return;
    }
    let url;
    try {
      url = new URL(req.url, origin);
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }
    const json = (status, data) => {
      res.writeHead(status, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
      res.end(JSON.stringify(data));
    };

    if (url.pathname === '/api/character') {
      if (req.method === 'POST') {
        try {
          const snapshot = await refreshOnce();
          json(200, {snapshot});
        } catch {
          json(502, {error: 'Could not refresh from Blizzard. Your last saved snapshot is retained; try again shortly.'});
        }
      } else if (req.method === 'GET') {
        json(200, {snapshot: readSnapshot()});
      } else {
        res.setHeader('Allow', 'GET, POST');
        json(405, {error: 'Method not allowed'});
      }
      return;
    }

    if (url.pathname === '/api/character-config') {
      if (req.method === 'GET') {
        json(200, readConfig(cfgFile));
        return;
      }
      if (req.method === 'POST') {
        let body;
        try {
          body = JSON.parse(await readBody(req));
        } catch {
          json(400, {error: 'Send a JSON body with name and surname (e.g., {"name":"Goramu","surname":"Deadhand"}).'});
          return;
        }
        let validated;
        try {
          validated = validateTarget(body);
        } catch (error) {
          json(400, {error: error.message});
          return;
        }
        try {
          writeConfig(validated, cfgFile);
        } catch (error) {
          console.error('Could not save character settings:', error.message);
          json(500, {error: 'Could not save character settings.'});
          return;
        }
        pending = null;
        refreshOnce().catch(e => console.error('Refresh after config change:', e.message));
        json(200, readConfig(cfgFile));
        return;
      }
      res.setHeader('Allow', 'GET, POST');
      json(405, {error: 'Method not allowed'});
      return;
    }

    if (url.pathname === '/api/health') {
      json(200, {service: 'horde-field-guide', refreshMinutes: 30});
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405).end();
      return;
    }

    let name;
    try {
      name = decodeURIComponent(url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
    } catch {
      res.writeHead(400).end();
      return;
    }
    const file = path.resolve(root, name);
    if (!file.startsWith(root + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.writeHead(200, {
        'Cache-Control': 'no-store',
        'Content-Type': MIME_TYPES[path.extname(file)] || 'application/octet-stream'
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });

  return {server, refreshOnce};
}

if (require.main === module) {
  const {server, refreshOnce} = createGuideServer();
  server.on('error', e => { console.error(e.message); process.exitCode = 1; });
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Horde Field Guide: http://127.0.0.1:${PORT}`);
    refreshOnce().catch(e => console.error(e.message));
    const timer = setInterval(() => refreshOnce().catch(e => console.error(e.message)), 30 * 60 * 1000);
    server.on('close', () => clearInterval(timer));
  });
}

module.exports = {createGuideServer, PORT};
