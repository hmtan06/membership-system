const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { app } = require('electron');

const root = path.resolve(__dirname, '..');
const appData = app.getPath('userData');
const envFile = path.join(appData, '.env');
const loginHandler = require(path.join(root, 'netlify/functions/manager-login.js')).handler;
const managerHandler = require(path.join(root, 'netlify/functions/manager-api.js')).handler;

function loadConfig() {
  if (!fs.existsSync(envFile)) return false;
  const parsed = require('dotenv').parse(fs.readFileSync(envFile));
  Object.assign(process.env, parsed);
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.MANAGER_USERNAME && process.env.MANAGER_PASSWORD && process.env.MANAGER_SESSION_SECRET);
}

function writeConfig(values) {
  const url = String(values.supabaseUrl || '').trim().replace(/\/$/, '');
  const key = String(values.serviceRoleKey || '').trim();
  const username = String(values.managerUsername || 'manager').trim();
  const password = String(values.managerPassword || '');
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) throw new Error('Enter a valid Supabase project URL.');
  if (!key || key.length < 30) throw new Error('Enter your Supabase service-role/secret key.');
  if (!username || !password || password.length < 8) throw new Error('Manager username is required and password must be at least 8 characters.');
  const secret = crypto.randomBytes(48).toString('hex');
  fs.mkdirSync(appData, { recursive: true });
  const content = [
    `SUPABASE_URL=${url}`,
    `SUPABASE_SERVICE_ROLE_KEY=${key}`,
    `MANAGER_USERNAME=${username}`,
    `MANAGER_PASSWORD=${password}`,
    `MANAGER_SESSION_SECRET=${secret}`,
    ''
  ].join('\n');
  fs.writeFileSync(envFile, content, { mode: 0o600 });
  loadConfig();
}

function handlerToExpress(handler) {
  return async (req, res) => {
    try {
      const result = await handler({
        httpMethod: req.method,
        headers: req.headers,
        body: req.body === undefined ? '' : JSON.stringify(req.body)
      });
      res.status(result.statusCode || 200);
      for (const [name, value] of Object.entries(result.headers || {})) res.set(name, value);
      res.send(result.body || '');
    } catch (error) {
      console.error('Local function error:', error);
      res.status(500).json({ error: 'The local manager service encountered an error.' });
    }
  };
}

function startLocalServer() {
  const server = express();
  server.disable('x-powered-by');
  server.use(express.json({ limit: '5mb' }));

  server.get('/api/status', (_req, res) => res.json({ configured: loadConfig() }));
  server.post('/api/setup', (req, res) => {
    if (loadConfig()) return res.status(403).json({ error: 'MemberHub is already configured. To change settings, close the app and edit its private configuration file.' });
    try {
      writeConfig(req.body || {});
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  server.post('/.netlify/functions/manager-login', handlerToExpress(loginHandler));
  server.post('/.netlify/functions/manager-api', handlerToExpress(managerHandler));

  server.use(express.static(root, { extensions: ['html'], index: 'index.html' }));
  server.get('*', (req, res) => res.sendFile(path.join(root, 'index.html')));

  return new Promise((resolve, reject) => {
    const listener = server.listen(0, '127.0.0.1', () => {
      const address = listener.address();
      resolve({ server: listener, url: `http://127.0.0.1:${address.port}`, configured: loadConfig() });
    });
    listener.on('error', reject);
  });
}

module.exports = { startLocalServer };
