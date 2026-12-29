import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const MIME_TYPES: Record<string, string> = {
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
};

const ROOT_ASSET_FILES: Record<string, string> = {
  '/favicon.ico': 'assets/icon/favicon.ico',
  '/favicon.png': 'assets/icon/favicon.png',
  '/favicon-16x16.png': 'assets/icon/favicon-16x16.png',
  '/favicon-32x32.png': 'assets/icon/favicon-32x32.png',
  '/apple-touch-icon.png': 'assets/icon/apple-touch-icon.png',
  '/Manual_Book_MEOWMORIES.pdf': 'assets/menu/docs/Manual_Book_MEOWMORIES.pdf',
  '/Script_Presentasi_MEOWMORIES.pdf': 'assets/menu/docs/Script_Presentasi_MEOWMORIES.pdf',
};

function serveStaticFile(
  filePath: string,
  req: { method?: string; headers: Record<string, string | string[] | undefined> },
  res: {
    statusCode: number;
    setHeader: (name: string, value: string | number) => void;
    end: (data?: unknown) => void;
  },
): boolean {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return false;
  }
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : undefined;

  res.setHeader('Content-Type', contentType);
  res.setHeader('Accept-Ranges', 'bytes');

  if (rangeHeader && /^bytes=\d*-\d*$/.test(rangeHeader)) {
    const [startStr, endStr] = rangeHeader.replace('bytes=', '').split('-');
    const start = startStr ? parseInt(startStr, 10) : 0;
    const end = endStr ? Math.min(parseInt(endStr, 10), stat.size - 1) : stat.size - 1;
    if (start >= 0 && start <= end && end < stat.size) {
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', end - start + 1);
      if (req.method === 'HEAD') {
        res.end();
        return true;
      }
      fs.createReadStream(filePath, { start, end }).pipe(res as unknown as NodeJS.WritableStream);
      return true;
    }
  }

  res.statusCode = 200;
  res.setHeader('Content-Length', stat.size);
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  fs.createReadStream(filePath).pipe(res as unknown as NodeJS.WritableStream);
  return true;
}

export default defineConfig(() => {
  const rootDir = path.resolve(__dirname);
  const allowedStaticDirs = ['assets/icon', 'assets/logo', 'assets/menu'].map((dir) =>
    path.resolve(rootDir, dir),
  );

  return {
    publicDir: false,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'serve-and-copy-organized-assets',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawUrl = (req.url || '').split('?')[0];
            if (!rawUrl || (req.method !== 'GET' && req.method !== 'HEAD')) {
              return next();
            }

            let pathname: string;
            try {
              pathname = decodeURIComponent(rawUrl);
            } catch {
              return next();
            }

            const mappedRootFile = ROOT_ASSET_FILES[pathname];
            if (mappedRootFile) {
              const target = path.resolve(rootDir, mappedRootFile);
              if (serveStaticFile(target, req, res)) {
                return;
              }
            }

            if (
              pathname.startsWith('/assets/icon/') ||
              pathname.startsWith('/assets/logo/') ||
              pathname.startsWith('/assets/menu/')
            ) {
              const target = path.resolve(rootDir, '.' + pathname);
              const isAllowed = allowedStaticDirs.some((dir) =>
                target.startsWith(dir + path.sep),
              );
              if (isAllowed && serveStaticFile(target, req, res)) {
                return;
              }
            }

            return next();
          });
        },
        apply: undefined,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          for (const relDir of ['assets/icon', 'assets/logo', 'assets/menu']) {
            const from = path.resolve(rootDir, relDir);
            const to = path.resolve(distDir, relDir);
            if (fs.existsSync(from)) {
              fs.cpSync(from, to, { recursive: true, force: true });
            }
          }
          for (const [urlPath, relFile] of Object.entries(ROOT_ASSET_FILES)) {
            const from = path.resolve(rootDir, relFile);
            const to = path.resolve(distDir, '.' + urlPath);
            if (fs.existsSync(from)) {
              fs.copyFileSync(from, to);
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
