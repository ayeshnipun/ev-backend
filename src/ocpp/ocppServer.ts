import { WebSocket, WebSocketServer } from 'ws';
import { OcppHandlers } from './ocppHandlers';

export class OcppServer {
    public static clients = new Map<string, WebSocket>();

    constructor(port: number) {
        const wss = new WebSocketServer({ port });
        console.log(`OCPP Server running on ws://localhost:${port}`);

        wss.on('connection', (ws, req) => {
            const chargerId = req.url?.substring(1);
            if (!chargerId) {
                ws.close();
                return;
            }

            console.log(`Charger connected: ${chargerId}`);
            OcppServer.clients.set(chargerId, ws);

            ws.on('message', (message) => {
                try {
                    const msgString = message.toString();
                    console.log(`Received from ${chargerId}:`, msgString);
                    const [msgType, msgId, action, payload] = JSON.parse(msgString);

                    // TYPE 2: CALL
                    if (msgType === 2) {
                        this.handleCall(ws, chargerId, msgId, action, payload);
                    }
                } catch (e) {
                    console.error('Error processing message', e);
                }
            });

            ws.on('close', () => {
                console.log(`Charger disconnected: ${chargerId}`);
                OcppServer.clients.delete(chargerId);
            });
        });
    }

    private handleCall(ws: WebSocket, chargerId: string, msgId: string, action: string, payload: any) {
        let responsePayload = {};

        switch (action) {
            case 'BootNotification':
                responsePayload = OcppHandlers.handleBootNotification(chargerId, payload);
                break;
            case 'Heartbeat':
                responsePayload = OcppHandlers.handleHeartbeat(chargerId, payload);
                break;
            case 'StatusNotification':
                responsePayload = OcppHandlers.handleStatusNotification(chargerId, payload);
                break;
            case 'StartTransaction':
                responsePayload = OcppHandlers.handleStartTransaction(chargerId, payload);
                break;
            case 'StopTransaction':
                responsePayload = OcppHandlers.handleStopTransaction(chargerId, payload);
                break;
            default:
                console.log(`Unknown action: ${action}`);
        }

        const response = [3, msgId, responsePayload]; // CALLRESULT
        ws.send(JSON.stringify(response));
    }

    public static sendRemoteStart(chargerId: string) {
        const ws = OcppServer.clients.get(chargerId);
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            throw new Error('Charger not connected');
        }

        const msgId = Math.random().toString(36).substring(7);
        const payload = { idTag: 'REMOTE_USER' };
        const command = [2, msgId, 'RemoteStartTransaction', payload];

        ws.send(JSON.stringify(command));
        console.log(`Sent RemoteStartTransaction to ${chargerId}`);
    }
}
