require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const initializeChatSocket = require('./src/sockets/chat.socket');

const PORT = process.env.PORT || 5000;

connectDB();

const server = http.createServer(app);

initializeChatSocket(server);

const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`Server running on ${HOST}:${PORT}`);
});
