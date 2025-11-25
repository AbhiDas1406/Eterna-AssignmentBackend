export interface OrderRequest {
    type: 'MARKET' | 'LIMIT' | 'SNIPER';
    side: 'BUY' | 'SELL';
    tokenIn: string;
    tokenOut: string;
    amount: number;
}

export interface Quote {
    dex: 'RAYDIUM' | 'METEORA';
    price: number;
    fee: number;
}

export interface ExecutionResult {
    txHash: string;
    executedPrice: number;
}
