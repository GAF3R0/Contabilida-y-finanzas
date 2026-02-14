import React from 'react';

const BalanceGeneral = ({ data }) => {
    if (!data) return null;


    const tieneDatos =
        Object.keys(data.activo).length > 0 ||
        Object.keys(data.pasivo).length > 0 ||
        Object.keys(data.patrimonio).length > 0;

    if (!tieneDatos) return null;

    const totalActivo = Object.values(data.activo).reduce((a, b) => a + b, 0);
    const totalPasivo = Object.values(data.pasivo).reduce((a, b) => a + b, 0);
    const totalPatrimonio = Object.values(data.patrimonio).reduce((a, b) => a + b, 0);

    return (
        <div style={{
            border: '1px solid #000',
            padding: '40px',
            backgroundColor: 'white',
            maxWidth: '900px',
            margin: '20px auto',
            boxShadow: '0 0 10px rgba(0,0,0,0.1)',
            color: '#000'
        }}>

            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0, textTransform: 'uppercase' }}>AGAPE, S.A. DE C.V.</h2>
                <h3 style={{ margin: '5px 0' }}>Estado de Situación Financiera</h3>
                <p style={{ margin: 0 }}>Al 14 de Febrero de 2026</p>
                <p><strong>Último Movimiento:</strong> {data.historial}</p>
                <hr style={{ border: '1px solid #000' }} />
            </div>


            <div style={{ display: 'flex', justifyContent: 'space-between' }}>

                <div style={{ width: '45%' }}>
                    <h4 style={{ borderBottom: '1px solid #000', marginBottom: '10px' }}>ACTIVO</h4>
                    <div style={{ paddingLeft: '10px', minHeight: '100px' }}>
                        {Object.entries(data.activo).map(([cuenta, valor]) => (
                            <div key={cuenta} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                <span style={{ textTransform: 'uppercase' }}>{cuenta}</span>
                                <span>$ {valor.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        marginTop: '20px',
                        fontWeight: 'bold',
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '2px double #000',
                        paddingTop: '5px'
                    }}>
                        <span>TOTAL ACTIVO</span>
                        <span>$ {totalActivo.toLocaleString()}</span>
                    </div>
                </div>


                <div style={{ width: '45%' }}>
                    <h4 style={{ borderBottom: '1px solid #000', marginBottom: '10px' }}>PASIVO</h4>
                    <div style={{ paddingLeft: '10px', minHeight: '50px' }}>
                        {Object.entries(data.pasivo).map(([cuenta, valor]) => (
                            <div key={cuenta} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                <span style={{ textTransform: 'uppercase' }}>{cuenta}</span>
                                <span>$ {valor.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        marginTop: '10px',
                        fontWeight: 'bold',
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #000',
                        paddingTop: '5px'
                    }}>
                        <span>TOTAL PASIVO</span>
                        <span>$ {totalPasivo.toLocaleString()}</span>
                    </div>

                    <h4 style={{ borderBottom: '1px solid #000', marginTop: '30px', marginBottom: '10px' }}>CAPITAL</h4>
                    <div style={{ paddingLeft: '10px', minHeight: '50px' }}>
                        {Object.entries(data.patrimonio).map(([cuenta, valor]) => (
                            <div key={cuenta} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                <span style={{ textTransform: 'uppercase' }}>{cuenta}</span>
                                <span>$ {valor.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        marginTop: '20px',
                        fontWeight: 'bold',
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '2px double #000',
                        paddingTop: '5px'
                    }}>
                        <span>TOTAL PASIVO + CAPITAL</span>
                        <span>$ {(totalPasivo + totalPatrimonio).toLocaleString()}</span>
                    </div>
                </div>
            </div>


            <div style={{ marginTop: '60px', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                <div>
                    <div style={{ borderTop: '1px solid #000', width: '200px', marginBottom: '5px' }}></div>
                    <p style={{ fontSize: '12px', margin: 0, fontWeight: 'bold' }}>Erick Gamaliel Fuentes Rodriguez</p>
                    <p style={{ fontSize: '10px', margin: 0 }}>Propietario</p>
                </div>
                <div>
                    <div style={{ borderTop: '1px solid #000', width: '200px', marginBottom: '5px' }}></div>
                    <p style={{ fontSize: '12px', margin: 0, fontWeight: 'bold' }}>Nuria Gonzales Zuñiga</p>
                    <p style={{ fontSize: '10px', margin: 0 }}>Supervisora / Revisado por</p>
                </div>
            </div>


            {totalActivo !== (totalPasivo + totalPatrimonio) && (
                <div style={{ color: 'red', textAlign: 'center', marginTop: '20px', fontSize: '12px' }}>
                    * El balance no está cuadrado. Verifique sus registros.
                </div>
            )}
        </div>
    );
};

export default BalanceGeneral;