
const amqp = require("amqplib");

let connection;
let channel;

const QUEUE_NAME = "booking.confirmed";
const RETRY_QUEUE = "booking.confirmed.retry";
const DLQ_QUEUE = "booking.confirmed.dlq";

const connectRabbitMQ = async () => {
    try {
        const rabbitmqUrl =
            process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672";

        connection = await amqp.connect(rabbitmqUrl);
        channel = await connection.createConfirmChannel();

        // Main Queue
        await channel.assertQueue(QUEUE_NAME, {
            durable: true,
        });

        // Retry Queue: messages return to the main queue after 10 seconds
        await channel.assertQueue(RETRY_QUEUE, {
            durable: true,
            arguments: {
                "x-message-ttl": 10000,
                "x-dead-letter-exchange": "",
                "x-dead-letter-routing-key": QUEUE_NAME,
            },
        });

        // Dead Letter Queue: stores messages that exceed retry limit
        await channel.assertQueue(DLQ_QUEUE, {
            durable: true,
        });

        console.log("RabbitMQ connection established successfully.");
        console.log("Main, Retry and Dead Letter Queues configured.");

        return channel;

    } catch (error) {
        console.error("RabbitMQ connection error:", error.message);
        throw error;
    }
};

const getChannel = () => channel;

module.exports = {
    connectRabbitMQ,
    getChannel,
};
