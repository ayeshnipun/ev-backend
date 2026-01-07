import { chargers, ChargerStatus } from '../models/ChargerState';
import { FrontendSocket } from '../websocket/frontendSocket';

export class OcppHandlers {
    static handleBootNotification(chargerId: string, payload: any) {
        console.log(`[OCPP] BootNotification from ${chargerId}`, payload);
        const status: ChargerStatus = 'Available';
        chargers.set(chargerId, { status, lastHeartbeat: new Date() });
        FrontendSocket.broadcast({ type: 'CHARGER_UPDATED', payload: { chargerId, status } });

        return {
            status: 'Accepted',
            currentTime: new Date().toISOString(),
            interval: 300
        };
    }

    static handleHeartbeat(chargerId: string, payload: any) {
        console.log(`[OCPP] Heartbeat from ${chargerId}`);
        const charger = chargers.get(chargerId);
        if (charger) {
            charger.lastHeartbeat = new Date();
            chargers.set(chargerId, charger);
        }
        return { currentTime: new Date().toISOString() };
    }

    static handleStatusNotification(chargerId: string, payload: any) {
        console.log(`[OCPP] StatusNotification from ${chargerId}`, payload);
        // Map OCPP status to our internal simplified status
        let status: ChargerStatus = 'Available';
        if (payload.status === 'Charging') status = 'Charging';
        else if (payload.status === 'Faulted') status = 'Faulted';
        else if (payload.status === 'Unavailable') status = 'Unavailable';
        else status = 'Available'; // Default for Preparing, suspended, etc for this simple demo

        const charger = chargers.get(chargerId);
        if (charger) {
            charger.status = status;
            chargers.set(chargerId, charger);
            FrontendSocket.broadcast({ type: 'CHARGER_UPDATED', payload: { chargerId, status } });
        }
        return {};
    }

    static handleStartTransaction(chargerId: string, payload: any) {
        console.log(`[OCPP] StartTransaction from ${chargerId}`, payload);
        const charger = chargers.get(chargerId);
        if (charger) {
            charger.status = 'Charging';
            charger.transactionId = Math.floor(Math.random() * 10000); // Mock transaction ID
            chargers.set(chargerId, charger);
            FrontendSocket.broadcast({ type: 'CHARGER_UPDATED', payload: { chargerId, status: 'Charging' } });
        }
        return {
            transactionId: charger?.transactionId || 1,
            idTagInfo: { status: 'Accepted' }
        };
    }

    static handleStopTransaction(chargerId: string, payload: any) {
        console.log(`[OCPP] StopTransaction from ${chargerId}`, payload);
        const charger = chargers.get(chargerId);
        if (charger) {
            charger.status = 'Available';
            charger.transactionId = undefined;
            chargers.set(chargerId, charger);
            FrontendSocket.broadcast({ type: 'CHARGER_UPDATED', payload: { chargerId, status: 'Available' } });
        }
        return { idTagInfo: { status: 'Accepted' } };
    }
}
