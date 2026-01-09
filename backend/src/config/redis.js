const redis = require('redis');
require('dotenv').config();

const redisClient = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
        tls: process.env.REDIS_URL && process.env.REDIS_URL.startsWith('rediss://'),
        rejectUnauthorized: false,
        family: 4
    }
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));
redisClient.on('connect', () => console.log('Connected to Redis'));

// Attempt to connect asynchronously
(async () => {
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }
    } catch (err) {
        console.warn('Redis Connection Failed – Caching will be disabled.');
        console.error(err.message);
    }
})();

module.exports = redisClient;
