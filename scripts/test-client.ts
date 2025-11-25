import WebSocket from 'ws';
import axios from 'axios';

async function run() {
    try {
        console.log('Submitting order...');
        const response = await axios.post('http://localhost:3000/api/orders/execute', {
            type: 'MARKET',
            side: 'BUY',
            tokenIn: 'SOL',
            tokenOut: 'USDC',
            amount: 1.5
        });

        const { orderId } = response.data;
        console.log(`Order submitted. ID: ${orderId}`);

        const ws = new WebSocket(`ws://localhost:3000/api/orders/${orderId}/ws`);

        ws.on('open', () => {
            console.log('WebSocket connected');
        });

        ws.on('message', (data) => {
            console.log('Received update:', data.toString());
            const message = JSON.parse(data.toString());
            if (message.status === 'CONFIRMED' || message.status === 'FAILED') {
                ws.close();
                process.exit(0);
            }
        });

        ws.on('error', (err) => {
            console.error('WebSocket error:', err);
        });

    } catch (error) {
        console.error('Error:', error);
    }
}

run();
