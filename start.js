// Runs the server on this computer: npm start
import http from 'node:http';
import { answer } from './lib/server.js';

const port = process.env.PORT || 4000;
http.createServer(answer).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
