import http from 'http';
import app from './app';
import { OcppServer } from './ocpp/ocppServer';
import { FrontendSocket } from './websocket/frontendSocket';

const PORT = 3000;
const OCPP_PORT = 9220;
const FRONTEND_WS_PORT = 3001;

const server = http.createServer(app);

// Initialize OCPP Server
new OcppServer(OCPP_PORT);

// Initialize Frontend WebSocket
new FrontendSocket(FRONTEND_WS_PORT);

server.listen(PORT, () => {
    console.log(`REST API running on http://localhost:${PORT}`);
    console.log(`Frontend WebSocket running on ws://localhost:${FRONTEND_WS_PORT}`);
    console.log(`OCPP Server running on ws://localhost:${OCPP_PORT}`);
});
