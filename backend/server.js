import express from 'express';
import cors from 'cors';
import {
    getBalance,
    registrarCuentaLibre,
    registrarCompraInteligente,
    registrarAsientoManual,
    registrarDepreciacion
} from './controllers/contabilidadController.js';
import { chatbotReply } from './controllers/chatbotController.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/balance', (req, res) => res.json(getBalance()));

app.post('/api/transaccion_libre', (req, res) => {
    const { categoria, cuenta, cantidad } = req.body;
    res.json(registrarCuentaLibre(categoria, cuenta, cantidad));
});

app.post('/api/compra_inteligente', (req, res) => {
    const { tipo, ...datos } = req.body;
    res.json(registrarCompraInteligente(tipo, datos));
});

app.post('/api/registrar_asiento_manual', (req, res) => {
    res.json(registrarAsientoManual(req.body));
});

app.post('/api/registrar_depreciacion', (req, res) => {
    res.json(registrarDepreciacion(req.body));
});

// ── Chatbot NIF ──────────────────────────────────────────────────────────────
app.post('/api/chatbot', chatbotReply);

app.listen(5000, () => console.log("🚀 Servidor integral AGAPE en puerto 5000"));