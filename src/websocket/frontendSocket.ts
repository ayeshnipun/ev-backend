import { WebSocket, WebSocketServer } from 'ws';

export class FrontendSocket {
    private static wss: WebSocketServer;

    constructor(port: number) {
        FrontendSocket.wss = new WebSocketServer({ port });
        console.log(`Frontend WebSocket running on ws://localhost:${port}`);

        FrontendSocket.wss.on('connection', (ws) => {
            console.log('Frontend client connected');
            ws.on('close', () => console.log('Frontend client disconnected'));
        });
    }

    static broadcast(message: any) {
        if (!FrontendSocket.wss) return;
        const data = JSON.stringify(message);
        FrontendSocket.wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    }
}
