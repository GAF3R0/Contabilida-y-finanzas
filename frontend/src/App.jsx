import React, { useState, useEffect } from 'react';
import BalanceGeneral from './components/BalanceGeneral';
import ChatbotNIF from './components/ChatbotNIF';
import ArqueoCaja from './components/ArqueoCaja/ArqueoCaja';

/**
 * SISTEMA CONTABLE INTEGRAL - AGAPE, S.A. DE C.V.
 * Alumno: Erick Gamaliel Fuentes Rodriguez
 */

function App() {
  const [balance, setBalance] = useState(null);
  const [seccion, setSeccion] = useState('MENU');
  const [formData, setFormData] = useState({
    producto: '', cantidad: '', precio: '', cuenta: '', categoria: 'activo',
    glosa: '', tipoMov: 'CARGO', meses: 1, folio: '', fecha: new Date().toISOString().split('T')[0],
    inversionInicial: '', mesesADepreciar: 1
  });
  const [movimientosTemp, setMovimientosTemp] = useState([]);

  const API_URL = "http://localhost:5000/api";

  const TASAS_LEY = {
    "EQUIPO DE COMPUTO": 0.30,
    "EQUIPO DE TRANSPORTE": 0.25,
    "MOBILIARIO Y EQUIPO": 0.10,
    "EDIFICIOS": 0.05,
    "GASTOS DE INSTALACION": 0.05,
    "MAQUINARIA": 0.10
  };

  const fetchBalance = async () => {
    try {
      const res = await fetch(`${API_URL}/balance`);
      const data = await res.json();
      setBalance(data.balance || data);
    } catch (error) { console.error("Error al obtener balance:", error); }
  };

  const enviarOperacion = async (endpoint, payload, regresarMenu = true) => {
    try {
      const res = await fetch(`${API_URL}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setBalance(data.balance || data);
      if (regresarMenu) setSeccion('MENU');
      resetForm();
    } catch (error) { console.error("Error en la operación:", error); }
  };

  const resetForm = () => {
    setFormData({
      producto: '', cantidad: '', precio: '', cuenta: '', categoria: 'activo',
      glosa: '', tipoMov: 'CARGO', meses: 1, folio: '', fecha: new Date().toISOString().split('T')[0],
      inversionInicial: '', mesesADepreciar: 1
    });
    setMovimientosTemp([]);
  };

  useEffect(() => { fetchBalance(); }, []);

  const renderFormulario = () => {
    switch (seccion) {
      case 'REGISTRO_DIARIO_MANUAL':
        return (
          <div className="form-container">
            <h3>Nuevo Asiento Manual (Libro Diario)</h3>
            <div className="form-row">
              <input type="number" placeholder="Folio" value={formData.folio} onChange={e => setFormData({ ...formData, folio: e.target.value })} />
              <input type="date" value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} />
            </div>
            <div className="form-row">
              <input type="text" placeholder="Concepto / Glosa" value={formData.glosa} onChange={e => setFormData({ ...formData, glosa: e.target.value })} />
            </div>
            <div className="form-row">
              <input type="text" placeholder="Cuenta" value={formData.cuenta} onChange={e => setFormData({ ...formData, cuenta: e.target.value.toUpperCase() })} />
              <input type="number" placeholder="Monto" value={formData.cantidad} onChange={e => setFormData({ ...formData, cantidad: e.target.value })} />
              <select value={formData.tipoMov} onChange={e => setFormData({ ...formData, tipoMov: e.target.value })}>
                <option value="CARGO">Debe (Cargo)</option>
                <option value="ABONO">Haber (Abono)</option>
              </select>
              <button className="btn-primary" style={{ padding: '0.6rem 1rem' }} onClick={() => {
                if (!formData.cuenta || !formData.cantidad) return alert("Ingrese cuenta y monto");
                setMovimientosTemp([...movimientosTemp, { cuenta: formData.cuenta, monto: parseFloat(formData.cantidad), tipo: formData.tipoMov }]);
                setFormData({ ...formData, cuenta: '', cantidad: '' });
              }}>+</button>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem', borderTop: '1px solid var(--border)' }}>
              {movimientosTemp.map((m, i) => <li key={i} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}><strong>{m.tipo}:</strong> {m.cuenta} <span>${m.monto.toLocaleString()}</span></li>)}
            </ul>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button className="btn-primary" onClick={() => enviarOperacion('registrar_asiento_manual', { folio: formData.folio, fecha: formData.fecha, glosa: formData.glosa, movimientos: movimientosTemp })}>Guardar Asiento Completo</button>
              <button onClick={() => setSeccion('MENU')} className="btn-secondary">Cancelar</button>
            </div>
          </div>
        );

      case 'BALANZA': {
        const cuentasUnicas = [...new Set(balance?.libroDiario?.flatMap(a => a.movimientos.map(m => m.cuenta)))];
        let tD = 0, tA = 0, tSD = 0, tSA = 0;
        const balanzaFilas = cuentasUnicas.map(c => {
          const movs = balance.libroDiario.flatMap(a => a.movimientos).filter(m => m.cuenta === c);
          const debe = movs.filter(m => m.tipo === 'CARGO').reduce((acc, m) => acc + m.monto, 0);
          const haber = movs.filter(m => m.tipo === 'ABONO').reduce((acc, m) => acc + m.monto, 0);
          const sD = (debe - haber) > 0 ? (debe - haber) : 0;
          const sA = (haber - debe) > 0 ? (haber - debe) : 0;
          tD += debe; tA += haber; tSD += sD; tSA += sA;
          return { c, debe, haber, sD, sA };
        });

        return (
          <div className="report-container">
            <h3>Balanza de Comprobación</h3>
            <table className="report-table">
              <thead>
                <tr><th>Cuenta</th><th>Mov. Deudor</th><th>Mov. Acreedor</th><th>Saldo Deudor</th><th>Saldo Acreedor</th></tr>
              </thead>
              <tbody>
                {balanzaFilas.map((f, i) => (
                  <tr key={i}>
                    <td>{f.c}</td>
                    <td className="monto-right">${f.debe.toLocaleString()}</td>
                    <td className="monto-right">${f.haber.toLocaleString()}</td>
                    <td className="monto-right">${f.sD.toLocaleString()}</td>
                    <td className="monto-right">${f.sA.toLocaleString()}</td>
                  </tr>
                ))}
                <tr className="res-row total">
                  <td>SUMAS IGUALES</td>
                  <td className="monto-right">${tD.toLocaleString()}</td>
                  <td className="monto-right">${tA.toLocaleString()}</td>
                  <td className="monto-right">${tSD.toLocaleString()}</td>
                  <td className="monto-right">${tSA.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
            <button onClick={() => setSeccion('MENU')} className="btn-back">Volver al Menú</button>
          </div>
        );
      }

      case 'DEPRECIACION': {
        const tasa = TASAS_LEY[formData.producto] || 0;
        const inversion = parseFloat(formData.inversionInicial) || 0;
        const depAnual = inversion * tasa;
        const depMensual = depAnual / 12;
        const totalAsiento = depMensual * (parseInt(formData.mesesADepreciar) || 1);

        return (
          <div className="form-container">
            <h3>Calculo de Depreciación</h3>
            <div className="form-row">
              <select value={formData.producto} onChange={e => setFormData({ ...formData, producto: e.target.value })}>
                <option value="">Seleccionar Activo</option>
                {Object.keys(TASAS_LEY).map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div className="form-row">
              <input type="number" placeholder="Inversión Inicial (MOI)" value={formData.inversionInicial} onChange={e => setFormData({ ...formData, inversionInicial: e.target.value })} />
            </div>
            {formData.producto && (
              <div style={{ background: 'var(--bg-gradient)', padding: '1rem', borderRadius: '8px', marginBottom: '1.25rem', border: '1px solid var(--border)' }}>
                <p style={{ fontWeight: 'bold', color: 'var(--primary)' }}>Tasa de Ley: {tasa * 100}%</p>
                <p>Depreciación Anual: ${depAnual.toLocaleString()}</p>
                <p>Depreciación Mensual: ${depMensual.toLocaleString()}</p>
              </div>
            )}
            <div className="form-row">
              <input type="number" placeholder="Meses a depreciar" value={formData.mesesADepreciar} onChange={e => setFormData({ ...formData, mesesADepreciar: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-primary" onClick={() => {
                  if (!formData.producto || inversion <= 0) return alert("Complete los datos requeridos");
                  enviarOperacion('registrar_depreciacion', { activo: formData.producto, monto: totalAsiento });
              }}>Registrar Diario (${totalAsiento.toLocaleString()})</button>
              <button onClick={() => setSeccion('MENU')} className="btn-secondary">Volver</button>
            </div>
          </div>
        );
      }

      case 'LIBRO_MAYOR': {
        const cuentasMayor = [...new Set(balance?.libroDiario?.flatMap(a => a.movimientos.map(m => m.cuenta)))];
        return (
          <div className="report-container">
            <h3>Libro Mayor</h3>
            <div className="mayor-grid">
              {cuentasMayor.map(cuenta => {
                const movs = balance.libroDiario.flatMap(a => a.movimientos).filter(m => m.cuenta === cuenta);
                const saldo = movs.reduce((acc, m) => m.tipo === 'CARGO' ? acc + m.monto : acc - m.monto, 0);
                return (
                  <div key={cuenta} className="t-account">
                    <div className="t-header">{cuenta}</div>
                    <div className="t-body">
                      <div className="t-debe">
                        <div style={{ borderBottom: '2px solid var(--border)', marginBottom: '5px', fontSize: '0.8rem', opacity: 0.8, color: 'var(--primary)', fontWeight: 'bold' }}>DEBE</div>
                        {movs.filter(m => m.tipo === 'CARGO').map((m, i) => <div key={i}>${m.monto.toLocaleString()}</div>)}
                      </div>
                      <div className="t-haber">
                        <div style={{ borderBottom: '2px solid var(--border)', marginBottom: '5px', fontSize: '0.8rem', opacity: 0.8, color: 'var(--secondary)', fontWeight: 'bold' }}>HABER</div>
                        {movs.filter(m => m.tipo === 'ABONO').map((m, i) => <div key={i}>${m.monto.toLocaleString()}</div>)}
                      </div>
                    </div>
                    <div className="t-footer">
                      <div>{saldo > 0 ? `SD: $${saldo.toLocaleString()}` : ''}</div>
                      <div>{saldo < 0 ? `SA: $${Math.abs(saldo).toLocaleString()}` : ''}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setSeccion('MENU')} className="btn-back">Volver al Menú</button>
          </div>
        );
      }

      case 'LIBRO_DIARIO':
        return (
          <div className="report-container">
            <h3>Libro Diario</h3>
            <table className="report-table">
              <thead>
                <tr><th>Fecha / Folio</th><th>Cuentas y Concepto</th><th>Debe</th><th>Haber</th></tr>
              </thead>
              <tbody>
                {balance?.libroDiario?.map((asiento, i) => (
                  <React.Fragment key={i}>
                    <tr className="diario-header">
                      <td>{asiento.fecha} | {asiento.folio}</td>
                      <td colSpan="3">{asiento.glosa}</td>
                    </tr>
                    {asiento.movimientos.map((m, j) => (
                      <tr key={`${i}-${j}`}>
                        <td></td>
                        <td className={m.tipo === 'ABONO' ? 'diario-cuenta-abono' : 'diario-cuenta-cargo'}>{m.cuenta}</td>
                        <td className="monto-right">{m.tipo === 'CARGO' ? m.monto.toLocaleString() : '-'}</td>
                        <td className="monto-right">{m.tipo === 'ABONO' ? m.monto.toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            <button onClick={() => setSeccion('MENU')} className="btn-back">Volver al Menú</button>
          </div>
        );

      case 'EDO_RESULTADOS':
        return (
          <div className="report-container">
            <h3 style={{textAlign: 'center', marginBottom: '2rem'}}>Estado de Resultados</h3>
            <div className="edo-res-grid">
              <div className="res-row"><span>Ingresos / Ventas:</span><span>${balance?.ingresos?.toLocaleString() || '0.00'}</span></div>
              <div className="res-row"><span>Costos:</span><span>${balance?.costos?.toLocaleString() || '0.00'}</span></div>
              <div className="res-row total"><span>Utilidad Bruta:</span><span>${((balance?.ingresos || 0) - (balance?.costos || 0)).toLocaleString()}</span></div>
              <div className="res-row"><span>Gastos de Operación:</span><span>${balance?.gastos?.toLocaleString() || '0.00'}</span></div>
              <div className="res-row final"><span>Utilidad Neta:</span><span>${((balance?.ingresos || 0) - (balance?.costos || 0) - (balance?.gastos || 0)).toLocaleString()}</span></div>
            </div>
            <button onClick={() => setSeccion('MENU')} className="btn-back">Volver al Menú</button>
          </div>
        );

      default:
        return (
          <div className="menu-grid">
            <div className="menu-section-label">Operaciones Contables</div>
            <button onClick={() => setSeccion('REGISTRO_DIARIO_MANUAL')}>
              <span className="menu-icon">LD</span> Registro Diario
            </button>
            <button onClick={() => setSeccion('DEPRECIACION')}>
              <span className="menu-icon">DP</span> Depreciación
            </button>
            <button className="btn-caja-full" onClick={() => setSeccion('CAJA_CHICA')}>
              Arqueo de Caja Chica
            </button>
            
            <div className="menu-section-label">Reportes Financieros</div>
            <button onClick={() => setSeccion('LIBRO_DIARIO')}>
              <span className="menu-icon">DI</span> Libro Diario
            </button>
            <button onClick={() => setSeccion('LIBRO_MAYOR')}>
              <span className="menu-icon">MA</span> Libro Mayor
            </button>
            <button onClick={() => setSeccion('BALANZA')}>
              <span className="menu-icon">BC</span> Balanza de Comprobación
            </button>
            <button onClick={() => setSeccion('EDO_RESULTADOS')}>
              <span className="menu-icon">ER</span> Estado de Resultados
            </button>
            <button onClick={() => setSeccion('BALANCE_GRAL')}>
              <span className="menu-icon">BG</span> Balance General
            </button>
          </div>
        );
    }
  };

  return (
    <div className="app-container">
      {seccion === 'CAJA_CHICA' ? (
        <ArqueoCaja onVolver={() => { setSeccion('MENU'); fetchBalance(); }} />
      ) : (
        <>
          <header className="app-header">
            <h1>AGAPE, S.A. DE C.V.</h1>
            <p>Sistema Contable Integral - {balance?.nombre || "Erick Gamaliel Fuentes Rodriguez"}</p>
            <span className="badge">Plataforma ERP</span>
          </header>
          
          <main className="app-body">
            {renderFormulario()}
            {seccion === 'BALANCE_GRAL' && (
              <div style={{ marginTop: '2.5rem', paddingTop: '2.5rem', borderTop: '2px dashed var(--border)' }}>
                <BalanceGeneral data={balance} />
                <button onClick={() => setSeccion('MENU')} className="btn-back">Cerrar Balance</button>
              </div>
            )}
          </main>
          
          <ChatbotNIF />
        </>
      )}
    </div>
  );
}

export default App;