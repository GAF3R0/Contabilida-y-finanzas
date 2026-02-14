import express from 'express';
import cors from 'cors';
import {
    getBalance,
    registrarCuentaLibre,
    registrarCompraInteligente, // Función unificada
    registrarAnticipo
} from './controllers/contabilidadController.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/balance', (req, res) => res.json(getBalance()));

app.post('/api/transaccion_libre', (req, res) => {
    const { categoria, cuenta, cantidad } = req.body;
    res.json(registrarCuentaLibre(categoria, cuenta, cantidad));
});

// --- RUTA UNIFICADA PARA COMPRAS ---
app.post('/api/compra_inteligente', (req, res) => {
    const { tipo, ...datos } = req.body;
    // 'tipo' será 'CONTADO', 'CREDITO' o 'MIXTA' enviado desde el front
    const nuevoBalance = registrarCompraInteligente(tipo, datos);
    res.json({ balance: nuevoBalance });
});

app.post('/api/anticipo_cliente', (req, res) => {
    const { cantidad } = req.body;
    res.json({ balance: registrarAnticipo(cantidad) });
});

app.listen(5000, () => console.log("🚀 Servidor corregido en http://localhost:5000"));