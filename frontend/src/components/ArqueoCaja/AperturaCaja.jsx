// frontend/src/components/ArqueoCaja/AperturaCaja.jsx
import React, { useState } from 'react';

const API = 'http://localhost:5000/api';

export default function AperturaCaja({ onApertura }) {
  const hoy = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    empresa:      'AGAPE, S.A. DE C.V.',
    fecha:        hoy,
    responsable:  'Erick Gamaliel Fuentes R.',
    contador:     'Nuria Gonzales Z.',
    sede:         'Facultad de Contaduría y Admón.',
    periodo:      '',
    fondoInicial: '',
  });
  const [msg,     setMsg]     = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res  = await fetch(`${API}/caja/abrir`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, fondoInicial: parseFloat(form.fondoInicial) }),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg({ tipo: 'ok', texto: 'Caja abierta correctamente. Asiento contable generado en el Libro Diario general.' });
        onApertura(data.caja);
      } else {
        setMsg({ tipo: 'err', texto: data.error });
      }
    } catch {
      setMsg({ tipo: 'err', texto: 'Error de conexión. Verifique que el servidor esté activo.' });
    }
    setLoading(false);
  };

  return (
    <div className="caja-form-card">
      <div className="caja-section-title">Apertura de Caja Chica</div>
      <p className="caja-subtitle">
        Complete los datos del acta e ingrese el fondo inicial. El asiento contable se registrará
        automáticamente en el Libro Diario general.
      </p>

      <form onSubmit={handleSubmit} className="caja-form">
        <div className="caja-form-grid">
          <div className="caja-field">
            <label>Empresa</label>
            <input name="empresa" value={form.empresa} onChange={handleChange} />
          </div>
          <div className="caja-field">
            <label>Fecha</label>
            <input type="date" name="fecha" value={form.fecha} onChange={handleChange} required />
          </div>
          <div className="caja-field">
            <label>Responsable (Cajero)</label>
            <input name="responsable" value={form.responsable} onChange={handleChange} required placeholder="Nombre completo" />
          </div>
          <div className="caja-field">
            <label>Contador / Supervisor</label>
            <input name="contador" value={form.contador} onChange={handleChange} placeholder="Nombre completo" />
          </div>
          <div className="caja-field">
            <label>Sede / Departamento</label>
            <input name="sede" value={form.sede} onChange={handleChange} placeholder="Ej. Facultad de Contaduría" />
          </div>
          <div className="caja-field">
            <label>Período</label>
            <input name="periodo" value={form.periodo} onChange={handleChange} placeholder="Ej. Mayo 2026" />
          </div>
        </div>

        <div className="caja-fondo-wrap">
          <label className="caja-fondo-label">Fondo Inicial (MXN)</label>
          <div className="caja-monto-input">
            <span className="caja-prefix">MXN $</span>
            <input
              type="number"
              name="fondoInicial"
              value={form.fondoInicial}
              onChange={handleChange}
              required
              min="1"
              step="0.01"
              placeholder="0.00"
              className="caja-monto-field"
            />
          </div>
        </div>

        <button type="submit" className="caja-btn-primary" disabled={loading}>
          {loading ? 'Procesando...' : 'Abrir Caja Chica'}
        </button>
      </form>

      {msg && <div className={`caja-alert caja-alert-${msg.tipo}`}>{msg.texto}</div>}

      <div className="caja-asiento-info">
        <strong>Asiento contable que se generará en el Libro Diario:</strong>
        <div className="caja-asiento-preview">
          <div className="caja-asiento-row cargo">
            <span>CAJA CHICA</span><span>DEBE (Cargo) — $[Fondo Inicial]</span>
          </div>
          <div className="caja-asiento-row abono">
            <span style={{ paddingLeft: '2rem' }}>BANCOS</span>
            <span>HABER (Abono) — $[Fondo Inicial]</span>
          </div>
        </div>
      </div>
    </div>
  );
}
