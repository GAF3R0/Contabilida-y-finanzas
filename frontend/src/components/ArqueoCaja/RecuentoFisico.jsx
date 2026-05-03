// frontend/src/components/ArqueoCaja/RecuentoFisico.jsx
import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api';
const fmt = (n) => Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

const BILLETES = [1000, 500, 200, 100, 50, 20];
const MONEDAS  = [20, 10, 5, 2, 1, 0.5];

const initCantidades = (denoms) => Object.fromEntries(denoms.map((d) => [d, 0]));

export default function RecuentoFisico({ caja, onRecuento }) {
  const [billetes, setBilletes] = useState(initCantidades(BILLETES));
  const [monedas,  setMonedas]  = useState(initCantidades(MONEDAS));
  const [msg,      setMsg]      = useState(null);
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    if (caja?.recuento) {
      setBilletes({ ...initCantidades(BILLETES), ...caja.recuento.billetes });
      setMonedas ({ ...initCantidades(MONEDAS),  ...caja.recuento.monedas  });
    }
  }, [caja?.recuento]);

  const subBilletes   = BILLETES.reduce((s, d) => s + d * (parseInt(billetes[d])  || 0), 0);
  const subMonedas    = MONEDAS .reduce((s, d) => s + d * (parseFloat(monedas[d]) || 0), 0);
  const totalEfectivo = subBilletes + subMonedas;

  const handleGuardar = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res  = await fetch(`${API}/caja/recuento`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ billetes, monedas }),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg({ tipo: 'ok', texto: 'Recuento físico guardado correctamente.' });
        onRecuento(data.caja);
      } else {
        setMsg({ tipo: 'err', texto: data.error });
      }
    } catch {
      setMsg({ tipo: 'err', texto: 'Error de conexión con el servidor.' });
    }
    setLoading(false);
  };

  return (
    <div className="caja-form-card">
      <div className="caja-section-title">Recuento Físico del Efectivo</div>
      <p className="caja-subtitle">
        Ingrese las cantidades de cada denominación existente en caja. Los importes
        se calculan automáticamente.
      </p>

      {!caja?.abierta && (
        <div className="caja-alert caja-alert-err">
          La caja chica no ha sido abierta. Acceda a la pestaña "Apertura de Caja".
        </div>
      )}

      <div className="recuento-grid">
        {/* Billetes */}
        <div>
          <div className="recuento-subtitulo">Billetes</div>
          <table className="caja-table">
            <thead>
              <tr><th>Denominación</th><th>Cantidad</th><th>Importe</th></tr>
            </thead>
            <tbody>
              {BILLETES.map((d) => {
                const cant = parseInt(billetes[d]) || 0;
                return (
                  <tr key={d}>
                    <td>{fmt(d)}</td>
                    <td>
                      <input
                        type="number"
                        className="recuento-qty"
                        min="0"
                        value={billetes[d]}
                        onChange={(e) => setBilletes({ ...billetes, [d]: e.target.value })}
                        disabled={!caja?.abierta}
                      />
                    </td>
                    <td className="monto-cell">{fmt(d * cant)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>Subtotal Billetes</td>
                <td className="monto-cell">{fmt(subBilletes)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Monedas */}
        <div>
          <div className="recuento-subtitulo">Monedas</div>
          <table className="caja-table">
            <thead>
              <tr><th>Denominación</th><th>Cantidad</th><th>Importe</th></tr>
            </thead>
            <tbody>
              {MONEDAS.map((d) => {
                const cant = parseFloat(monedas[d]) || 0;
                return (
                  <tr key={d}>
                    <td>{fmt(d)}</td>
                    <td>
                      <input
                        type="number"
                        className="recuento-qty"
                        min="0"
                        value={monedas[d]}
                        onChange={(e) => setMonedas({ ...monedas, [d]: e.target.value })}
                        disabled={!caja?.abierta}
                      />
                    </td>
                    <td className="monto-cell">{fmt(d * cant)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>Subtotal Monedas</td>
                <td className="monto-cell">{fmt(subMonedas)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="caja-total-banner">
        <span>TOTAL EFECTIVO FÍSICO EN CAJA</span>
        <strong>{fmt(totalEfectivo)}</strong>
      </div>

      <button
        className="caja-btn-primary"
        onClick={handleGuardar}
        disabled={loading || !caja?.abierta}
      >
        {loading ? 'Guardando...' : 'Guardar Recuento'}
      </button>

      {msg && <div className={`caja-alert caja-alert-${msg.tipo}`}>{msg.texto}</div>}
    </div>
  );
}
