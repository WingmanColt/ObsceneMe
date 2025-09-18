import 'zone.js/node';
import express from 'express';
import { join } from 'path';
import { AppServerModule, renderModule } from './main.server';
import { readFileSync } from 'fs';

const app = express();
const PORT = process.env.PORT || 4000;
const DIST_FOLDER = join(process.cwd(), 'dist/browser'); // path to your browser build

// Serve static files
app.get('*.*', express.static(DIST_FOLDER, {
  maxAge: '1y'
}));

// Universal route handler
app.get('*', async (req, res) => {
  const indexHtml = readFileSync(join(DIST_FOLDER, 'index.html'), 'utf-8');

  try {
    const html = await renderModule(AppServerModule, {
      document: indexHtml,
      url: req.url
    });
    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
});

app.listen(PORT, () => {
  console.log(`Node server listening on http://localhost:${PORT}`);
});
