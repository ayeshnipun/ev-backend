import express from 'express';
import cors from 'cors';
import { chargerRoutes } from './api/charger.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/charger', chargerRoutes);

export default app;
