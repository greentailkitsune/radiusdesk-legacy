require('dotenv').config({ path: require('path').resolve(__dirname, '../.env'), override: true });
//NodeJS.22
const http = require('http');
const https = require('https'); // Added for SSL support
const fs = require('fs');       // Added to read certificate files
const { spawn } = require('child_process');
const { Server } = require('socket.io');
const mysql = require('mysql2/promise');

// ___ Configuration ____
const LOG_FILE = process.env.LOG_FILE || "/var/log/freeradius/radius.log";
const WSPORT_LISTEN = process.env.WSPORT_LISTEN || process.env.WSPORT || 8000;
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "dbuser";
const DB_PASS = process.env.DB_PASS || "dppassword";
const DB_NAME = process.env.DB_NAME || "dbname";

// SSL Settings
const SSL_ENABLED = process.env.SSL === 'true' || process.env.SSL === true;
const SSL_KEY_PATH = process.env.SSL_KEY_PATH || '/etc/ssl/private/server.key';
const SSL_CERT_PATH = process.env.SSL_CERT_PATH || '/etc/ssl/certs/server.crt';

const dbConfig = {
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    database: DB_NAME
};

// ___ Server Creation (HTTP or HTTPS) ____
let server;

if (SSL_ENABLED) {
    try {
        const options = {
            key: fs.readFileSync(SSL_KEY_PATH),
            cert: fs.readFileSync(SSL_CERT_PATH)
        };
        server = https.createServer(options);
        console.log('🔒 SSL is enabled. Starting HTTPS server...');
    } catch (err) {
        console.error('❌ Failed to start HTTPS server. Check certificate paths:', err.message);
        process.exit(1);
    }
} else {
    server = http.createServer();
    console.log('🔓 SSL is disabled. Starting HTTP server...');
}

const io = new Server(server, {
    cors: {
        origin: "*", 
    }
});

// ___ Authorization Middleware ____
io.use(async (socket, next) => {
    const token = socket.handshake.query.token;

    if (!token) {
        console.error('Auth error: No token provided');
        return next(new Error('Authentication error: Token missing'));
    }

    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(
            'SELECT count(username) AS count FROM users WHERE username = ? AND token = ?',
            ['root', token]
        );

        if (rows[0].count === 1) {
            next();
        } else {
            console.warn(`Auth failed for token: ${token}`);
            next(new Error('Authentication error: Invalid token'));
        }
    } catch (err) {
        console.error('Database error during auth:', err);
        next(new Error('Internal server error'));
    } finally {
        if (connection) await connection.end();
    }
});

// ___ Connection Handling ____
io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    const tail = spawn("tail", ["-F", LOG_FILE]);

    tail.stdout.on("data", (data) => {
        const message = data.toString('utf-8');
        socket.send(message); 
    });

    tail.stderr.on("data", (data) => {
        console.error(`Tail error: ${data}`);
    });

    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        tail.kill();
    });

    socket.on('error', (err) => {
        console.error('Socket error:', err);
        tail.kill();
    });
});

// Start the server
server.listen(WSPORT_LISTEN, '0.0.0.0', () => {
    const protocol = SSL_ENABLED ? 'https' : 'http';
    console.log(`🚀 Server up and running at ${protocol}://0.0.0.0:${WSPORT_LISTEN}`);
    console.log(`📖 Watching log file: ${LOG_FILE}`);
    console.log(`🗄️  Database host: ${DB_HOST}`);
});
