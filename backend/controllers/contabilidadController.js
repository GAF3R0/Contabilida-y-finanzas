import { catalogoVacio } from '../models/contabilidadModel.js';

let balanceActual = JSON.parse(JSON.stringify(catalogoVacio));

export const getBalance = () => balanceActual;


export const registrarCuentaLibre = (categoria, nombreCuenta, cantidad) => {
    const cat = categoria.toLowerCase();
    const monto = parseFloat(cantidad);
    const cuentaKey = nombreCuenta.toUpperCase();

    if (!balanceActual[cat][cuentaKey]) balanceActual[cat][cuentaKey] = 0;
    balanceActual[cat][cuentaKey] += monto;
    balanceActual.historial = `Registro manual: ${cuentaKey}`;
    return balanceActual;
};

export const registrarCompraInteligente = (tipo, datos) => {
    const { producto, cantidad, precio } = datos;
    const cant = parseFloat(cantidad);
    const prec = parseFloat(precio);
    const subtotal = cant * prec;
    const iva = subtotal * 0.16;
    const total = subtotal + iva;


    const cuentaActivo = producto.toUpperCase().includes("MERCANCIA") ? "INVENTARIOS" : producto.toUpperCase();

    if (!balanceActual.activo[cuentaActivo]) balanceActual.activo[cuentaActivo] = 0;

    switch (tipo) {
        case 'CONTADO':
            if (!balanceActual.activo["IVA ACREDITABLE"]) balanceActual.activo["IVA ACREDITABLE"] = 0;
            if (!balanceActual.activo["BANCOS"]) balanceActual.activo["BANCOS"] = 0;

            balanceActual.activo[cuentaActivo] += subtotal;
            balanceActual.activo["IVA ACREDITABLE"] += iva;
            balanceActual.activo["BANCOS"] -= total;
            balanceActual.historial = `Compra contado: ${cuentaActivo}`;
            break;

        case 'CREDITO':
            if (!balanceActual.activo["IVA POR ACREDITAR"]) balanceActual.activo["IVA POR ACREDITAR"] = 0;
            if (!balanceActual.pasivo["PROVEEDORES"]) balanceActual.pasivo["PROVEEDORES"] = 0;

            balanceActual.activo[cuentaActivo] += subtotal;
            balanceActual.activo["IVA POR ACREDITAR"] += iva;
            balanceActual.pasivo["PROVEEDORES"] += total;
            balanceActual.historial = `Compra crédito: ${cuentaActivo}`;
            break;

        case 'MIXTA':
            if (!balanceActual.activo["IVA ACREDITABLE"]) balanceActual.activo["IVA ACREDITABLE"] = 0;
            if (!balanceActual.activo["IVA POR ACREDITAR"]) balanceActual.activo["IVA POR ACREDITAR"] = 0;
            if (!balanceActual.activo["BANCOS"]) balanceActual.activo["BANCOS"] = 0;
            if (!balanceActual.pasivo["PROVEEDORES"]) balanceActual.pasivo["PROVEEDORES"] = 0;

            const pagoCheque = total * 0.30;
            const deudaProveedores = total * 0.70;

            balanceActual.activo[cuentaActivo] += subtotal;
            balanceActual.activo["IVA ACREDITABLE"] += (iva * 0.30);
            balanceActual.activo["IVA POR ACREDITAR"] += (iva * 0.70);
            balanceActual.activo["BANCOS"] -= pagoCheque;
            balanceActual.pasivo["PROVEEDORES"] += deudaProveedores;
            balanceActual.historial = `Compra mixta (30/70): ${cuentaActivo}`;
            break;
    }
    return balanceActual;
};

export const registrarAnticipo = (cantidad) => {
    const monto = parseFloat(cantidad);


    if (isNaN(monto) || monto <= 0) return balanceActual;


    if (!balanceActual.activo["BANCOS"]) balanceActual.activo["BANCOS"] = 0;

    if (!balanceActual.pasivo["ANTICIPO DE CLIENTES"]) {
        balanceActual.pasivo["ANTICIPO DE CLIENTES"] = 0;
    }


    balanceActual.activo["BANCOS"] += monto;
    balanceActual.pasivo["ANTICIPO DE CLIENTES"] += monto;

    balanceActual.historial = `Anticipo recibido de cliente: $${monto.toLocaleString()}`;
    return balanceActual;
};