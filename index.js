require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDatabase = require('./config/db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api', require('./routes/api'));

async function startServer() {
    await connectDatabase();
    return app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

if (require.main === module) {
    startServer().catch(error => {
        console.error('Application startup failed:', error.message);
        process.exitCode = 1;
    });
}

module.exports = { app, startServer };