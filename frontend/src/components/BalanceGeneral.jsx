import React from 'react';

const BalanceGeneral = ({ data }) => {
    // Si la data viene anidada como { balance: { activo... } }, la extraemos
    const info = data?.balance ? data.balance : data;

    if (!info || !info.activo) return (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
            Esperando datos actualizados del Libro Diario...
        </div>
    );

    // Lógica para determinar si hay algo que mostrar
    const tieneDatos =
        Object.keys(info.activo).length > 0 ||
        Object.keys(info.pasivo).length > 0 ||
        Object.keys(info.patrimonio).length > 0;

    if (!tieneDatos) return <p style={{ textAlign: 'center' }}>No hay movimientos registrados para generar el balance.</p>;

    // Calculamos totales asegurando valores absolutos (naturaleza contable)
    // Usamos Math.abs porque en la lógica del código los abonos pueden guardarse negativos
    const totalActivo = Object.values(info.activo).reduce((a, b) => a + b, 0);
    const totalPasivo = Math.abs(Object.values(info.pasivo).reduce((a, b) => a + b, 0));
    const totalPatrimonio = Math.abs(Object.values(info.patrimonio).reduce((a, b) => a + b, 0));

    const totalPasivoMasCapital = totalPasivo + totalPatrimonio;

    return (
        <div style={{
            border: '1px solid #000',
            padding: '40px',
            backgroundColor: 'white',
            maxWidth: '900px',
            margin: '20px auto',
            boxShadow: '0 0 10px rgba(0,0,0,0.1)',
            color: '#000',
            fontFamily: 'serif' // Estilo más formal para estados financieros
        }}>

            {/* ENCABEZADO */}
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '2px' }}>AGAPE, S.A. DE C.V.</h2>
                <h3 style={{ margin: '5px 0' }}>Estado de Situación Financiera</h3>
                <p style={{ margin: 0 }}>Al {new Date().toLocaleDateString()}</p>
                <hr style={{ border: '1px solid #000', marginTop: '15px' }} />
            </div>

            {/* CUERPO DEL BALANCE */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>

                {/* COLUMNA IZQUIERDA: ACTIVO */}
                <div style={{ width: '45%' }}>
                    <h4 style={{ borderBottom: '1px solid #000', marginBottom: '10px', paddingBottom: '5px' }}>ACTIVO</h4>
                    <div style={{ paddingLeft: '10px', minHeight: '150px' }}>
                        {Object.entries(info.activo).map(([cuenta, valor]) => (
                            <div key={cuenta} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '13px' }}>
                                <span style={{ textTransform: 'uppercase' }}>{cuenta}</span>
                                <span>$ {valor.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        marginTop: '20px',
                        fontWeight: 'bold',
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #000',
                        borderBottom: '3px double #000',
                        padding: '8px 0'
                    }}>
                        <span>TOTAL ACTIVO</span>
                        <span>$ {totalActivo.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>

                {/* COLUMNA DERECHA: PASIVO Y CAPITAL */}
                <div style={{ width: '45%' }}>
                    {/* PASIVO */}
                    <h4 style={{ borderBottom: '1px solid #000', marginBottom: '10px', paddingBottom: '5px' }}>PASIVO</h4>
                    <div style={{ paddingLeft: '10px', minHeight: '60px' }}>
                        {Object.entries(info.pasivo).map(([cuenta, valor]) => (
                            <div key={cuenta} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '13px' }}>
                                <span style={{ textTransform: 'uppercase' }}>{cuenta}</span>
                                <span>$ {Math.abs(valor).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        textAlign: 'right',
                        fontWeight: 'bold',
                        borderTop: '1px solid #000',
                        marginBottom: '20px',
                        paddingTop: '5px',
                        fontSize: '13px'
                    }}>
                        <span>TOTAL PASIVO: $ {totalPasivo.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>

                    {/* CAPITAL */}
                    <h4 style={{ borderBottom: '1px solid #000', marginBottom: '10px', paddingBottom: '5px' }}>CAPITAL CONTABLE</h4>
                    <div style={{ paddingLeft: '10px', minHeight: '60px' }}>
                        {Object.entries(info.patrimonio).map(([cuenta, valor]) => (
                            <div key={cuenta} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '13px' }}>
                                <span style={{ textTransform: 'uppercase' }}>{cuenta}</span>
                                <span>$ {Math.abs(valor).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        marginTop: '20px',
                        fontWeight: 'bold',
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #000',
                        borderBottom: '3px double #000',
                        padding: '8px 0'
                    }}>
                        <span>TOTAL PASIVO + CAPITAL</span>
                        <span>$ {totalPasivoMasCapital.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>
            </div>

            {/* FIRMAS */}
            <div style={{ marginTop: '80px', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                <div style={{ width: '250px' }}>
                    <div style={{ borderTop: '1px solid #000', marginBottom: '5px' }}></div>
                    <p style={{ fontSize: '12px', margin: 0, fontWeight: 'bold' }}>Erick Gamaliel Fuentes Rodriguez</p>
                    <p style={{ fontSize: '10px', margin: 0, color: '#444' }}>Gerente General / Elaboró</p>
                </div>
                <div style={{ width: '250px' }}>
                    <div style={{ borderTop: '1px solid #000', marginBottom: '5px' }}></div>
                    <p style={{ fontSize: '12px', margin: 0, fontWeight: 'bold' }}>Nuria Gonzales Zuñiga</p>
                    <p style={{ fontSize: '10px', margin: 0, color: '#444' }}>Contador Externo / Revisó</p>
                </div>
            </div>

            {/* INDICADOR DE CUADRE (Solo visible si hay error) */}
            {Math.abs(totalActivo - totalPasivoMasCapital) > 0.01 && (
                <div style={{
                    backgroundColor: '#fff5f5',
                    color: '#c53030',
                    padding: '10px',
                    borderRadius: '5px',
                    textAlign: 'center',
                    marginTop: '30px',
                    fontSize: '12px',
                    border: '1px solid #feb2b2'
                }}>
                    <strong>Aviso:</strong> El Balance presenta una diferencia de $ {Math.abs(totalActivo - totalPasivoMasCapital).toLocaleString()}.
                    Verifique que sus cargos y abonos en el Libro Diario estén cuadrados.
                </div>
            )}
        </div>
    );
};

export default BalanceGeneral;