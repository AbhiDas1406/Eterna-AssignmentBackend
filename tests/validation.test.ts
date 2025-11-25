import { describe, it, expect } from 'vitest';
import { orderSchema } from '../src/controllers/orderController';

describe('Order Validation', () => {
    it('should validate a correct market order', () => {
        const validOrder = {
            type: 'MARKET',
            side: 'BUY',
            tokenIn: 'SOL',
            tokenOut: 'USDC',
            amount: 1.5
        };
        const result = orderSchema.safeParse(validOrder);
        expect(result.success).toBe(true);
    });

    it('should fail if amount is negative', () => {
        const invalidOrder = {
            type: 'MARKET',
            side: 'BUY',
            tokenIn: 'SOL',
            tokenOut: 'USDC',
            amount: -1
        };
        const result = orderSchema.safeParse(invalidOrder);
        expect(result.success).toBe(false);
    });

    it('should fail if type is invalid', () => {
        const invalidOrder = {
            type: 'INVALID',
            side: 'BUY',
            tokenIn: 'SOL',
            tokenOut: 'USDC',
            amount: 1
        };
        const result = orderSchema.safeParse(invalidOrder);
        expect(result.success).toBe(false);
    });

    it('should fail if side is invalid', () => {
        const invalidOrder = {
            type: 'MARKET',
            side: 'HOLD',
            tokenIn: 'SOL',
            tokenOut: 'USDC',
            amount: 1
        };
        const result = orderSchema.safeParse(invalidOrder);
        expect(result.success).toBe(false);
    });

    it('should fail if tokenIn is missing', () => {
        const invalidOrder = {
            type: 'MARKET',
            side: 'BUY',
            tokenOut: 'USDC',
            amount: 1
        };
        const result = orderSchema.safeParse(invalidOrder);
        expect(result.success).toBe(false);
    });
});
