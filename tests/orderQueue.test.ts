import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Queue } from 'bullmq';

// Mock BullMQ
vi.mock('bullmq', () => {
    return {
        Queue: vi.fn().mockImplementation(() => ({
            add: vi.fn().mockResolvedValue({ id: 'job-123' })
        })),
        Worker: vi.fn(),
    };
});

describe('Order Queue', () => {
    let queue: any;

    beforeEach(() => {
        queue = new Queue('test-queue');
    });

    it('should add job to queue', async () => {
        const job = await queue.add('process-order', { orderId: '123' });
        expect(job.id).toBe('job-123');
        expect(queue.add).toHaveBeenCalledWith('process-order', { orderId: '123' });
    });
});
