// frontend/src/components/ArqueoCaja/LibroDiarioCaja.jsx
// Muestra los asientos del Libro Diario relacionados con la Caja Chica
import React from 'react';

const fmt = (n) =>
  Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function LibroDiarioCaja({ libroDiario }) {
  // Filtrar asientos relacionados con caja chica
  const asientosCaja = (libroDiario || []).filter(
    (a) =>
      a.glosa?.includes('CAJA CHICA') ||
      a.glosa?.includes('APERTURA DE CAJA')
  );

  if (asientosCaja.length === 0) {
    return (
      <div className="caja-form-card">
        <h3 className="caja-section-title">📒 Libro Diario — Caja Chica</h3>
        <div className="caja-alert caja-alert-err">
          No hay asientos de Caja Chica aún. Abre la caja y registra gastos para
          que aparezcan aquí automáticamente.
        </div>
      </div>
    );
  }

  return (
    <div className="caja-form-card">
      <h3 className="caja-section-title">📒 Libro Diario — Caja Chica</h3>
      <p className="caja-subtitle">
        Asientos generados automáticamente al abrir la caja y registrar gastos.
      </p>

      <div className="caja-table-wrap">
        <table className="caja-table diario-table">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Fecha</th>
              <th>Concepto / Cuentas</th>
              <th>Debe ($)</th>
              <th>Haber ($)</th>
            </tr>
          </thead>
          <tbody>
            {asientosCaja.map((asiento, i) => (
              <React.Fragment key={i}>
                {/* Fila de encabezado del asiento */}
                <tr className="diario-header-row">
                  <td>{asiento.folio}</td>
                  <td>{asiento.fecha}</td>
                  <td colSpan={3} className="diario-glosa">
                    {asiento.glosa}
                  </td>
                </tr>
                {/* Filas de movimientos (CARGO / ABONO) */}
                {asiento.movimientos.map((m, j) => (
                  <tr key={`${i}-${j}`} className="diario-mov-row">
                    <td></td>
                    <td></td>
                    <td
                      className={
                        m.tipo === 'ABONO'
                          ? 'diario-cuenta-abono'
                          : 'diario-cuenta-cargo'
                      }
                    >
                      {m.tipo === 'ABONO' ? `    ${m.cuenta}` : m.cuenta}
                    </td>
                    <td className="monto-cell">
                      {m.tipo === 'CARGO' ? fmt(m.monto) : '—'}
                    </td>
                    <td className="monto-cell">
                      {m.tipo === 'ABONO' ? fmt(m.monto) : '—'}
                    </td>
                  </tr>
                ))}
                {/* Separador entre asientos */}
                <tr className="diario-sep">
                  <td colSpan={5}></td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="diario-resumen">
        <span>Total de asientos de Caja Chica:</span>
        <strong>{asientosCaja.length}</strong>
      </div>
    </div>
  );
}
