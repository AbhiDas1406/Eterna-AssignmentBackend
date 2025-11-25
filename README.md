# Order Execution Engine

A high-performance order execution engine for Solana DEXs (Raydium & Meteora) with real-time WebSocket updates.

## Features

- **Order Types**: Market Orders (Immediate execution).
- **DEX Routing**: Smart routing between Raydium and Meteora for best price execution.
- **Real-time Updates**: WebSocket streaming of order status (Pending -> Routing -> Building -> Submitted -> Confirmed).
- **Queue Management**: BullMQ + Redis for handling concurrent orders with exponential backoff.
- **Robust Architecture**: Node.js, Fastify, TypeScript, PostgreSQL.

## Architecture Decisions

### Why Market Order?
I chose to implement **Market Orders** as the primary order type because it demonstrates the core value proposition of a DEX router: immediate execution at the best available price. It requires real-time price comparison and efficient execution, which are critical for a trading engine.

### Extending to Other Order Types
- **Limit Orders**: Can be implemented by adding a "watcher" service that monitors prices and triggers the execution flow when the target price is reached.
- **Sniper Orders**: Can be implemented by listening to "New Pool Created" events on-chain and triggering execution immediately.

### Tech Stack
- **Fastify**: Chosen for its low overhead and built-in WebSocket support.
- **BullMQ**: Provides robust queue management with retry logic and concurrency control.
- **Prisma**: Type-safe database access.

## Setup Instructions

### Prerequisites
- Docker & Docker Compose
- Node.js (v18+)

### Installation

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd order-execution-engine
   ```

2. Start infrastructure (Postgres + Redis):
   ```bash
   docker-compose up -d
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Initialize Database:
   ```bash
   npx prisma migrate dev --name init
   ```

5. Start the server:
   ```bash
   npm run dev
   ```

## API Documentation

### Execute Order
- **Endpoint**: `POST /api/orders/execute`
- **Body**:
  ```json
  {
    "type": "MARKET",
    "side": "BUY",
    "tokenIn": "SOL",
    "tokenOut": "USDC",
    "amount": 1.5
  }
  ```
- **Response**:
  ```json
  {
    "orderId": "uuid",
    "status": "PENDING"
  }
  ```

### WebSocket Updates
- **URL**: `ws://localhost:3000/api/orders/:orderId/ws`
- **Messages**:
  - `{"status": "routing"}`
  - `{"status": "building", "dex": "RAYDIUM", "price": 102.5}`
  - `{"status": "submitted"}`
  - `{"status": "confirmed", "txHash": "...", "price": 102.5}`

## Testing

### Automated Tests
Run the full test suite (12 tests covering Router, Queue, Validation, and Integration):
```bash
npm test
```

### Manual Testing Script
Run the included test client to simulate a full order lifecycle:
```bash
npx ts-node scripts/test-client.ts
```

### Postman Collection
A Postman collection is included in the repository as `postman_collection.json`. Import it into Postman to test the API endpoints manually.

## Deployment

This application is container-ready. To deploy:
1. Set `DATABASE_URL` and `REDIS_HOST` environment variables.
2. Build the Docker image (Dockerfile not included but standard Node.js Dockerfile applies).
3. Deploy to any container platform (DigitalOcean, AWS ECS, Railway, etc.).

## Transaction Proof
Since this is a mock implementation, transaction hashes are generated randomly. In a real-world scenario, you can verify transactions on [Solana Explorer](https://explorer.solana.com/?cluster=devnet).

Example Log Output:
```
WebSocket connected for order: 871a8908-3687-401c-845c-b016157f6cdc
Wrapping SOL to wSOL for trading...
Routing Decision:
  - Raydium Price: 101.21
  - Meteora Price: 97.61
  - Best Venue: RAYDIUM (Higher is better for output)
Job processed. Status: CONFIRMED. TxHash: tx_x8s9d...
```
