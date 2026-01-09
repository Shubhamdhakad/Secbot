
const express = require('express');
const router = express.Router();
const auth = require('../middlware/auth'); // Import auth middleware if you want to protect it

const { getAiResponse } = require('../controller/AiIntegration');

// POST route to receive input
router.post('/submit', getAiResponse);


module.exports = router;

