export type ChargerStatus = 'Available' | 'Charging' | 'Faulted' | 'Unavailable';

export interface ChargerState {
    status: ChargerStatus;
    lastHeartbeat: Date;
    transactionId?: number;
}

export const chargers = new Map<string, ChargerState>();
