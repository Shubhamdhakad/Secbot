const { publishToQueue } = require('../services/producer');
const { v4: uuidv4 } = require('uuid');


const getAiResponse = async (req, res) => {
    const { input } = req.body;

    if (!input) {
        return res.status(400).json({ message: 'Input is required' });
    }

    try {
        const messageData = {
            input,
            timestamp: Date.now()
        };

        // This call will now wait for the response (whether from cache or queue)
        const result = await publishToQueue(messageData);

        return res.status(200).json({
            message: 'AI Response',
            data: result.data,
            source: result.source
        });

    } catch (error) {
        console.error('Error in AiIntegration:', error.message);
        res.status(500).json({
            message: 'Internal Server Error',
            error: error.message
        });
    }
};

module.exports = { getAiResponse };
