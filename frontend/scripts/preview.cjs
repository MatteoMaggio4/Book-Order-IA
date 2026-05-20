const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(process.cwd(), 'build');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer((request, response) => {
  const cleanUrl = decodeURIComponent((request.url || '/').split('?')[0]);
  let filePath = path.join(root, cleanUrl === '/' ? 'index.html' : cleanUrl);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || stats.isDirectory()) {
      filePath = path.join(root, 'index.html');
    }

    fs.readFile(filePath, (readError, data) => {
      if (readError) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }

      response.writeHead(200, {
        'Cache-Control': 'no-store',
        'Content-Type': types[path.extname(filePath)] || 'application/octet-stream',
      });
      response.end(data);
    });
  });
});

server.listen(port, host, () => {
  console.log(`Book&Order preview running at http://${host}:${port}`);
});
