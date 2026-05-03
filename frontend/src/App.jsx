import React, { useState, useEffect } from 'react';
import BalanceGeneral from './components/BalanceGeneral';
import ChatbotNIF from './components/ChatbotNIF';
import ArqueoCaja from './components/ArqueoCaja/ArqueoCaja';

/**
 * SISTEMA CONTABLE INTEGRAL - AGAPE, S.A. DE C.V.
 * Alumno: Erick Gamaliel Fuentes Rodriguez
 * Institución: UNACH - Ingeniería en Desarrollo y Tecnologías de Software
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
          <div className="form-container" style={{ maxWidth: '650px' }}>
            <h3>Nuevo Asiento Manual (Libro Diario)</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input type="number" placeholder="Folio" style={{ flex: 1 }} value={formData.folio} onChange={e => setFormData({ ...formData, folio: e.target.value })} />
              <input type="date" style={{ flex: 2 }} value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} />
            </div>
            <input type="text" placeholder="Concepto / Glosa" value={formData.glosa} onChange={e => setFormData({ ...formData, glosa: e.target.value })} />
            <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
              <input type="text" placeholder="Cuenta" value={formData.cuenta} onChange={e => setFormData({ ...formData, cuenta: e.target.value.toUpperCase() })} style={{ flex: 2 }} />
              <input type="number" placeholder="Monto" value={formData.cantidad} onChange={e => setFormData({ ...formData, cantidad: e.target.value })} style={{ flex: 1 }} />
              <select value={formData.tipoMov} onChange={e => setFormData({ ...formData, tipoMov: e.target.value })}>
                <option value="CARGO">Debe</option>
                <option value="ABONO">Haber</option>
              </select>
              <button onClick={() => {
                if (!formData.cuenta || !formData.cantidad) return alert("Ingrese cuenta y monto");
                setMovimientosTemp([...movimientosTemp, { cuenta: formData.cuenta, monto: parseFloat(formData.cantidad), tipo: formData.tipoMov }]);
                setFormData({ ...formData, cuenta: '', cantidad: '' });
              }}>+</button>
            </div>
            <ul style={{ textAlign: 'left', fontSize: '0.85rem', background: '#f8fafc', padding: '10px', borderRadius: '5px' }}>
              {movimientosTemp.map((m, i) => <li key={i}><strong>{m.tipo}:</strong> {m.cuenta} - ${m.monto.toLocaleString()}</li>)}
            </ul>
            <button onClick={() => enviarOperacion('registrar_asiento_manual', {
              folio: formData.folio,
              fecha: formData.fecha,
              glosa: formData.glosa,
              movimientos: movimientosTemp
            })}>Guardar Asiento Completo</button>
            <button onClick={() => setSeccion('MENU')} className="btn-secondary">Cancelar</button>
          </div>
        );

      case 'BALANZA':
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
          <div className="form-container" style={{ maxWidth: '950px' }}>
            <h3>Balanza de Comprobación</h3>
            <table className="report-table">
              <thead>
                <tr><th>Cuenta</th><th>Mov. Deudor</th><th>Mov. Acreedor</th><th>Saldo Deudor</th><th>Saldo Acreedor</th></tr>
              </thead>
              <tbody>
                {balanzaFilas.map((f, i) => (
                  <tr key={i}><td>{f.c}</td><td>$ {f.debe.toLocaleString()}</td><td>$ {f.haber.toLocaleString()}</td><td>$ {f.sD.toLocaleString()}</td><td>$ {f.sA.toLocaleString()}</td></tr>
                ))}
                <tr style={{ fontWeight: 'bold', background: '#f1f5f9' }}>
                  <td>SUMAS IGUALES</td><td>$ {tD.toLocaleString()}</td><td>$ {tA.toLocaleString()}</td><td>$ {tSD.toLocaleString()}</td><td>$ {tSA.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
            <button onClick={() => setSeccion('MENU')} style={{ marginTop: '15px' }}>Volver</button>
          </div>
        );

      case 'DEPRECIACION':
        const tasa = TASAS_LEY[formData.producto] || 0;
        const inversion = parseFloat(formData.inversionInicial) || 0;
        const depAnual = inversion * tasa;
        const depMensual = depAnual / 12;
        const totalAsiento = depMensual * (parseInt(formData.mesesADepreciar) || 1);

        return (
          <div className="form-container">
            <h3>Reporte de Depreciación (Cálculo)</h3>
            <div className="field">
              <label>Activo Fijo:</label>
              <select value={formData.producto} onChange={e => setFormData({ ...formData, producto: e.target.value })}>
                <option value="">-- Seleccionar Activo --</option>
                {Object.keys(TASAS_LEY).map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Inversión Inicial (MOI):</label>
              <input type="number" placeholder="$ 0.00" value={formData.inversionInicial} onChange={e => setFormData({ ...formData, inversionInicial: e.target.value })} />
            </div>
            {formData.producto && (
              <div className="info-box" style={{ background: '#f0f9ff', padding: '15px', borderRadius: '8px', margin: '10px 0', fontSize: '0.9rem', borderLeft: '4px solid #0ea5e9', textAlign: 'left' }}>
                <p><strong>Porcentaje de Ley:</strong> {tasa * 100}%</p>
                <p><strong>Depreciación Anual:</strong> $ {depAnual.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                <p><strong>Depreciación Mensual:</strong> $ {depMensual.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              </div>
            )}
            <div className="field">
              <label>Meses a depreciar:</label>
              <input type="number" value={formData.mesesADepreciar} onChange={e => setFormData({ ...formData, mesesADepreciar: e.target.value })} />
            </div>
            <button className="btn-primary" style={{ background: '#059669' }} onClick={() => {
              if (!formData.producto || inversion <= 0) return alert("Complete los datos");
              enviarOperacion('registrar_depreciacion', { activo: formData.producto, monto: totalAsiento });
            }}>Registrar en Diario (${totalAsiento.toLocaleString()})</button>
            <button onClick={() => setSeccion('MENU')} className="btn-secondary">Volver</button>
          </div>
        );

      case 'LIBRO_MAYOR':
        const cuentasMayor = [...new Set(balance?.libroDiario?.flatMap(a => a.movimientos.map(m => m.cuenta)))];
        return (
          <div className="form-container" style={{ maxWidth: '900px' }}>
            <h3>Libro Mayor (Esquemas T)</h3>
            <div className="mayor-grid">
              {cuentasMayor.map(cuenta => {
                const movs = balance.libroDiario.flatMap(a => a.movimientos).filter(m => m.cuenta === cuenta);
                const saldo = movs.reduce((acc, m) => m.tipo === 'CARGO' ? acc + m.monto : acc - m.monto, 0);
                return (
                  <div key={cuenta} className="t-account">
                    <div className="t-header">{cuenta}</div>
                    <div className="t-body">
                      <div className="t-debe">
                        {movs.filter(m => m.tipo === 'CARGO').map((m, i) => <div key={i}>$ {m.monto.toLocaleString()}</div>)}
                      </div>
                      <div className="t-haber">
                        {movs.filter(m => m.tipo === 'ABONO').map((m, i) => <div key={i}>$ {m.monto.toLocaleString()}</div>)}
                      </div>
                    </div>
                    <div className="t-footer">
                      <div className="t-left">{saldo > 0 ? `SD: $${saldo.toLocaleString()}` : ''}</div>
                      <div className="t-right">{saldo < 0 ? `SA: $${Math.abs(saldo).toLocaleString()}` : ''}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setSeccion('MENU')} style={{ marginTop: '15px' }}>Volver</button>
          </div>
        );

      case 'LIBRO_DIARIO':
        return (
          <div className="form-container" style={{ maxWidth: '950px' }}>
            <h3>Libro Diario - AGAPE, S.A. DE C.V.</h3>
            <table className="report-table">
              <thead>
                <tr><th>Fecha</th><th>Folio</th><th>Concepto / Cuentas</th><th>Debe ($)</th><th>Haber ($)</th></tr>
              </thead>
              <tbody>
                {balance?.libroDiario?.map((asiento, i) => (
                  <React.Fragment key={i}>
                    <tr style={{ backgroundColor: '#f1f5f9', fontWeight: 'bold' }}>
                      <td>{asiento.fecha}</td><td>{asiento.folio}</td><td colSpan="3">{asiento.glosa}</td>
                    </tr>
                    {asiento.movimientos.map((m, j) => (
                      <tr key={`${i}-${j}`}>
                        <td></td><td></td>
                        <td style={{ paddingLeft: m.tipo === 'ABONO' ? '40px' : '10px', fontStyle: m.tipo === 'ABONO' ? 'italic' : 'normal' }}>{m.cuenta}</td>
                        <td style={{ textAlign: 'right' }}>{m.tipo === 'CARGO' ? m.monto.toLocaleString() : '-'}</td>
                        <td style={{ textAlign: 'right' }}>{m.tipo === 'ABONO' ? m.monto.toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            <button onClick={() => setSeccion('MENU')} style={{ marginTop: '15px' }}>Volver</button>
          </div>
        );

      case 'EDO_RESULTADOS':
        return (
          <div className="form-container">
            <h3>Estado de Resultados</h3>
            <div className="edo-res-grid">
              <div className="res-row"><span>(+) Ingresos:</span><span>${balance?.ingresos?.toLocaleString() || '0.00'}</span></div>
              <div className="res-row"><span>(-) Costos:</span><span>${balance?.costos?.toLocaleString() || '0.00'}</span></div>
              <div className="res-row total"><span>(=) Utilidad Bruta:</span><span>${((balance?.ingresos || 0) - (balance?.costos || 0)).toLocaleString()}</span></div>
              <div className="res-row"><span>(-) Gastos:</span><span>${balance?.gastos?.toLocaleString() || '0.00'}</span></div>
              <div className="res-row total final"><span>UTILIDAD NETA:</span><span>${((balance?.ingresos || 0) - (balance?.costos || 0) - (balance?.gastos || 0)).toLocaleString()}</span></div>
            </div>
            <button onClick={() => setSeccion('MENU')}>Volver</button>
          </div>
        );

      default:
        return (
          <div className="menu-grid">
            <h4 className="span-2">Operaciones Contables</h4>
            <button onClick={() => setSeccion('REGISTRO_DIARIO_MANUAL')}>Registrar Asiento (Diario)</button>
            <button onClick={() => setSeccion('DEPRECIACION')}>Calcular Depreciación</button>
            <button
              onClick={() => setSeccion('CAJA_CHICA')}
              style={{ background: 'linear-gradient(135deg, #064e3b, #065f46)', gridColumn: 'span 2', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              💰 Arqueo de Caja Chica
            </button>
            <h4 className="span-2">Estados Financieros</h4>
            <button className="btn-report" onClick={() => setSeccion('LIBRO_DIARIO')}>Libro Diario</button>
            <button className="btn-report" onClick={() => setSeccion('LIBRO_MAYOR')}>Libro Mayor</button>
            <button className="btn-report" onClick={() => setSeccion('BALANZA')}>Balanza Comprobación</button>
            <button className="btn-report" onClick={() => setSeccion('EDO_RESULTADOS')}>Estado de Resultados</button>
            <button className="btn-report" onClick={() => setSeccion('BALANCE_GRAL')}>Balance General</button>
          </div>
        );
    }
  };

  return (
    <div className="app-container">
      {/* Módulo Caja Chica — toma toda la pantalla cuando está activo */}
      {seccion === 'CAJA_CHICA' ? (
        <ArqueoCaja onVolver={() => { setSeccion('MENU'); fetchBalance(); }} />
      ) : (
        <>
          <header>
            <h1>AGAPE, S.A. DE C.V.</h1>
            <p><strong>{balance?.nombre || "Erick Gamaliel Fuentes Rodriguez"}</strong></p>
          </header>
          {renderFormulario()}
          {seccion === 'BALANCE_GRAL' && (
            <div style={{ marginTop: '40px' }}>
              <BalanceGeneral data={balance} />
              <center><button onClick={() => setSeccion('MENU')} className="menu-btn" style={{ marginTop: '15px' }}>Cerrar Reporte</button></center>
            </div>
          )}
          <ChatbotNIF />
        </>
      )}
      <style>{`
        .app-container { width: 100vw; min-height: 100vh; background: #f4f7f6; padding: 20px; color: #333; font-family: sans-serif; }
        header { text-align: center; margin-bottom: 30px; color: #1a365d; }
        .menu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; max-width: 700px; margin: auto; }
        .span-2 { grid-column: span 2; border-bottom: 2px solid #ccc; padding: 10px 0; font-weight: bold; }
        button { padding: 15px; background: #1a365d; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; }
        .btn-report { background: #2d3748; }
        .btn-secondary { background: #cbd5e0; color: #333; margin-top: 10px; }
        .form-container { max-width: 500px; margin: auto; background: white; padding: 25px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); display: flex; flex-direction: column; gap: 10px; }
        .field { display: flex; flex-direction: column; gap: 5px; text-align: left; }
        label { font-size: 0.9rem; font-weight: bold; }
        input, select { padding: 12px; border: 1px solid #ccc; border-radius: 6px; }
        .report-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85rem; background: white; }
        .report-table th, .report-table td { padding: 10px; border: 1px solid #cbd5e0; text-align: left; }
        .mayor-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 15px; }
        .t-account { border: 2px solid #1a365d; background: white; }
        .t-header { text-align: center; font-weight: bold; border-bottom: 2px solid #1a365d; padding: 5px; background: #f1f5f9; }
        .t-body { display: flex; min-height: 80px; font-size: 0.75rem; }
        .t-debe { width: 50%; border-right: 1px solid #1a365d; padding: 5px; text-align: left; }
        .t-haber { width: 50%; padding: 5px; text-align: right; }
        .t-footer { display: flex; justify-content: space-between; border-top: 1px solid #000; font-weight: bold; padding: 2px 5px; font-size: 0.8rem; }
        .edo-res-grid { background: #fff; padding: 15px; border: 1px solid #ddd; }
        .res-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .total { font-weight: bold; border-top: 1px solid #000; padding-top: 5px; }
        .final { color: #059669; border-top: 2px double #000; }
      `}</style>
    </div>
  );
}

export default App;