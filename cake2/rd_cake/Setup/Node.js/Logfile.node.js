//NodeJS.22
const http = require('http');
const { spawn } = require('child_process');
const { Server } = require('socket.io');
const mysql = require('mysql2/promise');

// ___ Configuration ____
// Using environment variables with fallback to default values
const LOG_FILE = process.env.LOG_FILE || "/var/log/freeradius/radius.log";
const WSPORT = process.env.WSPORT || 8000;
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_NAME = process.env.DB_NAME || "dbname";
const DB_USER = process.env.DB_USER || "dbuser";
const DB_PASS = process.env.DB_PASS || "dbpassword";


const dbConfig = {
    host: DB_HOST,
    user: DB_NAME,
    password: DB_PASS,
    database: DB_NAME
};

// ___ Server Creation ____
const server = http.createServer();
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust according to your security needs
    }
});

// ___ Authorization Middleware (Replaces old io.configure) ____
io.use(async (socket, next) => {
    const token = socket.handshake.query.token;

    if (!token) {
        console.error('Auth error: No token provided');
        return next(new Error('Authentication error: Token missing'));
    }

    let connection;
    try {
        // Create connection for each auth attempt
        connection = await mysql.createConnection(dbConfig);
        
        const [rows] = await connection.execute(
            'SELECT count(username) AS count FROM users WHERE username = ? AND token = ?',
            ['root', token]
        );

        if (rows[0].count === 1) {
            next(); // Authorization successful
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

    // Start tailing the log file
    // -F is recommended as it handles log rotation better than -f
    const tail = spawn("tail", ["-F", LOG_FILE]);

    tail.stdout.on("data", (data) => {
        const message = data.toString('utf-8');
        console.log(`Sending: ${message.trim()}`);
        socket.send(message); // Sends a 'message' event
    });

    tail.stderr.on("data", (data) => {
        console.error(`Tail error: ${data}`);
    });

    // Clean up: kill the tail process when client disconnects to prevent memory leaks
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
server.listen(WSPORT, '0.0.0.0', () => {
    console.log(`🚀 Server up and running on port ${WSPORT}`);
    console.log(`📖 Watching log file: ${LOG_FILE}`);
    console.log(`🗄️  Database host: ${DB_HOST}`);
});
