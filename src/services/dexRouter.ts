import { Quote, ExecutionResult, OrderRequest } from '../types';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class MockDexRouter {
    private basePrice = 100; // Mock base price

    async getRaydiumQuote(tokenIn: string, tokenOut: string, amount: number): Promise<Quote> {
        await sleep(200); // Simulate network delay
        const price = this.basePrice * (0.98 + Math.random() * 0.04);
        return { dex: 'RAYDIUM', price, fee: 0.003 };
    }

    async getMeteoraQuote(tokenIn: string, tokenOut: string, amount: number): Promise<Quote> {
        await sleep(200); // Simulate network delay
        const price = this.basePrice * (0.97 + Math.random() * 0.05);
        return { dex: 'METEORA', price, fee: 0.002 };
    }

    async getBestQuote(tokenIn: string, tokenOut: string, amount: number): Promise<Quote> {
        // Handle Wrapped SOL
        if (tokenIn === 'SOL') {
            console.log('Wrapping SOL to wSOL for trading...');
        }

        const [raydiumQuote, meteoraQuote] = await Promise.all([
            this.getRaydiumQuote(tokenIn, tokenOut, amount),
            this.getMeteoraQuote(tokenIn, tokenOut, amount)
        ]);

        // For BUY orders, lower price is better. For SELL, higher is better.
        // Assuming BUY for simplicity or handling both logic elsewhere.
        // Let's assume we want the best rate (more output for input).
        // If price is tokenOut/tokenIn, higher is better.

        // Just comparing raw price for now as per problem statement "Compares prices"
        // Let's assume price is in USDC per Token. Lower is better for buy.

        console.log(`Routing Decision:
      - Raydium Price: ${raydiumQuote.price}
      - Meteora Price: ${meteoraQuote.price}
      - Best Venue: ${raydiumQuote.price > meteoraQuote.price ? 'RAYDIUM' : 'METEORA'} (Higher is better for output)
    `);

        // Assuming we are BUYING tokenOut with tokenIn.
        // If we are swapping Input -> Output, we want the MAXIMUM Output amount.
        // If price is defined as (Amount In / Amount Out), then Lower is better.
        // If price is defined as (Amount Out / Amount In), then Higher is better.
        // Let's assume Price = Amount of TokenOut per 1 TokenIn. (Higher is better).
        // Wait, in the mock: price = basePrice * variance.
        // If basePrice is 100 USDC per SOL.
        // 1 SOL -> 100 USDC.
        // We want MORE USDC. So HIGHER price is better.

        // Let's correct the logic to "Higher is better" for a swap (getting more output).
        return raydiumQuote.price > meteoraQuote.price ? raydiumQuote : meteoraQuote;
    }

    async executeSwap(dex: string, order: OrderRequest): Promise<ExecutionResult> {
        await sleep(2000 + Math.random() * 1000); // Simulate execution time
        return {
            txHash: 'tx_' + Math.random().toString(36).substring(7),
            executedPrice: this.basePrice // Simplified
        };
    }
}

export const dexRouter = new MockDexRouter();
