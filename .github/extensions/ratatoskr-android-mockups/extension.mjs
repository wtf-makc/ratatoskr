import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { CanvasError, createCanvas, joinSession } from '@github/copilot-sdk/extension';
import declaration from './extension.json' with { type: 'json' };

const dir = fileURLToPath(new URL('.', import.meta.url));
const live = new Map();
const validScreens = new Set(['simple', 'servers', 'client', 'server', 'status']);

const screens = [
  { id: 'simple', title: 'Простой режим', subtitle: 'Главный экран и подключение' },
  { id: 'servers', title: 'Серверы и ключи', subtitle: 'QR, ключи и запрос доступа' },
  { id: 'client', title: 'Клиент', subtitle: 'Экспертный режим' },
  { id: 'server', title: 'Сервер выхода', subtitle: 'Ключи и ограничения' },
  { id: 'status', title: 'Статус', subtitle: 'Узел, пиры и тест скорости' },
];

async function startServer(instanceId) {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  const js = await readFile(new URL('./canvas.js', import.meta.url), 'utf8');

  const server = http.createServer((req, res) => {
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method not allowed');
      return;
    }

    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    if (req.url === '/style.css') {
      res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
      res.end(css);
      return;
    }
    if (req.url === '/canvas.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(js);
      return;
    }
    if (req.url === '/api/screens') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ screens, selected: live.get(instanceId)?.screen || 'simple' }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  return { server, url: `http://127.0.0.1:${address.port}/` };
}

const actionHandlers = {
  select_screen: async ({ instanceId, input }) => {
    if (!input?.screen || !validScreens.has(input.screen)) {
      throw new CanvasError('invalid-screen', 'Укажите один из доступных mockup-экранов.');
    }
    const state = live.get(instanceId);
    if (!state) throw new CanvasError('canvas-not-open', 'Сначала откройте canvas.');
    state.screen = input.screen;
    return { selected: input.screen };
  },
  list_screens: async () => ({ screens }),
};

const session = await joinSession({
  canvases: declaration.canvases.map((canvas) => createCanvas({
    ...canvas,
    actions: canvas.actions?.map((action) => ({
      ...action,
      handler: actionHandlers[action.name],
    })),
    open: async ({ instanceId, input }) => {
      const initial = input?.screen || 'simple';
      if (!validScreens.has(initial)) {
        throw new CanvasError('invalid-screen', 'Укажите один из доступных mockup-экранов.');
      }

      let state = live.get(instanceId);
      if (!state) {
        state = { screen: initial };
        live.set(instanceId, state);
        try {
          state = { ...state, ...(await startServer(instanceId)) };
          live.set(instanceId, state);
        } catch (error) {
          live.delete(instanceId);
          throw new CanvasError('server-start-failed', `Не удалось открыть mockup-картинку: ${error.message}`);
        }
      } else {
        state.screen = initial;
      }

      return state.url;
    },
    onClose: async ({ instanceId }) => {
      const state = live.get(instanceId);
      if (state?.server) {
        await new Promise((resolve) => state.server.close(resolve));
      }
      live.delete(instanceId);
    },
  })),
});
