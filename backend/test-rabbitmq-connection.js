const amqp = require('amqplib');
require('dotenv').config();

const url = process.env.RABBITMQ_URL;
console.log('Connecting to RabbitMQ at:', url.replace(/:([^:@]+)@/, ':****@'));

(async () => {
    try {
        const conn = await amqp.connect(url);
        console.log('SUCCESS: Connected to RabbitMQ!');
        await conn.close();
        process.exit(0);
    } catch (err) {
        console.error('FATAL: Failed to connect to RabbitMQ:', err);
        process.exit(1);
    }
})();
