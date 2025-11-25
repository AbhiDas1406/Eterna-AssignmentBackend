import { FastifyInstance } from 'fastify';
import { createOrder } from '../controllers/orderController';
import { activeConnections } from '../services/orderQueue';
import { prisma } from '../config/db';
import WebSocket from 'ws';

interface SocketStream {
    socket: WebSocket;
}

export default async function orderRoutes(fastify: FastifyInstance) {
    fastify.post('/orders/execute', createOrder);

    fastify.get('/orders/:orderId/ws', { websocket: true }, async (connection: any, req) => {
        const { orderId } = req.params as { orderId: string };

        console.log(`WebSocket connected for order: ${orderId}`);
        activeConnections.set(orderId, connection.socket);

        connection.socket.on('close', () => {
            console.log(`WebSocket disconnected for order: ${orderId}`);
            activeConnections.delete(orderId);
        });

        // Send initial status
        try {
            const order = await prisma.order.findUnique({ where: { id: orderId } });
            if (order) {
                connection.socket.send(JSON.stringify({
                    status: order.status,
                    txHash: order.txHash,
                    price: order.price,
                    error: order.error
                }));
            } else {
                connection.socket.send(JSON.stringify({ error: 'Order not found' }));
            }
        } catch (error) {
            console.error('Error fetching order:', error);
        }
    });
}
