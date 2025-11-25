import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createOrder } from '../src/controllers/orderController';
import { prisma } from '../src/config/db';
import { orderQueue } from '../src/services/orderQueue';

// Mock dependencies
vi.mock('../src/config/db', () => ({
    prisma: {
        order: {
            create: vi.fn()
        }
    }
}));

vi.mock('../src/services/orderQueue', () => ({
    orderQueue: {
        add: vi.fn()
    }
}));

describe('Integration: Order Flow', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should create order and add to queue', async () => {
        const req = {
            body: {
                type: 'MARKET',
                side: 'BUY',
                tokenIn: 'SOL',
                tokenOut: 'USDC',
                amount: 1.5
            }
        } as any;

        const reply = {
            send: vi.fn(),
            status: vi.fn().mockReturnThis()
        } as any;

        // Mock Prisma response
        (prisma.order.create as any).mockResolvedValue({
            id: 'order-123',
            status: 'PENDING'
        });

        await createOrder(req, reply);

        expect(prisma.order.create).toHaveBeenCalled();
        expect(orderQueue.add).toHaveBeenCalledWith('process-order', expect.objectContaining({
            orderId: 'order-123'
        }), expect.any(Object));
        expect(reply.send).toHaveBeenCalledWith({ orderId: 'order-123', status: 'PENDING' });
    });

    it('should handle invalid input', async () => {
        const req = {
            body: {
                type: 'INVALID', // Invalid type
            }
        } as any;

        const reply = {
            send: vi.fn(),
            status: vi.fn().mockReturnThis()
        } as any;

        await createOrder(req, reply);

        expect(reply.status).toHaveBeenCalledWith(400);
        expect(prisma.order.create).not.toHaveBeenCalled();
    });
});
