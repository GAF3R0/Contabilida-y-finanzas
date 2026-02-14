import React, { useState, useEffect } from 'react';
import BalanceGeneral from './components/BalanceGeneral';

function App() {
  const [balance, setBalance] = useState(null);
  const [seccion, setSeccion] = useState('MENU');
  const [formData, setFormData] = useState({ producto: '', cantidad: '', precio: '', cuenta: '', categoria: 'activo' });

  const API_URL = "http://localhost:5000/api";

  const fetchBalance = async () => {
    const res = await fetch(`${API_URL}/balance`);
    const data = await res.json();
    setBalance(data);
  };

  // Se añade el parámetro 'regresarMenu' para controlar la navegación
  const enviarOperacion = async (endpoint, payload, regresarMenu = true) => {
    const res = await fetch(`${API_URL}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    setBalance(data.balance || data);

    if (regresarMenu) {
      setSeccion('MENU');
    }

    // Limpieza de campos manteniendo la categoría actual
    setFormData({ ...formData, producto: '', cantidad: '', precio: '', cuenta: '' });
  };

  useEffect(() => { fetchBalance(); }, []);

  const renderFormulario = () => {
    switch (seccion) {
      case 'APERTURA':
        return (
          <div className="form-container">
            <h3>Asiento de Apertura</h3>
            <label>Tipo de Cuenta:</label>
            <select
              value={formData.categoria}
              onChange={e => setFormData({ ...formData, categoria: e.target.value })}
              style={{ padding: '10px', marginBottom: '10px', borderRadius: '6px' }}
            >
              <option value="activo">Activo</option>
              <option value="pasivo">Pasivo</option>
              <option value="patrimonio">Capital</option>
            </select>

            <input
              type="text"
              placeholder="Cuenta (Ej: CAJA)"
              value={formData.cuenta}
              onChange={e => setFormData({ ...formData, cuenta: e.target.value.toUpperCase() })}
            />
            <input
              type="number"
              placeholder="Monto $"
              value={formData.cantidad}
              onChange={e => setFormData({ ...formData, cantidad: e.target.value })}
            />

            <button onClick={() => enviarOperacion('transaccion_libre', {
              categoria: formData.categoria,
              cuenta: formData.cuenta,
              cantidad: formData.cantidad
            }, false)}>
              Registrar Cuenta
            </button>
            <button onClick={() => setSeccion('MENU')} style={{ backgroundColor: '#ccc', color: '#000' }}>
              Finalizar y Volver
            </button>
          </div>
        );

      case 'COMPRA_CONTADO':
      case 'COMPRA_CREDITO':
      case 'COMPRA_MIXTA':
        const titulos = {
          'COMPRA_CONTADO': 'Compra a Contado',
          'COMPRA_CREDITO': 'Compra a Crédito',
          'COMPRA_MIXTA': 'Compra Mixta (30/70)'
        };
        const tiposBackend = {
          'COMPRA_CONTADO': 'CONTADO',
          'COMPRA_CREDITO': 'CREDITO',
          'COMPRA_MIXTA': 'MIXTA'
        };

        return (
          <div className="form-container">
            <h3>Registro de {titulos[seccion]}</h3>
            <label>¿Qué está adquiriendo?</label>
            <select
              value={formData.producto}
              onChange={e => setFormData({ ...formData, producto: e.target.value })}
              style={{ padding: '10px', marginBottom: '10px' }}
            >
              <option value="">-- Seleccione una cuenta --</option>
              <option value="MERCANCIA">Mercancía (Inventarios)</option>
              <option value="EQUIPO DE REFRIGERACION">Equipo de Refrigeración</option>
              <option value="EQUIPO DE COMPUTO">Equipo de Cómputo</option>
              <option value="EQUIPO DE TRANSPORTE">Equipo de Transporte</option>
              <option value="EDIFICIOS">Edificios</option>
              <option value="MOBILIARIO Y EQUIPO">Mobiliario y Equipo</option>
            </select>

            <input type="number" placeholder="Cantidad" value={formData.cantidad} onChange={e => setFormData({ ...formData, cantidad: e.target.value })} />
            <input type="number" placeholder="Precio Unitario" value={formData.precio} onChange={e => setFormData({ ...formData, precio: e.target.value })} />

            <button onClick={() => enviarOperacion('compra_inteligente', { ...formData, tipo: tiposBackend[seccion] })}>
              Registrar Compra
            </button>
            <button onClick={() => setSeccion('MENU')}>Volver</button>
          </div>
        );

      case 'ANTICIPO':
        return (
          <div className="form-container">
            <h3>Registro de Venta con Anticipo</h3>
            <input
              type="number"
              placeholder="Monto del Anticipo"
              value={formData.cantidad}
              onChange={e => setFormData({ ...formData, cantidad: e.target.value })}
            />
            {/* Enviamos un objeto específico con la cantidad parseada */}
            <button onClick={() => enviarOperacion('anticipo_cliente', { cantidad: formData.cantidad })}>
              Registrar Anticipo
            </button>
            <button onClick={() => setSeccion('MENU')}>Volver</button>
          </div>
        );

      default:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', maxWidth: '600px', margin: 'auto' }}>
            <button className="menu-btn" onClick={() => setSeccion('APERTURA')}>Asiento de Apertura</button>
            <button className="menu-btn" onClick={() => setSeccion('COMPRA_CONTADO')}>Compra a Contado</button>
            <button className="menu-btn" onClick={() => setSeccion('COMPRA_CREDITO')}>Compra a Crédito</button>
            <button className="menu-btn" onClick={() => setSeccion('COMPRA_MIXTA')}>Compra Combinada</button>
            <button className="menu-btn" onClick={() => setSeccion('ANTICIPO')}>Venta con Anticipo</button>
          </div>
        );
    }
  };

  return (
    <div style={{ width: '100vw', minHeight: '100vh', backgroundColor: '#f4f7f6', padding: '20px', color: '#333' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ color: '#1a365d', fontSize: '2.5rem' }}>Panel de Control Contable</h1>
        <p>Seleccione la operación a realizar para <strong>AGAPE, S.A. DE C.V.</strong></p>
      </header>

      {renderFormulario()}

      <div style={{ marginTop: '50px' }}>
        <BalanceGeneral data={balance} />
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .menu-btn {
          padding: 20px;
          background-color: #1a365d;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: bold;
          transition: transform 0.2s;
        }
        .menu-btn:hover { transform: scale(1.05); background-color: #2c5282; }
        .form-container {
          max-width: 500px;
          margin: auto;
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        input { padding: 12px; border: 1px solid #cbd5e0; border-radius: 6px; }
      `}} />
    </div>
  );
}

export default App;