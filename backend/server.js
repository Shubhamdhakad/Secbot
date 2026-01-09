const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API is running");
});

const inputRoutes = require('./src/routes/inputRoutes');
const authRoutes = require('./src/routes/authRoutes');
const { connectRabbitMQ } = require('./src/config/rabbitmq');
const { consumeQueue } = require('./src/services/consumer');

app.use('/api/input', inputRoutes);
app.use('/api/auth', authRoutes);

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  // Connect to RabbitMQ
  await connectRabbitMQ();
  // Start Message Consumer
  consumeQueue();
});
