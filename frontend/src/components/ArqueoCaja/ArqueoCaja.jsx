// frontend/src/components/ArqueoCaja/ArqueoCaja.jsx
// Componente contenedor MVC — Vista principal del módulo Caja Chica
import React, { useState, useEffect } from 'react';
import AperturaCaja    from './AperturaCaja';
import RegistrarGasto  from './RegistrarGasto';
import RecuentoFisico  from './RecuentoFisico';
import ReporteArqueo   from './ReporteArqueo';
import LibroDiarioCaja from './LibroDiarioCaja';

const API = 'http://localhost:5000/api';

const TABS = [
  { id: 'apertura', label: '🔓 Apertura',      icon: '🔓' },
  { id: 'gastos',   label: '📝 Gastos',         icon: '📝' },
  { id: 'recuento', label: '💵 Recuento Físico', icon: '💵' },
  { id: 'reporte',  label: '📋 Reporte Arqueo',  icon: '📋' },
  { id: 'diario',   label: '📒 Libro Diario',    icon: '📒' },
];

export default function ArqueoCaja({ onVolver }) {
  const [tab,          setTab]         = useState('apertura');
  const [caja,         setCaja]        = useState(null);
  const [libroDiario,  setLibroDiario] = useState([]);
  const [error,        setError]       = useState(null);

  // Carga inicial del estado de caja y libro diario
  const fetchEstado = async () => {
    try {
      const [resCaja, resBalance] = await Promise.all([
        fetch(`${API}/caja`),
        fetch(`${API}/balance`),
      ]);
      const dataCaja    = await resCaja.json();
      const dataBalance = await resBalance.json();
      setCaja(dataCaja);
      setLibroDiario(dataBalance.libroDiario || []);
    } catch {
      setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en puerto 5000.');
    }
  };

  useEffect(() => { fetchEstado(); }, []);

  // Callbacks que reciben el estado actualizado desde los hijos
  const handleApertura = async (cajaNueva) => {
    setCaja(cajaNueva);
    const resBalance = await fetch(`${API}/balance`);
    const data = await resBalance.json();
    setLibroDiario(data.libroDiario || []);
    setTab('gastos');          // Avanzar automáticamente a gastos
  };

  const handleGasto = async (cajaNueva) => {
    setCaja(cajaNueva);
    const resBalance = await fetch(`${API}/balance`);
    const data = await resBalance.json();
    setLibroDiario(data.libroDiario || []);
  };

  const handleRecuento = (cajaNueva) => {
    setCaja(cajaNueva);
  };

  return (
    <div className="caja-modulo">

      {/* ── Header del módulo ── */}
      <div className="caja-modulo-header">
        <div className="caja-modulo-title-wrap">
          <span className="caja-modulo-icon">💰</span>
          <div>
            <h2 className="caja-modulo-title">Caja Chica</h2>
            <p className="caja-modulo-sub">
              {caja?.abierta
                ? `📌 Caja abierta · Fondo: $${(caja.fondoInicial || 0).toLocaleString()} · Saldo: $${(caja.saldoDisponible || 0).toLocaleString()}`
                : '⚠️ Caja sin abrir'}
            </p>
          </div>
        </div>
        <button className="caja-btn-volver" onClick={onVolver}>
          ← Volver al Menú
        </button>
      </div>

      {/* ── Error de conexión ── */}
      {error && (
        <div className="caja-alert caja-alert-err" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {/* ── Barra de tabs ── */}
      <div className="caja-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`caja-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {/* Indicador de estado */}
            {t.id === 'apertura' && caja?.abierta && (
              <span className="caja-tab-dot ok" title="Caja abierta" />
            )}
            {t.id === 'gastos' && caja?.gastos?.length > 0 && (
              <span className="caja-tab-badge">{caja.gastos.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Contenido de tabs ── */}
      <div className="caja-tab-content">
        {tab === 'apertura' && (
          <AperturaCaja onApertura={handleApertura} />
        )}
        {tab === 'gastos' && (
          <RegistrarGasto caja={caja} onGasto={handleGasto} />
        )}
        {tab === 'recuento' && (
          <RecuentoFisico caja={caja} onRecuento={handleRecuento} />
        )}
        {tab === 'reporte' && (
          <ReporteArqueo caja={caja} />
        )}
        {tab === 'diario' && (
          <LibroDiarioCaja libroDiario={libroDiario} />
        )}
      </div>
    </div>
  );
}
