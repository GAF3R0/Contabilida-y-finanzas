// frontend/src/components/ArqueoCaja/ReporteArqueo.jsx
// Vista del reporte imprimible — replica exactamente el formato de la imagen
import React from 'react';

const fmt = (n) =>
  Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

// Convierte un número a texto en español (simplificado para pesos MXN)
function numeroALetras(num) {
  const entero = Math.floor(num);
  const cents  = Math.round((num - entero) * 100);
  const unidades = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE',
    'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE',
    'DIECIOCHO', 'DIECINUEVE'];
  const decenas = ['', '', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
  const centenas = ['', 'CIEN', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS',
    'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

  function tresDigitos(n) {
    if (n === 0) return '';
    if (n === 100) return 'CIEN';
    let res = '';
    if (n >= 100) { res += centenas[Math.floor(n / 100)] + ' '; n %= 100; }
    if (n >= 20) { res += decenas[Math.floor(n / 10)]; if (n % 10) res += ' Y ' + unidades[n % 10]; }
    else if (n > 0) res += unidades[n];
    return res.trim();
  }

  function convertir(n) {
    if (n === 0) return 'CERO';
    let res = '';
    if (n >= 1000000) { res += tresDigitos(Math.floor(n / 1000000)) + ' MILLÓN '; n %= 1000000; }
    if (n >= 1000)    { const miles = Math.floor(n / 1000); res += (miles === 1 ? 'MIL' : tresDigitos(miles) + ' MIL') + ' '; n %= 1000; }
    res += tresDigitos(n);
    return res.trim();
  }

  return `(${convertir(entero)} PESOS ${String(cents).padStart(2, '0')}/100 M.N.)`;
}

const BILLETES = [1000, 500, 200, 100, 50, 20];
const MONEDAS  = [20, 10, 5, 2, 1, 0.5];

export default function ReporteArqueo({ caja }) {
  if (!caja?.abierta) {
    return (
      <div className="caja-form-card">
        <div className="caja-alert caja-alert-err" style={{ marginTop: 0 }}>
          La caja chica no ha sido abierta. Acceda a la pestana "Apertura de Caja" para inicializar el fondo.
        </div>
      </div>
    );
  }

  const fondoInicial    = caja.fondoInicial   || 0;
  const totalGastos     = caja.totalGastos    || 0;
  const saldoFinal      = fondoInicial - totalGastos;
  const totalEfFisico   = caja.totalEfectivoFisico || 0;
  const sumaVerificada  = totalEfFisico + totalGastos;
  const diferencia      = sumaVerificada - fondoInicial;
  const numAsiento      = (caja.gastos?.length || 0) + 1; // Nro de asiento de gastos

  // Fecha formateada
  const fechaFormateada = caja.fecha
    ? new Date(caja.fecha + 'T12:00:00').toLocaleDateString('es-MX', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '—';

  const subBilletes = BILLETES.reduce(
    (s, d) => s + d * (parseInt(caja.recuento?.billetes?.[d]) || 0), 0
  );
  const subMonedas = MONEDAS.reduce(
    (s, d) => s + d * (parseFloat(caja.recuento?.monedas?.[d]) || 0), 0
  );

  return (
    <>
      {/* Botón imprimir (no se imprime) */}
      <div className="caja-print-bar no-print">
        <button className="caja-btn-primary" onClick={() => window.print()}>
          Imprimir / Exportar PDF
        </button>
        <span className="caja-print-hint">
          Se abrira el dialogo de impresion del navegador
        </span>
      </div>

      {/* ══════════════════════════════════════════════════
          DOCUMENTO IMPRIMIBLE
      ══════════════════════════════════════════════════ */}
      <div className="arqueo-doc" id="arqueo-doc">

        {/* Encabezado */}
        <div className="doc-header">
          <h1 className="doc-empresa">{caja.empresa || 'AGAPE, S.A. DE C.V.'}</h1>
          <h2 className="doc-titulo">Acta de Arqueo de Caja Chica</h2>
        </div>

        {/* Datos del acta */}
        <div className="doc-meta">
          <div className="meta-col">
            <div className="meta-row">
              <span className="meta-label">Fecha:</span>
              <span>{fechaFormateada}</span>
            </div>
            <div className="meta-row">
              <span className="meta-label">Fondo Inicial:</span>
              <span>{fmt(fondoInicial)}</span>
            </div>
          </div>
          <div className="meta-col">
            <div className="meta-row">
              <span className="meta-label">Responsable:</span>
              <span>{caja.responsable || '—'}</span>
            </div>
            <div className="meta-row">
              <span className="meta-label">Sede:</span>
              <span>{caja.sede || '—'}</span>
            </div>
          </div>
        </div>

        <hr className="doc-hr" />

        {/* ── I. Resumen de Movimientos ── */}
        <div className="doc-section">
          <h3 className="doc-section-title">I. Resumen de Movimientos</h3>
          <table className="doc-table">
            <thead>
              <tr><th>Descripción</th><th>Importe</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>(+) Fondo Fijo de Inicio (Efectivo inicial recibido)</td>
                <td className="doc-td-right">{fmt(fondoInicial)}</td>
              </tr>
              <tr>
                <td>
                  (-) Comprobantes de Gastos (Asiento {numAsiento})
                </td>
                <td className="doc-td-right">{fmt(totalGastos)}</td>
              </tr>
              <tr className="doc-saldo-row">
                <td><strong>(=) Efectivo que debe haber en Caja (Saldo Final)</strong></td>
                <td className="doc-td-right"><strong>{fmt(saldoFinal)}</strong></td>
              </tr>
            </tbody>
          </table>
          <div className="doc-en-letras">
            <strong>CANTIDAD EN LETRA (Saldo Final):</strong><br />
            {numeroALetras(saldoFinal)}
          </div>
        </div>

        {/* ── II. Recuento Físico ── */}
        <div className="doc-section">
          <h3 className="doc-section-title">
            II. Recuento Físico del Efectivo (Existencia Actual)
          </h3>
          <div className="doc-recuento-grid">
            {/* Billetes */}
            <table className="doc-table">
              <thead>
                <tr><th>Billetes</th><th>Cant.</th><th>Importe</th></tr>
              </thead>
              <tbody>
                {BILLETES.map((d) => {
                  const cant = parseInt(caja.recuento?.billetes?.[d]) || 0;
                  return (
                    <tr key={d}>
                      <td>{fmt(d)}</td>
                      <td className="doc-td-center">{cant}</td>
                      <td className="doc-td-right">{fmt(d * cant)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}><strong>Subtotal Billetes</strong></td>
                  <td className="doc-td-right"><strong>{fmt(subBilletes)}</strong></td>
                </tr>
              </tfoot>
            </table>

            {/* Monedas */}
            <table className="doc-table">
              <thead>
                <tr><th>Monedas</th><th>Cant.</th><th>Importe</th></tr>
              </thead>
              <tbody>
                {MONEDAS.map((d) => {
                  const cant = parseFloat(caja.recuento?.monedas?.[d]) || 0;
                  return (
                    <tr key={d}>
                      <td>{fmt(d)}</td>
                      <td className="doc-td-center">{cant}</td>
                      <td className="doc-td-right">{fmt(d * cant)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}><strong>Subtotal Monedas</strong></td>
                  <td className="doc-td-right"><strong>{fmt(subMonedas)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="doc-total-ef">
            <span>TOTAL EFECTIVO FÍSICO</span>
            <strong>{fmt(totalEfFisico)}</strong>
          </div>
        </div>

        {/* ── III. Conciliación Final ── */}
        <div className="doc-section">
          <h3 className="doc-section-title">III. Conciliación Final</h3>
          <table className="doc-table doc-conciliacion">
            <tbody>
              <tr>
                <td>Efectivo Físico Recontado</td>
                <td className="doc-td-right">{fmt(totalEfFisico)}</td>
              </tr>
              <tr>
                <td>Más Comprobantes (Vales)</td>
                <td className="doc-td-right">{fmt(totalGastos)}</td>
              </tr>
              <tr>
                <td><strong>Suma Total Verificada</strong></td>
                <td className="doc-td-right"><strong>{fmt(sumaVerificada)}</strong></td>
              </tr>
              <tr>
                <td><strong>Fondo Fijo Autorizado</strong></td>
                <td className="doc-td-right"><strong>{fmt(fondoInicial)}</strong></td>
              </tr>
              <tr className={`doc-dif-row ${Math.abs(diferencia) < 0.01 ? 'equilibrado' : diferencia > 0 ? 'sobrante' : 'faltante'}`}>
                <td><strong>Diferencia (Sobrante/Faltante)</strong></td>
                <td className="doc-td-right"><strong>{fmt(diferencia)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Gastos detalle */}
        {caja.gastos?.length > 0 && (
          <div className="doc-section">
            <h3 className="doc-section-title">IV. Detalle de Comprobantes</h3>
            <table className="doc-table">
              <thead>
                <tr>
                  <th>#</th><th>Descripción</th><th>Categoría</th>
                  <th>Comprobante</th><th>Fecha</th><th>Importe</th>
                </tr>
              </thead>
              <tbody>
                {caja.gastos.map((g) => (
                  <tr key={g.id}>
                    <td>{g.id}</td>
                    <td>{g.descripcion}</td>
                    <td>{g.categoria}</td>
                    <td>{g.comprobante}</td>
                    <td>{g.fecha}</td>
                    <td className="doc-td-right">{fmt(g.monto)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={5}><strong>TOTAL</strong></td>
                  <td className="doc-td-right"><strong>{fmt(totalGastos)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Firmas */}
        <div className="doc-firmas">
          <div className="firma-bloque">
            <div className="firma-linea"></div>
            <div className="firma-nombre">{caja.responsable || '___________________'}</div>
            <div className="firma-cargo">Cajero</div>
          </div>
          <div className="firma-bloque">
            <div className="firma-linea"></div>
            <div className="firma-nombre">{caja.contador || '___________________'}</div>
            <div className="firma-cargo">Contador</div>
          </div>
        </div>

      </div>{/* /arqueo-doc */}
    </>
  );
}
