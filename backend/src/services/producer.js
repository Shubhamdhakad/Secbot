const { getProducerChannel } = require('../config/rabbitmq');
const redisClient = require('../config/redis');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

/**
 * Hashes the input to create a unique cache key.
 * @param {string} input 
 * @returns {string}
 */
const generateCacheKey = (input) => {
    return `ai_response:${crypto.createHash('sha256').update(input).digest('hex')}`;
};

/**
 * Publishes a message to the queue to get response via RPC pattern.
 * @param {object} messageData - { input, timestamp }
 * @returns {Promise<object>} - { source: 'cache'|'queue', data: object }
 */
const publishToQueue = async (messageData) => {
    const { input } = messageData;
    const cacheKey = generateCacheKey(input);

    try {
        // 1. Check Cache
        const cachedResponse = await redisClient.get(cacheKey);

        if (cachedResponse) {
            console.log('Cache Hit for:', input);
            return { source: 'cache', data: JSON.parse(cachedResponse) };
        }

        // 2. Publish to RabbitMQ (RPC Pattern)
        const channel = getProducerChannel();
        if (!channel) {
            throw new Error('RabbitMQ Service Unavailable');
        }

        const queueName = 'ai_processing_queue';
        const correlationId = uuidv4();
        const replyToQueue = await channel.assertQueue('', { exclusive: true });

        return new Promise((resolve, reject) => {
            // Set timeout for response (e.g., 30 seconds)
            const timeout = setTimeout(() => {
                channel.deleteQueue(replyToQueue.queue).catch(() => { });
                reject(new Error('AI Service Timeout'));
            }, 30000);

            // Listen for reply
            channel.consume(replyToQueue.queue, (msg) => {
                if (!msg) return; // Consumer cancelled (e.g. queue deleted)

                if (msg.properties.correlationId === correlationId) {
                    const response = JSON.parse(msg.content.toString());
                    clearTimeout(timeout);
                    resolve({ source: 'queue', data: response });
                    channel.deleteQueue(replyToQueue.queue).catch(() => { });
                }
            }, { noAck: true });

            // Send message
            channel.sendToQueue(queueName, Buffer.from(JSON.stringify(messageData)), {
                correlationId: correlationId,
                replyTo: replyToQueue.queue
            });

            console.log('Message sent to queue (RPC):', correlationId);
        });

    } catch (error) {
        console.error('Error in publishToQueue:', error);
        throw error;
    }
};

module.exports = { publishToQueue, generateCacheKey };
