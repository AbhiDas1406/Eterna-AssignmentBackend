import { describe, it, expect, vi } from 'vitest';
import { MockDexRouter } from '../src/services/dexRouter';

describe('MockDexRouter', () => {
    const router = new MockDexRouter();

    it('should return a Raydium quote', async () => {
        const quote = await router.getRaydiumQuote('SOL', 'USDC', 1);
        expect(quote.dex).toBe('RAYDIUM');
        expect(quote.price).toBeGreaterThan(0);
    });

    it('should return a Meteora quote', async () => {
        const quote = await router.getMeteoraQuote('SOL', 'USDC', 1);
        expect(quote.dex).toBe('METEORA');
        expect(quote.price).toBeGreaterThan(0);
    });

    it('should select the best quote', async () => {
        const quote = await router.getBestQuote('SOL', 'USDC', 1);
        expect(['RAYDIUM', 'METEORA']).toContain(quote.dex);
    });

    it('should execute swap', async () => {
        const result = await router.executeSwap('RAYDIUM', {
            type: 'MARKET',
            side: 'BUY',
            tokenIn: 'SOL',
            tokenOut: 'USDC',
            amount: 1
        });
        expect(result.txHash).toBeDefined();
        expect(result.executedPrice).toBeGreaterThan(0);
    });
});
