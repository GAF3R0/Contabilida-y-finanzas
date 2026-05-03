// frontend/src/components/ArqueoCaja/LibroDiarioCaja.jsx
// Muestra el Libro Diario GLOBAL completo (todos los asientos del sistema)
import React from 'react';

const fmt = (n) =>
  Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function LibroDiarioCaja({ libroDiario }) {
  const asientos = libroDiario || [];

  if (asientos.length === 0) {
    return (
      <div className="caja-form-card">
        <div className="caja-section-title">Libro Diario General</div>
        <div className="caja-alert caja-alert-err" style={{ marginTop: '1rem' }}>
          No hay asientos registrados en el sistema. Realice operaciones contables para que aparezcan aquí.
        </div>
      </div>
    );
  }

  // Calcular totales globales
  let totalDebe = 0;
  let totalHaber = 0;
  asientos.forEach((a) => {
    a.movimientos?.forEach((m) => {
      if (m.tipo === 'CARGO')  totalDebe  += m.monto;
      if (m.tipo === 'ABONO')  totalHaber += m.monto;
    });
  });

  return (
    <div className="caja-form-card">
      <div className="caja-section-title">Libro Diario General</div>
      <p className="caja-subtitle">
        Registro cronológico de todos los asientos contables del sistema, incluyendo
        los generados automáticamente por la Caja Chica.
      </p>

      <div className="caja-table-wrap">
        <table className="caja-table diario-table">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Folio</th>
              <th style={{ width: 100 }}>Fecha</th>
              <th>Concepto / Cuentas</th>
              <th style={{ width: 130, textAlign: 'right' }}>Debe (MXN)</th>
              <th style={{ width: 130, textAlign: 'right' }}>Haber (MXN)</th>
            </tr>
          </thead>
          <tbody>
            {asientos.map((asiento, i) => (
              <React.Fragment key={i}>
                {/* Encabezado del asiento */}
                <tr className="diario-header-row">
                  <td>{asiento.folio}</td>
                  <td>{asiento.fecha}</td>
                  <td colSpan={3} className="diario-glosa">{asiento.glosa}</td>
                </tr>
                {/* Movimientos */}
                {asiento.movimientos?.map((m, j) => (
                  <tr key={`${i}-${j}`} className="diario-mov-row">
                    <td></td>
                    <td></td>
                    <td className={m.tipo === 'ABONO' ? 'diario-cuenta-abono' : 'diario-cuenta-cargo'}>
                      {m.cuenta}
                    </td>
                    <td className="monto-cell">
                      {m.tipo === 'CARGO' ? fmt(m.monto) : '—'}
                    </td>
                    <td className="monto-cell">
                      {m.tipo === 'ABONO' ? fmt(m.monto) : '—'}
                    </td>
                  </tr>
                ))}
                <tr className="diario-sep"><td colSpan={5}></td></tr>
              </React.Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700, letterSpacing: '0.3px' }}>
                SUMAS IGUALES
              </td>
              <td className="monto-cell">{fmt(totalDebe)}</td>
              <td className="monto-cell">{fmt(totalHaber)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="diario-resumen">
        <span>Total de asientos registrados: <strong>{asientos.length}</strong></span>
        <span>
          {Math.abs(totalDebe - totalHaber) < 0.01
            ? 'Partida doble verificada: cuadre correcto'
            : `Diferencia: ${fmt(Math.abs(totalDebe - totalHaber))}`}
        </span>
      </div>
    </div>
  );
}
