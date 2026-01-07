import { Router } from 'express';
import { OcppServer } from '../ocpp/ocppServer';
import { chargers } from '../models/ChargerState';

const router = Router();

router.post('/:id/start', (req, res) => {
    const { id } = req.params;

    if (!OcppServer.clients.has(id)) {
        return res.status(404).json({ error: 'Charger not connected' });
    }

    try {
        OcppServer.sendRemoteStart(id);
        res.json({ message: 'RemoteStartTransaction sent' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', (req, res) => {
    const { id } = req.params;
    const charger = chargers.get(id);
    if (!charger) return res.status(404).json({ error: 'Charger not found' });
    res.json(charger);
});

export const chargerRoutes = router;
