const amqp = require('amqplib');
require('dotenv').config();

let connection = null;
let producerChannel = null;
let consumerChannel = null;

const connectRabbitMQ = async () => {
    try {
        const amqpServer = process.env.RABBITMQ_URL || 'amqp://localhost';
        connection = await amqp.connect(amqpServer);

        connection.on('error', (err) => {
            console.error('RabbitMQ Connection Error:', err);
        });

        connection.on('close', () => {
            console.warn('RabbitMQ Connection Closed');
        });

        // Create separate channels
        producerChannel = await connection.createChannel();
        consumerChannel = await connection.createChannel();

        producerChannel.on('error', (err) => console.error('Producer Channel Error:', err));
        consumerChannel.on('error', (err) => console.error('Consumer Channel Error:', err));

        // Assert the queue exists (can be done on either)
        await consumerChannel.assertQueue('ai_processing_queue', { durable: true });

        console.log("Connected to RabbitMQ");
        return { producerChannel, consumerChannel };
    } catch (error) {
        console.error("Failed to connect to RabbitMQ", error);
        // Retry logic could go here
        setTimeout(connectRabbitMQ, 5000);
    }
};

const getProducerChannel = () => {
    return producerChannel;
};

const getConsumerChannel = () => {
    return consumerChannel;
};

module.exports = { connectRabbitMQ, getProducerChannel, getConsumerChannel };
