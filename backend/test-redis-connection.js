const redis = require('redis');
require('dotenv').config();

// Debug: Print the URL (masking password)
const redisUrl = process.env.REDIS_URL || '';
const maskedUrl = redisUrl.replace(/:([^:@]+)@/, ':****@');
console.log('Attempting to connect to:', maskedUrl);

const client = redis.createClient({
    url: redisUrl,
    socket: {
        tls: redisUrl.startsWith('rediss://'),
        rejectUnauthorized: false,
        family: 4 // Force IPv4
    }
});

client.on('error', (err) => console.error('Redis Client Error:', err));

(async () => {
    try {
        await client.connect();
        console.log('SUCCESS: Connected to Redis!');

        console.log('Testing Set/Get...');
        await client.set('test_key', 'Upstash Redis working!');
        const value = await client.get('test_key');
        console.log('Value retrieved:', value);

        await client.disconnect();
        console.log('Done.');
        process.exit(0);
    } catch (err) {
        console.error('FATAL: Failed to connect:', err);
        process.exit(1);
    }
})();
