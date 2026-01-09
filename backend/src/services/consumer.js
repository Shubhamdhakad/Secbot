const { getConsumerChannel } = require('../config/rabbitmq');
const redisClient = require('../config/redis');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

const queueName = 'ai_processing_queue';

/**
 * Generates the same cache key as the producer.
 */
const generateCacheKey = (input) => {
    return `ai_response:${crypto.createHash('sha256').update(input).digest('hex')}`;
};

const consumeQueue = async () => {
    const channel = getConsumerChannel();
    if (!channel) {
        console.error('RabbitMQ channel not available for consumer');
        return;
    }

    console.log(`Waiting for messages in ${queueName}...`);

    channel.consume(queueName, async (msg) => {
        if (msg !== null) {
            const content = JSON.parse(msg.content.toString());
            const { input } = content;
            const { replyTo, correlationId } = msg.properties;

            console.log(`Processing task provided via RPC`);

            try {
                // Call AI API
                const aiApiUrl = process.env.AI_API_URL;
                const aiApiKey = process.env.AI_API_KEY;

                // Example payload
                const payload = {
                    "user": input,
                    "agent_id": "6944ee632360272c74ee2995",
                    "thread_id": "5",
                    "response_type": "text",
                    "variables": {}
                };

                const response = await axios.post(aiApiUrl, payload, {
                    headers: {
                        'Content-Type': 'application/json',
                        'pauthkey': aiApiKey
                    }
                });

                const aiData = response.data;

                // Save to Redis (TTL 1 hour = 3600 seconds)
                const cacheKey = generateCacheKey(input);
                await redisClient.set(cacheKey, JSON.stringify(aiData), {
                    EX: 3600
                });

                console.log(`Task processed and cached.`);

                // Reply using RPC if replyTo is present
                if (replyTo && correlationId) {
                    channel.sendToQueue(replyTo, Buffer.from(JSON.stringify(aiData)), {
                        correlationId: correlationId
                    });
                    console.log('Sent reply to RPC queue');
                }

                // Acknowledge message
                channel.ack(msg);

            } catch (error) {
                console.error(`Error processing task:`, error.message);
                // Even on error, we might want to ack to avoid loop, or maybe send error back
                // For simplicity, let's ack. Ideally, send error response to replyTo
                if (replyTo && correlationId) {
                    const errorResponse = { error: 'Failed to process AI request' };
                    channel.sendToQueue(replyTo, Buffer.from(JSON.stringify(errorResponse)), {
                        correlationId: correlationId
                    });
                }
                channel.ack(msg);
            }
        }
    });
};

module.exports = { consumeQueue };
