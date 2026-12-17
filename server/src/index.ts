import path from 'node:path';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const clientDist = path.resolve(import.meta.dirname, '../../client/dist');

createApp({ clientDist }).listen(port, () => {
  console.log(`next-tunes listening on http://localhost:${port}`);
});
