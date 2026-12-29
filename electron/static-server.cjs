'use strict';

/**
 * Tiny localhost static server for the Electron desktop shell.
 * Serves the bundled `www/` folder (also works from inside app.asar) on
 * http://localhost:5173 so the existing Google OAuth origin stays valid.
 */
const { createServer } = require('node:http');
const { createReadStream, existsSync, statSync } = require('node:fs');
const { extname, join, normalize, resolve, sep } = require('node:path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.gz': 'application/gzip',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
};

function createStaticServer(rootDir) {
  const root = resolve(rootDir);

  return createServer((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Method not allowed');
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(
        new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname,
      );
    } catch {
      response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Bad request');
      return;
    }

    if (pathname.endsWith('/')) pathname += 'index.html';
    if (pathname === '/favicon.ico') pathname = '/favicon.svg';
    const filePath = normalize(join(root, pathname));

    // Never allow a request to escape the bundled www folder.
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Forbidden');
      return;
    }

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const stats = statSync(filePath);
    const contentType = MIME_TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream';
    response.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });

    if (request.method === 'HEAD') {
      response.end();
      return;
    }

    const stream = createReadStream(filePath);
    stream.on('error', () => {
      if (!response.headersSent) response.writeHead(500);
      response.end();
    });
    stream.pipe(response);
  });
}

function listen(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.removeListener('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });
}

function probeBypassDevServer(port) {
  return new Promise((resolve) => {
    const request = require('node:http').get(
      { host: '127.0.0.1', port, path: '/index.html', timeout: 900 },
      (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          resolve(false);
          return;
        }
        let body = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          if (body.length < 80000) body += chunk;
        });
        response.on('end', () => {
          resolve(body.includes('Bypass Document') && body.includes('./js/main.js'));
        });
      },
    );
    request.on('timeout', () => {
      request.destroy();
      resolve(false);
    });
    request.on('error', () => resolve(false));
  });
}

/**
 * Starts the bundled static server, preferring port 5173 because that origin is
 * already authorized for Google sign-in. If another Bypass dev server is running
 * there, it is reused; otherwise nearby ports are tried.
 */
async function startStaticServer({ rootDir, preferredPort = 5173, fallbackTries = 20 }) {
  const ports = [preferredPort];
  for (let offset = 1; offset <= fallbackTries; offset += 1) ports.push(preferredPort + offset);

  for (const port of ports) {
    const server = createStaticServer(rootDir);
    try {
      await listen(server, port);
      return {
        url: `http://localhost:${port}/index.html`,
        port,
        owned: true,
        close: () =>
          new Promise((resolve) => {
            try {
              server.close(() => resolve());
              server.closeAllConnections?.();
            } catch {
              resolve();
            }
          }),
      };
    } catch (error) {
      if (!error || error.code !== 'EADDRINUSE') throw error;
      if (port === preferredPort && (await probeBypassDevServer(port))) {
        return {
          url: `http://localhost:${port}/index.html`,
          port,
          owned: false,
          close: async () => {},
        };
      }
    }
  }

  // Last resort: let the OS choose any free loopback port.
  const server = createStaticServer(rootDir);
  await listen(server, 0);
  const { port } = server.address();
  return {
    url: `http://localhost:${port}/index.html`,
    port,
    owned: true,
    close: () =>
      new Promise((resolve) => {
        try {
          server.close(() => resolve());
          server.closeAllConnections?.();
        } catch {
          resolve();
        }
      }),
  };
}

module.exports = { createStaticServer, startStaticServer };
