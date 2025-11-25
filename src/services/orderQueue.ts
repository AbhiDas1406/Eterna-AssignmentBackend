import { Queue, Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis';
import { prisma } from '../config/db';
import { dexRouter } from './dexRouter';
import { WebSocket } from 'ws';

export const orderQueue = new Queue('order-queue', { connection: redisConnection });

// Store active websocket connections
export const activeConnections = new Map<string, WebSocket>();

const worker = new Worker('order-queue', async (job: Job) => {
    const { orderId, orderRequest } = job.data;

    const notify = (status: string, data?: any) => {
        const ws = activeConnections.get(orderId);
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ status, ...data }));
        }
    };

    try {
        // Update status to ROUTING
        await prisma.order.update({ where: { id: orderId }, data: { status: 'ROUTING' } });
        notify('routing');

        // Get Best Quote
        const bestQuote = await dexRouter.getBestQuote(orderRequest.tokenIn, orderRequest.tokenOut, orderRequest.amount);

        // Update status to BUILDING
        await prisma.order.update({ where: { id: orderId }, data: { status: 'BUILDING' } });
        notify('building', { dex: bestQuote.dex, price: bestQuote.price });

        // Update status to SUBMITTED
        await prisma.order.update({ where: { id: orderId }, data: { status: 'SUBMITTED' } });
        notify('submitted');

        // Execute Swap
        const result = await dexRouter.executeSwap(bestQuote.dex, orderRequest);

        // Update status to CONFIRMED
        await prisma.order.update({
            where: { id: orderId },
            data: {
                status: 'CONFIRMED',
                txHash: result.txHash,
                price: result.executedPrice
            }
        });
        notify('confirmed', { txHash: result.txHash, price: result.executedPrice });

    } catch (error: any) {
        console.error(`Order ${orderId} failed:`, error);
        await prisma.order.update({
            where: { id: orderId },
            data: { status: 'FAILED', error: error.message }
        });
        notify('failed', { error: error.message });
        throw error; // For BullMQ retry logic
    }
}, {
    connection: redisConnection,
    concurrency: 10, // Process up to 10 concurrent orders
    limiter: {
        max: 100,
        duration: 60000 // 100 orders per minute
    }
});

worker.on('failed', async (job, err) => {
    if (job) {
        console.log(`Job ${job.id} failed with ${err.message}`);
        // If max retries reached, we might want to do something else, but the catch block handles the DB update
    }
});
