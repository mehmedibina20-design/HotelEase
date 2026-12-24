
const { Op } = require("sequelize");
const { OutboxEvent } = require("../models");
const { getChannel } = require("../config/rabbitmq");

const QUEUE_NAME = "booking.confirmed";

let isPublishing = false;

const publishPendingEvents = async () => {
    if (isPublishing) {
        return;
    }

    isPublishing = true;

    try {
        const transaction = await OutboxEvent.sequelize.transaction();

        let events;

        try {
            // Retry events that have been processing for more than 5 minutes
            const retryBefore = new Date(Date.now() - 5 * 60 * 1000);

            events = await OutboxEvent.findAll({
                where: {
                    [Op.or]: [
                        { status: "pending" },
                        {
                            status: "processing",
                            updatedAt: {
                                [Op.lt]: retryBefore,
                            },
                        },
                    ],
                },
                order: [["id", "ASC"]],
                limit: 10,
                transaction,
                lock: transaction.LOCK.UPDATE,
                skipLocked: true,
            });

            for (const event of events) {
                event.status = "processing";
                event.attempts += 1;

                await event.save({ transaction });
            }

            await transaction.commit();
        } catch (error) {
            if (!transaction.finished) {
                await transaction.rollback();
            }

            throw error;
        }

        if (events.length === 0) {
            return;
        }

        const channel = getChannel();

        if (!channel) {
            throw new Error("RabbitMQ channel is not available");
        }

        await channel.assertQueue(QUEUE_NAME, {
            durable: true,
        });

        for (const event of events) {
            try {
                const message = {
                    eventId: event.eventId,
                    eventType: event.eventType,
                    ...event.payload,
                };

                channel.sendToQueue(
                    QUEUE_NAME,
                    Buffer.from(JSON.stringify(message)),
                    {
                        persistent: true,
                        contentType: "application/json",
                        messageId: event.eventId,
                    }
                );

                await channel.waitForConfirms();

                event.status = "published";
                event.publishedAt = new Date();
                event.lastError = null;

                await event.save();

                console.log(
                    `Outbox event published: ${event.eventId}`
                );
            } catch (error) {
                event.status = "pending";
                event.lastError = error.message;

                await event.save();

                console.error(
                    `Failed to publish event ${event.eventId}:`,
                    error.message
                );
            }
        }
    } catch (error) {
        console.error("Outbox Publisher error:", error.message);
    } finally {
        isPublishing = false;
    }
};

module.exports = {
    publishPendingEvents,
};
