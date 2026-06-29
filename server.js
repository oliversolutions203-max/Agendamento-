const http = require('http');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const PORT = process.env.PORT || 8080;
const HOST = '0.0.0.0';
const ROOT = __dirname;
const DB_PATH = path.join(ROOT, 'usuarios.db');

const db = new sqlite3.Database(DB_PATH);

function initDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        username TEXT PRIMARY KEY,
        password TEXT NOT NULL
      )
    `);

    const stmt = db.prepare(`
      INSERT OR IGNORE INTO users (username, password)
      VALUES (?, ?)
    `);

    stmt.run('admin', 'Jon@2356');
    stmt.run('Dirce', '1234');
    stmt.finalize();
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload muito grande'));
      }
    });
    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        resolve(parsed);
      } catch (err) {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

function sendFile(res, filePath, statusCode = 200) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Erro interno do servidor');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(statusCode, { 'Content-Type': type });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  if (urlPath === '/api/login' && req.method === 'POST') {
    try {
      const { username, password } = await readJsonBody(req);

      if (!username || !password) {
        return sendJson(res, 400, { ok: false, message: 'Usuário e senha são obrigatórios.' });
      }

      db.get(
        'SELECT username FROM users WHERE username = ? AND password = ?',
        [username, password],
        (err, row) => {
          if (err) {
            console.error('Erro no login:', err);
            return sendJson(res, 500, { ok: false, message: 'Erro interno ao validar login.' });
          }

          if (!row) {
            return sendJson(res, 401, { ok: false, message: 'Usuário ou senha inválidos.' });
          }

          return sendJson(res, 200, { ok: true, username: row.username });
        }
      );
    } catch (err) {
      return sendJson(res, 400, { ok: false, message: err.message || 'Requisição inválida.' });
    }
    return;
  }

  // Abrir direto o sistema na raiz
  if (urlPath === '/' || urlPath === '') {
    const indexPath = path.join(ROOT, 'agendamento.html');
    return sendFile(res, indexPath);
  }

  const safePath = path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(ROOT, safePath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Acesso negado');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Arquivo não encontrado');
    }
    sendFile(res, filePath);
  });
});

initDatabase();

server.listen(PORT, HOST, () => {
  console.log(`Servidor iniciado em http://${HOST}:${PORT}`);
  console.log('Raiz / servindo diretamente agendamento.html');
  console.log('Usuários ativos: admin e Dirce');
});
