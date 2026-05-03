// frontend/src/components/ArqueoCaja/RegistrarGasto.jsx
import React, { useState } from 'react';

const API = 'http://localhost:5000/api';
const fmt = (n) => Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function RegistrarGasto({ caja, onGasto }) {
  const hoy = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    descripcion:  '',
    categoria:    'Papelería',
    monto:        '',
    comprobante:  '',
    fecha:        hoy,
  });
  const [msg,     setMsg]     = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res  = await fetch(`${API}/caja/gasto`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, monto: parseFloat(form.monto) }),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg({ tipo: 'ok', texto: `Gasto registrado. Asiento #${data.gasto.id} asentado en el Libro Diario.` });
        onGasto(data.caja);
        setForm({ descripcion: '', categoria: 'Papelería', monto: '', comprobante: '', fecha: hoy });
      } else {
        setMsg({ tipo: 'err', texto: `Aviso: ${data.error}` });
      }
    } catch {
      setMsg({ tipo: 'err', texto: 'Error: Error al conectar con el servidor.' });
    }
    setLoading(false);
  };

  const totalGastos    = caja?.totalGastos    ?? 0;
  const saldoDisponible = caja?.saldoDisponible ?? 0;
  const fondoInicial   = caja?.fondoInicial   ?? 0;

  return (
    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>

      {/* ── Formulario ── */}
      <div className="caja-form-card" style={{ flex: '1 1 340px' }}>
        <h3 className="caja-section-title">Nuevo Gasto</h3>

        {!caja?.abierta && (
          <div className="caja-alert caja-alert-err">
            Aviso: Debes abrir la caja chica primero (pestaña "Apertura").
          </div>
        )}

        <form onSubmit={handleSubmit} className="caja-form">
          <div className="caja-field">
            <label>Descripción del gasto</label>
            <input name="descripcion" value={form.descripcion} onChange={handleChange}
              placeholder="Ej. Papelería, gasolina..." required disabled={!caja?.abierta} />
          </div>
          <div className="caja-field">
            <label>Categoría</label>
            <select name="categoria" value={form.categoria} onChange={handleChange} disabled={!caja?.abierta}>
              <option>Papelería</option>
              <option>Transporte</option>
              <option>Alimentación</option>
              <option>Servicios</option>
              <option>Mantenimiento</option>
              <option>Otro</option>
            </select>
          </div>
          <div className="caja-field">
            <label>Importe ($MXN)</label>
            <div className="caja-monto-input">
              <span className="caja-prefix">$</span>
              <input type="number" name="monto" value={form.monto} onChange={handleChange}
                required min="0.01" step="0.01" placeholder="0.00"
                className="caja-monto-field" disabled={!caja?.abierta} />
            </div>
          </div>
          <div className="caja-field">
            <label>Número de comprobante / Vale</label>
            <input name="comprobante" value={form.comprobante} onChange={handleChange}
              placeholder="Ej. V-001" disabled={!caja?.abierta} />
          </div>
          <div className="caja-field">
            <label>Fecha del gasto</label>
            <input type="date" name="fecha" value={form.fecha} onChange={handleChange}
              disabled={!caja?.abierta} />
          </div>
          <button type="submit" className="caja-btn-primary" disabled={loading || !caja?.abierta}>
            {loading ? 'Registrando...' : 'Registrar Gasto'}
          </button>
        </form>

        {msg && <div className={`caja-alert caja-alert-${msg.tipo}`}>{msg.texto}</div>}

        {/* Mini resumen */}
        <div className="caja-mini-resumen">
          <div className="caja-mini-row"><span>Fondo inicial:</span><strong>{fmt(fondoInicial)}</strong></div>
          <div className="caja-mini-row"><span>Total gastos:</span><strong style={{ color: '#ef4444' }}>{fmt(totalGastos)}</strong></div>
          <div className="caja-mini-row saldo"><span>Saldo disponible:</span><strong style={{ color: '#10b981' }}>{fmt(saldoDisponible)}</strong></div>
        </div>
      </div>

      {/* ── Tabla de gastos ── */}
      <div className="caja-form-card" style={{ flex: '2 1 500px' }}>
        <h3 className="caja-section-title">Gastos del Período</h3>
        <div className="caja-table-wrap">
          <table className="caja-table">
            <thead>
              <tr>
                <th>#</th><th>Descripción</th><th>Categoría</th>
                <th>Comprobante</th><th>Fecha</th><th>Importe</th>
              </tr>
            </thead>
            <tbody>
              {caja?.gastos?.length > 0 ? (
                caja.gastos.map((g) => (
                  <tr key={g.id}>
                    <td>{g.id}</td>
                    <td>{g.descripcion}</td>
                    <td><span className="caja-badge">{g.categoria}</span></td>
                    <td>{g.comprobante}</td>
                    <td>{g.fecha}</td>
                    <td className="monto-cell">{fmt(g.monto)}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="caja-empty">Sin gastos registrados aún</td></tr>
              )}
            </tbody>
            {caja?.gastos?.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5}><strong>TOTAL GASTOS</strong></td>
                  <td className="monto-cell"><strong>{fmt(totalGastos)}</strong></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
