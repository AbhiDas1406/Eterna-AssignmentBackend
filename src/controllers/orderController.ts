import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../config/db';
import { orderQueue } from '../services/orderQueue';
import { OrderRequest } from '../types';
import { z } from 'zod';

export const orderSchema = z.object({
    type: z.enum(['MARKET', 'LIMIT', 'SNIPER']),
    side: z.enum(['BUY', 'SELL']),
    tokenIn: z.string(),
    tokenOut: z.string(),
    amount: z.number().positive()
});

export const createOrder = async (req: FastifyRequest, reply: FastifyReply) => {
    try {
        const orderData = orderSchema.parse(req.body);

        const order = await prisma.order.create({
            data: {
                ...orderData,
                status: 'PENDING'
            }
        });

        await orderQueue.add('process-order', {
            orderId: order.id,
            orderRequest: orderData
        }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 1000
            }
        });

        reply.send({ orderId: order.id, status: 'PENDING' });
    } catch (error) {
        reply.status(400).send({ error: 'Invalid order request', details: error });
    }
};
