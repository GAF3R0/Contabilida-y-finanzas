// frontend/src/components/ArqueoCaja/ArqueoCaja.jsx
import React, { useState, useEffect } from 'react';
import AperturaCaja    from './AperturaCaja';
import RegistrarGasto  from './RegistrarGasto';
import RecuentoFisico  from './RecuentoFisico';
import ReporteArqueo   from './ReporteArqueo';
import LibroDiarioCaja from './LibroDiarioCaja';

const API = 'http://localhost:5000/api';

const TABS = [
  { id: 'apertura', label: 'Apertura de Caja' },
  { id: 'gastos',   label: 'Registro de Gastos' },
  { id: 'recuento', label: 'Recuento Físico' },
  { id: 'reporte',  label: 'Reporte Arqueo' },
  { id: 'diario',   label: 'Libro Diario' },
];

export default function ArqueoCaja({ onVolver }) {
  const [tab,         setTab]        = useState('apertura');
  const [caja,        setCaja]       = useState(null);
  const [libroDiario, setLibroDiario]= useState([]);
  const [error,       setError]      = useState(null);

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
      setError('No se pudo conectar con el servidor. Verifique que el backend esté activo en el puerto 5000.');
    }
  };

  useEffect(() => { fetchEstado(); }, []);

  const handleApertura = async (cajaNueva) => {
    setCaja(cajaNueva);
    const res  = await fetch(`${API}/balance`);
    const data = await res.json();
    setLibroDiario(data.libroDiario || []);
    setTab('gastos');
  };

  const handleGasto = async (cajaNueva) => {
    setCaja(cajaNueva);
    const res  = await fetch(`${API}/balance`);
    const data = await res.json();
    setLibroDiario(data.libroDiario || []);
  };

  const handleRecuento = (cajaNueva) => setCaja(cajaNueva);

  const fmt = (n) =>
    Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

  return (
    <div className="caja-modulo">

      {/* Header */}
      <div className="caja-modulo-header">
        <div className="caja-modulo-title-wrap">
          <div className="caja-modulo-icon-box">CC</div>
          <div>
            <h2 className="caja-modulo-title">Caja Chica</h2>
            <p className="caja-modulo-sub">
              {caja?.abierta
                ? `Fondo autorizado: ${fmt(caja.fondoInicial)}  |  Saldo disponible: ${fmt(caja.saldoDisponible)}`
                : 'Sin apertura activa'}
            </p>
          </div>
        </div>
        <button className="caja-btn-volver" onClick={onVolver}>
          Volver al Menu Principal
        </button>
      </div>

      {error && (
        <div className="caja-alert caja-alert-err" style={{ margin: '1rem 1.5rem 0' }}>
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="caja-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`caja-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.id === 'apertura' && caja?.abierta && (
              <span className="caja-tab-dot ok" title="Caja abierta" />
            )}
            {t.id === 'gastos' && caja?.gastos?.length > 0 && (
              <span className="caja-tab-badge">{caja.gastos.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div className="caja-tab-content">
        {tab === 'apertura' && <AperturaCaja onApertura={handleApertura} />}
        {tab === 'gastos'   && <RegistrarGasto caja={caja} onGasto={handleGasto} />}
        {tab === 'recuento' && <RecuentoFisico caja={caja} onRecuento={handleRecuento} />}
        {tab === 'reporte'  && <ReporteArqueo  caja={caja} />}
        {tab === 'diario'   && <LibroDiarioCaja libroDiario={libroDiario} />}
      </div>
    </div>
  );
}
