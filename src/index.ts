import fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import orderRoutes from './routes/orderRoutes';
import dotenv from 'dotenv';

dotenv.config();

const server = fastify({ logger: true });

server.register(fastifyWebsocket);
server.register(orderRoutes, { prefix: '/api' });

const start = async () => {
    try {
        const port = parseInt(process.env.PORT || '3000');
        await server.listen({ port, host: '0.0.0.0' });
        console.log(`Server listening on port ${port}`);
    } catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};

start();
