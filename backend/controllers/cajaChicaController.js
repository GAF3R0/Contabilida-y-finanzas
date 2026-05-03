// backend/controllers/cajaChicaController.js
// Controlador MVC: Lógica de negocio de la Caja Chica
// Integrado con el motor contable existente (registrarAsientoManual)

import { cajaChicaEstado } from '../models/cajaChicaModel.js';
import { registrarAsientoManual, getBalance } from './contabilidadController.js';

// ─────────────────────────────────────────────────────────────
// GET /api/caja  → Estado completo de la caja
// ─────────────────────────────────────────────────────────────
export const getCaja = () => ({
  ...cajaChicaEstado,
  totalGastos: cajaChicaEstado.gastos.reduce((s, g) => s + g.monto, 0),
  saldoDisponible:
    cajaChicaEstado.fondoInicial -
    cajaChicaEstado.gastos.reduce((s, g) => s + g.monto, 0),
  totalEfectivoFisico: calcularTotalEfectivo(),
});

// ─────────────────────────────────────────────────────────────
// POST /api/caja/abrir  → Abre la sesión de caja chica
// ─────────────────────────────────────────────────────────────
export const abrirCaja = (datos) => {
  const { empresa, fecha, responsable, contador, sede, periodo, fondoInicial } = datos;

  // Validaciones
  if (!fondoInicial || parseFloat(fondoInicial) <= 0) {
    return { ok: false, error: 'El fondo inicial debe ser mayor a cero.' };
  }
  if (!responsable) {
    return { ok: false, error: 'El nombre del responsable es obligatorio.' };
  }

  // Actualizar estado del modelo
  cajaChicaEstado.abierta      = true;
  cajaChicaEstado.empresa      = empresa || 'AGAPE, S.A. DE C.V.';
  cajaChicaEstado.fecha        = fecha || new Date().toISOString().split('T')[0];
  cajaChicaEstado.responsable  = responsable;
  cajaChicaEstado.contador     = contador || '';
  cajaChicaEstado.sede         = sede || '';
  cajaChicaEstado.periodo      = periodo || '';
  cajaChicaEstado.fondoInicial = parseFloat(fondoInicial);
  cajaChicaEstado.gastos       = [];
  cajaChicaEstado.recuento     = {
    billetes: { 1000: 0, 500: 0, 200: 0, 100: 0, 50: 0, 20: 0 },
    monedas:  { 20: 0, 10: 0, 5: 0, 2: 0, 1: 0, 0.5: 0 },
  };

  // ── Asiento contable automático (Partida Doble) ──────────────
  // CARGO: Caja Chica (aumenta el activo)
  // ABONO: Bancos (disminuye el activo al transferir fondos)
  const asiento = registrarAsientoManual({
    fecha: cajaChicaEstado.fecha,
    glosa: `APERTURA DE CAJA CHICA — ${cajaChicaEstado.empresa}`,
    movimientos: [
      {
        cuenta: 'CAJA CHICA',
        monto:  cajaChicaEstado.fondoInicial,
        tipo:   'CARGO',
      },
      {
        cuenta: 'BANCOS',
        monto:  cajaChicaEstado.fondoInicial,
        tipo:   'ABONO',
      },
    ],
  });

  // Guardar folio del asiento de apertura para referencia en el reporte
  const libroDiario = asiento.balance?.libroDiario || [];
  cajaChicaEstado.folioApertura = libroDiario.length;

  return { ok: true, caja: getCaja(), balance: asiento.balance };
};

// ─────────────────────────────────────────────────────────────
// POST /api/caja/gasto  → Registra un gasto y su asiento
// ─────────────────────────────────────────────────────────────
export const registrarGasto = (datos) => {
  if (!cajaChicaEstado.abierta) {
    return { ok: false, error: 'La caja chica no ha sido abierta.' };
  }

  const { descripcion, categoria, monto, comprobante, fecha } = datos;

  if (!descripcion || !monto || parseFloat(monto) <= 0) {
    return { ok: false, error: 'Descripción e importe son obligatorios.' };
  }

  const montoNum = parseFloat(monto);
  const totalGastosActual = cajaChicaEstado.gastos.reduce((s, g) => s + g.monto, 0);

  if (montoNum > cajaChicaEstado.fondoInicial - totalGastosActual) {
    return { ok: false, error: 'El gasto excede el saldo disponible en caja.' };
  }

  // Agregar al arreglo de gastos
  const nuevoGasto = {
    id:          cajaChicaEstado.gastos.length + 1,
    descripcion,
    categoria:   categoria || 'Otro',
    monto:       montoNum,
    comprobante: comprobante || `V-${String(cajaChicaEstado.gastos.length + 1).padStart(3, '0')}`,
    fecha:       fecha || new Date().toISOString().split('T')[0],
  };
  cajaChicaEstado.gastos.push(nuevoGasto);

  // ── Asiento contable automático (Partida Doble) ──────────────
  // CARGO: Cuenta de gasto según categoría (aumenta el gasto)
  // ABONO: Caja Chica (disminuye el activo)
  const cuentaGasto = mapearCuentaGasto(categoria);
  const asiento = registrarAsientoManual({
    fecha:       nuevoGasto.fecha,
    glosa:       `GASTO CAJA CHICA — ${descripcion.toUpperCase()} (${nuevoGasto.comprobante})`,
    movimientos: [
      { cuenta: cuentaGasto, monto: montoNum, tipo: 'CARGO' },
      { cuenta: 'CAJA CHICA', monto: montoNum, tipo: 'ABONO' },
    ],
  });

  return { ok: true, gasto: nuevoGasto, caja: getCaja(), balance: asiento.balance };
};

// ─────────────────────────────────────────────────────────────
// POST /api/caja/recuento  → Guarda el recuento físico
// ─────────────────────────────────────────────────────────────
export const guardarRecuento = (datos) => {
  if (!cajaChicaEstado.abierta) {
    return { ok: false, error: 'La caja chica no ha sido abierta.' };
  }

  const { billetes, monedas } = datos;
  cajaChicaEstado.recuento.billetes = billetes || cajaChicaEstado.recuento.billetes;
  cajaChicaEstado.recuento.monedas  = monedas  || cajaChicaEstado.recuento.monedas;

  return { ok: true, caja: getCaja() };
};

// ─────────────────────────────────────────────────────────────
// Helpers privados
// ─────────────────────────────────────────────────────────────

/** Calcula el total de efectivo físico desde el recuento */
function calcularTotalEfectivo() {
  const { billetes, monedas } = cajaChicaEstado.recuento;
  const sumBilletes = Object.entries(billetes).reduce(
    (s, [denom, cant]) => s + parseFloat(denom) * parseInt(cant || 0),
    0
  );
  const sumMonedas = Object.entries(monedas).reduce(
    (s, [denom, cant]) => s + parseFloat(denom) * parseInt(cant || 0),
    0
  );
  return sumBilletes + sumMonedas;
}

/** Mapea la categoría de gasto a la cuenta contable correspondiente */
function mapearCuentaGasto(categoria) {
  const mapa = {
    'Papelería':     'GASTOS DE PAPELERIA Y UTILES',
    'Transporte':    'GASTOS DE TRANSPORTE',
    'Alimentación':  'GASTOS DE ALIMENTACION',
    'Servicios':     'GASTOS POR SERVICIOS',
    'Mantenimiento': 'GASTOS DE MANTENIMIENTO',
    'Otro':          'GASTOS VARIOS DE CAJA CHICA',
  };
  return mapa[categoria] || 'GASTOS VARIOS DE CAJA CHICA';
}
