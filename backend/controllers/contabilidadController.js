import { catalogoVacio } from '../models/contabilidadModel.js';

let proyectoAgape = {
    balance: JSON.parse(JSON.stringify(catalogoVacio)),
    libroDiario: [],
    ingresos: 0,
    costos: 0,
    gastos: 0
};

// --- CONSULTA GENERAL ---
export const getBalance = () => proyectoAgape;

/**
 * MOTOR CONTABLE ÚNICO
 * Procesa cualquier asiento y actualiza automáticamente:
 * 1. Libro Diario (Historial cronológico)
 * 2. Libro Mayor (Saldos actuales por cuenta)
 * 3. Estado de Resultados (Cuentas de resultados)
 */
export const registrarAsientoManual = (datos) => {
    const { folio, fecha, glosa, movimientos } = datos;

    const fechaFinal = fecha || new Date().toISOString().split('T')[0];
    const folioFinal = folio || (proyectoAgape.libroDiario.length + 1);

    // 1. Registro cronológico en Libro Diario
    proyectoAgape.libroDiario.push({
        folio: folioFinal,
        fecha: fechaFinal,
        glosa: glosa.toUpperCase(),
        movimientos
    });

    // 2. Procesar afectación de cuentas (Partida Doble)
    movimientos.forEach(mov => {
        const { cuenta, monto, tipo } = mov;
        const montoNum = parseFloat(monto);
        const cuentaUpper = cuenta.toUpperCase();

        // Identificar categoría para el Balance General (Activo, Pasivo o Capital)
        let cat = 'activo';
        if (proyectoAgape.balance.pasivo.hasOwnProperty(cuentaUpper)) cat = 'pasivo';
        if (proyectoAgape.balance.patrimonio.hasOwnProperty(cuentaUpper)) cat = 'patrimonio';

        if (!proyectoAgape.balance[cat][cuentaUpper]) {
            proyectoAgape.balance[cat][cuentaUpper] = 0;
        }

        // Actualizar saldos del Mayor (Cargos suman, Abonos restan al saldo neto)
        if (tipo === 'CARGO') {
            proyectoAgape.balance[cat][cuentaUpper] += montoNum;
        } else {
            proyectoAgape.balance[cat][cuentaUpper] -= montoNum;
        }

        // 3. Lógica para Estado de Resultados (Basado en nombres de cuenta)
        if (cuentaUpper.includes("VENTA") || cuentaUpper.includes("INGRESOS")) {
            proyectoAgape.ingresos += montoNum;
        } else if (cuentaUpper.includes("COSTO")) {
            proyectoAgape.costos += montoNum;
        } else if (cuentaUpper.includes("GASTO") || cuentaUpper.includes("DEPRECIACION")) {
            proyectoAgape.gastos += montoNum;
        }
    });

    return { balance: proyectoAgape };
};

/**
 * GENERADOR DE BALANZA DE COMPROBACIÓN
 * Recorre el Libro Diario para obtener Movimientos Deudores/Acreedores
 * y extrae los saldos finales del Balance.
 */
export const generarBalanza = () => {
    const balanza = [];
    // Obtenemos todas las cuentas únicas que han tenido movimientos
    const cuentasUnicas = [...new Set(proyectoAgape.libroDiario.flatMap(a => a.movimientos.map(m => m.cuenta)))];

    cuentasUnicas.forEach(cuenta => {
        let movDeudor = 0;
        let movAcreedor = 0;

        // Sumar movimientos desde el diario
        proyectoAgape.libroDiario.forEach(asiento => {
            asiento.movimientos.forEach(m => {
                if (m.cuenta === cuenta) {
                    if (m.tipo === 'CARGO') movDeudor += m.monto;
                    else movAcreedor += m.monto;
                }
            });
        });

        // Calcular saldos
        const saldoDeudor = (movDeudor - movAcreedor) > 0 ? (movDeudor - movAcreedor) : 0;
        const saldoAcreedor = (movAcreedor - movDeudor) > 0 ? (movAcreedor - movDeudor) : 0;

        balanza.push({
            cuenta,
            movDeudor,
            movAcreedor,
            saldoDeudor,
            saldoAcreedor
        });
    });

    return balanza;
};

// --- FUNCIONES DE ACCESO RÁPIDO (ATAJOS AL MOTOR) ---

export const registrarCuentaLibre = (categoria, nombreCuenta, cantidad) => {
    return registrarAsientoManual({
        glosa: `APERTURA DE CUENTA: ${nombreCuenta.toUpperCase()}`,
        movimientos: [{ cuenta: nombreCuenta.toUpperCase(), monto: parseFloat(cantidad), tipo: 'CARGO' }]
    });
};

export const registrarCompraInteligente = (tipo, datos) => {
    const { producto, cantidad, precio } = datos;
    const subtotal = parseFloat(cantidad) * parseFloat(precio);
    const iva = subtotal * 0.16;
    const total = subtotal + iva;
    const cuentaActivo = producto.toUpperCase().includes("MERCANCIA") ? "INVENTARIOS" : producto.toUpperCase();

    let movimientos = [];
    if (tipo === 'CONTADO') {
        movimientos = [
            { cuenta: cuentaActivo, monto: subtotal, tipo: 'CARGO' },
            { cuenta: 'IVA ACREDITABLE', monto: iva, tipo: 'CARGO' },
            { cuenta: 'BANCOS', monto: total, tipo: 'ABONO' }
        ];
    } else if (tipo === 'CREDITO') {
        movimientos = [
            { cuenta: cuentaActivo, monto: subtotal, tipo: 'CARGO' },
            { cuenta: 'IVA POR ACREDITAR', monto: iva, tipo: 'CARGO' },
            { cuenta: 'PROVEEDORES', monto: total, tipo: 'ABONO' }
        ];
    }

    return registrarAsientoManual({
        glosa: `COMPRA DE ${producto.toUpperCase()} (${tipo})`,
        movimientos
    });
};

export const registrarDepreciacion = (datos) => {
    const { activo, monto } = datos;
    return registrarAsientoManual({
        glosa: `AJUSTE: DEPRECIACION MENSUAL DE ${activo.toUpperCase()}`,
        movimientos: [
            { cuenta: "GASTOS POR DEPRECIACION", monto: parseFloat(monto), tipo: "CARGO" },
            { cuenta: `DEPRECIACION ACUMULADA DE ${activo.toUpperCase()}`, monto: parseFloat(monto), tipo: "ABONO" }
        ]
    });
};