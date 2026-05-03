// backend/models/cajaChicaModel.js
// Modelo MVC: Estado en memoria de la sesión de Caja Chica

export const cajaChicaEstado = {
  abierta: false,

  // Datos del acta
  empresa: 'AGAPE, S.A. DE C.V.',
  fecha: '',
  responsable: '',
  contador: '',
  sede: '',
  periodo: '',

  // Fondo
  fondoInicial: 0,

  // Gastos registrados
  gastos: [],        // [{ id, descripcion, categoria, monto, comprobante, fecha }]

  // Recuento físico
  recuento: {
    billetes: {
      1000: 0,
      500: 0,
      200: 0,
      100: 0,
      50: 0,
      20: 0,
    },
    monedas: {
      20: 0,
      10: 0,
      5: 0,
      2: 0,
      1: 0,
      0.5: 0,
    },
  },

  // Folio del asiento de apertura en el libro diario global
  folioApertura: null,
};
