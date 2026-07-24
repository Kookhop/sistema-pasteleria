import React, { useState, useEffect } from 'react';
import logoFer from './logo.png';

function App() {
  const [autenticado, setAutenticado] = useState(false);
  const [userLogin, setUserLogin] = useState('');
  const [passLogin, setPassLogin] = useState('');
  const [errorLogin, setErrorLogin] = useState('');

  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  
  // Categoría "postres" agregada en la lista
  const tiposProductos = ['pasteles', 'postres', 'raspados', 'frappes', 'velas', 'cucharas', 'globos'];
  const [productoActivo, setProductoActivo] = useState('pasteles');

  const [nombreNuevo, setNombreNuevo] = useState('');
  const [precioNuevo, setPrecioNuevo] = useState('');
  const [stockNuevo, setStockNuevo] = useState('');
  const [tipoNuevo, setTipoNuevo] = useState('pasteles');

  const [idEditando, setIdEditando] = useState(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [precioEditado, setPrecioEditado] = useState('');
  const [stockEditado, setStockEditado] = useState('');

  const fechaHoy = new Date().toISOString().split('T')[0];
  const [fechaFiltro, setFechaFiltro] = useState(fechaHoy);

  const cargarDatos = () => {
    fetch('http://localhost:5000/api/productos')
      .then(res => res.json())
      .then(data => setProductos(data))
      .catch(err => console.error("Error al cargar productos del backend:", err));

    fetch(`http://localhost:5000/api/ventas/filtradas?fecha=${fechaFiltro}`)
      .then(res => res.json())
      .then(data => setVentas(data))
      .catch(err => console.error("Error al cargar ventas del backend:", err));
  };

  useEffect(() => {
    if (autenticado) {
      cargarDatos();
    }
  }, [autenticado, mensaje, fechaFiltro]);

  const manejarLogin = (e) => {
    e.preventDefault();
    fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: userLogin, password: passLogin })
    })
    .then(res => res.json())
    .then(data => {
      if (data.exito) {
        setAutenticado(true);
      } else {
        setErrorLogin('Usuario o contraseña incorrectos');
      }
    })
    .catch(() => setErrorLogin('Error de conexión con el servidor.'));
  };

  const registrarVenta = (producto) => {
    if (producto.stock <= 0) {
      alert("¡Producto agotado!");
      return;
    }

    fetch('http://localhost:5000/api/ventas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ producto_id: producto.id, cantidad: 1, precio: producto.precio })
    })
    .then(res => res.json())
    .then(data => {
      setMensaje(`¡Venta registrada! +$${data.total} MXN`);
      cargarDatos();
      setTimeout(() => setMensaje(''), 2500);
    });
  };

  const agregarProducto = (e) => {
    e.preventDefault();
    if (!nombreNuevo || !precioNuevo || !stockNuevo) return;

    fetch('http://localhost:5000/api/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: nombreNuevo,
        precio: parseFloat(precioNuevo),
        stock: parseInt(stockNuevo),
        categoria: tipoNuevo
      })
    })
    .then(res => res.json())
    .then(() => {
      setMensaje(`"${nombreNuevo}" agregado con éxito.`);
      setNombreNuevo(''); setPrecioNuevo(''); setStockNuevo('');
      cargarDatos();
      setTimeout(() => setMensaje(''), 2500);
    });
  };

  const guardarEdicion = (id) => {
    if (!nombreEditado || !precioEditado || !stockEditado) return;

    fetch(`http://localhost:5000/api/productos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: nombreEditado,
        precio: parseFloat(precioEditado),
        stock: parseInt(stockEditado)
      })
    })
    .then(res => res.json())
    .then(() => {
      setMensaje('Producto actualizado.');
      setIdEditando(null);
      cargarDatos();
      setTimeout(() => setMensaje(''), 2500);
    });
  };

  const eliminarProducto = (id, nombre) => {
    if (window.confirm(`¿Estás segura de que quieres borrar "${nombre}" de la vitrina?`)) {
      fetch(`http://localhost:5000/api/productos/${id}`, {
        method: 'DELETE'
      })
      .then(res => res.json())
      .then(data => {
        setMensaje(data.mensaje || 'Producto eliminado correctamente.');
        cargarDatos();
        setTimeout(() => setMensaje(''), 2500);
      })
      .catch(() => alert('Error de conexión al intentar eliminar el producto'));
    }
  };

  const imprimirTicket = () => {
    const ventanaImpresion = window.open('', '_blank');
    ventanaImpresion.document.write(`
      <html>
        <head>
          <title>Ticket de Caja</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 20px; width: 280px; margin: 0 auto; color: #000; }
            .centro { text-align: center; }
            .linea { border-bottom: 1px dashed #000; margin: 10px 0; }
            table { width: 100%; font-size: 14px; }
            .derecha { text-align: right; }
          </style>
        </head>
        <body>
          <h3 class="centro">PASTELES Y POSTRES FER</h3>
          <p class="centro">CORTE DE CAJA<br>Fecha: ${fechaFiltro}</p>
          <div class="linea"></div>
          <table>
            <thead>
              <tr>
                <th>Prod</th>
                <th class="derecha">Cant</th>
                <th class="derecha">Total</th>
              </tr>
            </thead>
            <tbody>
              ${ventas.map(v => `
                <tr>
                  <td>${v.nombre.substring(0, 12)}</td>
                  <td class="derecha">${v.cantidad}</td>
                  <td class="derecha">$${v.total}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="linea"></div>
          <h4 class="derecha">TOTAL EN CAJA: $${totalGanancias.toFixed(2)} MXN</h4>
          <p class="centro" style="margin-top:25px;">¡Gracias por su preferencia!</p>
          <script>window.print();</script>
        </body>
      </html>
    `);
    ventanaImpresion.document.close();
  };

  const activarEdicion = (producto) => {
    setIdEditando(producto.id);
    setNombreEditado(producto.nombre);
    setPrecioEditado(producto.precio);
    setStockEditado(producto.stock);
  };

  const totalGanancias = ventas.reduce((suma, venta) => suma + parseFloat(venta.total), 0);
  
  const productosFiltrados = productos.filter(p => {
    const propTipo = p.producto || p.categoria || '';
    return propTipo.toLowerCase() === productoActivo.toLowerCase();
  });

  if (!autenticado) {
    return (
      <div style={{ minHeight: '100vh', width: '100vw', backgroundColor: '#0c0c0c', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: 0, padding: 0, boxSizing: 'border-box', position: 'fixed', top: 0, left: 0, fontFamily: '"Segoe UI", Roboto, sans-serif' }}>
        <div style={{ 
          background: '#161616', 
          padding: '40px 35px', 
          borderRadius: '20px', 
          width: '100%', 
          maxWidth: '420px', 
          boxShadow: '0 15px 35px rgba(0,0,0,0.6)', 
          border: '1px solid rgba(255, 209, 220, 0.15)', 
          textAlign: 'center',
          boxSizing: 'border-box'
        }}>
          <div style={{ marginBottom: '25px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <img 
              src={logoFer} 
              alt="Logo Pasteles y Postres Fer" 
              style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #ffd1dc', boxShadow: '0 4px 15px rgba(255,209,220,0.3)', marginBottom: '15px' }} 
            />
            <h1 style={{ color: '#ffd1dc', fontSize: '22px', margin: '0 0 5px 0', fontWeight: '700', letterSpacing: '1px' }}>PASTELES Y POSTRES FER</h1>
            <p style={{ color: '#888', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>Acceso al Sistema</p>
          </div>
          
          {errorLogin && (
            <div style={{ background: 'rgba(231, 76, 60, 0.15)', border: '1px solid #e74c3c', color: '#ff6b6b', padding: '12px', borderRadius: '10px', fontSize: '13px', marginBottom: '20px', fontWeight: '600' }}>
              {errorLogin}
            </div>
          )}

          <form onSubmit={manejarLogin}>
            <div style={{ marginBottom: '20px', textAlign: 'left' }}>
              <label style={{ color: '#bbb', fontSize: '13px', display: 'block', marginBottom: '8px', fontWeight: '600' }}>Usuario:</label>
              <input 
                type="text" 
                value={userLogin} 
                onChange={e => setUserLogin(e.target.value)} 
                style={{ width: '100%', padding: '14px 16px', borderRadius: '10px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} 
                placeholder="Ej. admin" 
                required 
              />
            </div>

            <div style={{ marginBottom: '30px', textAlign: 'left' }}>
              <label style={{ color: '#bbb', fontSize: '13px', display: 'block', marginBottom: '8px', fontWeight: '600' }}>Contraseña:</label>
              <input 
                type="password" 
                value={passLogin} 
                onChange={e => setPassLogin(e.target.value)} 
                style={{ width: '100%', padding: '14px 16px', borderRadius: '10px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', fontSize: '15px', outline: 'none' }} 
                placeholder="••••••••" 
                required 
              />
            </div>

            <button 
              type="submit" 
              style={{ width: '100%', padding: '15px', background: '#ffd1dc', color: '#111', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px', boxShadow: '0 4px 15px rgba(255, 209, 220, 0.3)', letterSpacing: '0.5px' }}
            >
              Ingresar al Sistema
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', width: '100vw', backgroundColor: '#f4f5f7', padding: '20px', boxSizing: 'border-box', fontFamily: '"Segoe UI", Roboto, sans-serif', margin: 0, position: 'absolute', top: 0, left: 0, overflowX: 'hidden' }}>
      
      {/* HEADER DE ANCHO COMPLETO */}
      <header style={{ background: '#111111', color: '#FFF', padding: '20px 30px', borderRadius: '16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img 
            src={logoFer} 
            alt="Logo Fer" 
            style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #ffd1dc' }} 
          />
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', letterSpacing: '1px', fontWeight: '700', color: '#ffd1dc' }}>PASTELES Y POSTRES FER</h1>
            <p style={{ margin: '4px 0 0 0', color: '#a0a0a0', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Gestión de Inventario y Caja</p>
          </div>
        </div>

        <div>
          <button onClick={() => setAutenticado(false)} style={{ background: 'transparent', border: '1px solid #ffd1dc', color: '#ffd1dc', padding: '9px 18px', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
            Cerrar Sesión 🔒
          </button>
        </div>
      </header>

      {mensaje && (
        <div style={{ background: '#ffd1dc', color: '#4a3b3e', padding: '14px', borderRadius: '12px', marginBottom: '20px', fontWeight: 'bold', textAlign: 'center', border: '1px solid #ffb7c5', width: '100%', boxSizing: 'border-box' }}>
          {mensaje}
        </div>
      )}

      {/* GRILLA PRINCIPAL */}
      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '20px', marginBottom: '20px', width: '100%', boxSizing: 'border-box' }}>
        
        {/* FORMULARIO IZQUIERDO */}
        <div style={{ background: '#111111', color: '#fff', padding: '22px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.05)', height: 'fit-content', boxSizing: 'border-box', width: '100%' }}>
          <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#ffd1dc', borderBottom: '1px solid #222', paddingBottom: '10px', fontSize: '16px' }}>Nuevo Producto</h3>
          <form onSubmit={agregarProducto}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px', color: '#a0a0a0' }}>Nombre:</label>
              <input type="text" value={nombreNuevo} onChange={e => setNombreNuevo(e.target.value)} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', fontSize: '14px' }} placeholder="Ej. Gelatina de Fresa" required />
            </div>
            
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px', color: '#a0a0a0' }}>Productos:</label>
              <select value={tipoNuevo} onChange={e => setTipoNuevo(e.target.value)} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', fontSize: '14px' }}>
                {tiposProductos.map(tipo => <option key={tipo} value={tipo}>{tipo.toUpperCase()}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px', color: '#a0a0a0' }}>Precio ($):</label>
                <input type="number" value={precioNuevo} onChange={e => setPrecioNuevo(e.target.value)} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', fontSize: '14px' }} placeholder="35" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px', color: '#a0a0a0' }}>Stock:</label>
                <input type="number" value={stockNuevo} onChange={e => setStockNuevo(e.target.value)} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', fontSize: '14px' }} placeholder="15" required />
              </div>
            </div>

            <button type="submit" style={{ width: '100%', padding: '13px', background: '#ffd1dc', color: '#111', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
              + Registrar en Vitrina
            </button>
          </form>
        </div>

        {/* VITRINA DERECHA */}
        <div style={{ background: '#ffffff', padding: '22px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0', boxSizing: 'border-box', width: '100%', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
            {tiposProductos.map(tipo => (
              <button
                key={tipo}
                onClick={() => setProductoActivo(tipo)}
                style={{
                  padding: '9px 15px', borderRadius: '25px', border: 'none',
                  background: productoActivo === tipo ? '#ffd1dc' : '#111111',
                  color: productoActivo === tipo ? '#111111' : '#ffffff',
                  fontWeight: '700', cursor: 'pointer', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  transition: 'all 0.2s ease'
                }}
              >
                {tipo}
              </button>
            ))}
          </div>

          <h3 style={{ margin: '0 0 14px 0', textTransform: 'uppercase', fontSize: '14px', color: '#333', letterSpacing: '1px', borderBottom: '1px solid #eee', paddingBottom: '8px', fontWeight: '700' }}>
            Productos: {productoActivo.toUpperCase()}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '12px', width: '100%', boxSizing: 'border-box' }}>
            {productosFiltrados.length === 0 ? (
              <p style={{ color: '#888', fontStyle: 'italic', gridColumn: '1 / -1', padding: '15px 0', fontSize: '13px' }}>No hay productos registrados en esta sección.</p>
            ) : (
              productosFiltrados.map(producto => (
                <div
                  key={producto.id}
                  style={{
                    padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0',
                    background: '#fafafa', boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', boxSizing: 'border-box'
                  }}
                >
                  {idEditando === producto.id ? (
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <input type="text" value={nombreEditado} onChange={e => setNombreEditado(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #ccc', textAlign: 'center', fontSize: '13px' }} />
                      <input type="number" value={precioEditado} onChange={e => setPrecioEditado(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #ccc', textAlign: 'center', fontSize: '13px' }} />
                      <input type="number" value={stockEditado} onChange={e => setStockEditado(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #ccc', textAlign: 'center', fontSize: '13px' }} />
                      
                      <div style={{ display: 'flex', gap: '5px', marginTop: '4px' }}>
                        <button onClick={() => guardarEdicion(producto.id)} style={{ flex: 1, padding: '6px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Listo</button>
                        <button onClick={() => setIdEditando(null)} style={{ flex: 1, padding: '6px', background: '#7f8c8d', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>X</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '8px' }}>
                        <button onClick={() => activarEdicion(producto)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '12px' }} title="Editar">✏️</button>
                        <button onClick={() => eliminarProducto(producto.id, producto.nombre)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '12px' }} title="Eliminar">🗑️</button>
                      </div>

                      <span style={{ fontSize: '15px', fontWeight: '600', color: '#111', marginBottom: '8px', marginTop: '6px', textAlign: 'center' }}>{producto.nombre}</span>
                      
                      <button
                        onClick={() => registrarVenta(producto)}
                        disabled={producto.stock <= 0}
                        style={{
                          width: '100%', padding: '10px', borderRadius: '20px', border: 'none',
                          background: producto.stock > 0 ? '#ffd1dc' : '#f1f1f1',
                          color: '#111', fontWeight: 'bold', fontSize: '14px', cursor: producto.stock > 0 ? 'pointer' : 'not-allowed',
                          marginBottom: '8px', boxShadow: producto.stock > 0 ? '0 2px 6px rgba(255,209,220,0.5)' : 'none'
                        }}
                      >
                        ${producto.precio} MXN
                      </button>

                      <small style={{ color: producto.stock < 4 ? '#c0392b' : '#555', fontWeight: '600', fontSize: '11px' }}>
                        {producto.stock > 0 ? `Disponibles: ${producto.stock} pzas` : 'AGOTADO'}
                      </small>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* BALANCE DE CAJA */}
      <div style={{ background: '#ffffff', padding: '22px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#111' }}>Balance de Caja</h3>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Ver día:</label>
            <input 
              type="date" 
              value={fechaFiltro} 
              onChange={e => setFechaFiltro(e.target.value)} 
              style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '12px', fontFamily: 'inherit' }}
            />
            <button 
              onClick={imprimirTicket} 
              style={{ background: '#111111', color: '#ffd1dc', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
            >
              🖨️ Imprimir Ticket
            </button>
          </div>

          <div style={{ fontSize: '15px', background: '#111', color: '#ffd1dc', padding: '8px 16px', borderRadius: '25px', fontWeight: 'bold' }}>
            Dinero en Caja: ${totalGanancias.toFixed(2)} MXN
          </div>
        </div>
        
        <div style={{ background: '#fafafa', borderRadius: '12px', overflowX: 'auto', border: '1px solid #eee', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', color: '#333', fontSize: '13px', minWidth: '550px' }}>
            <thead>
              <tr style={{ background: '#111', color: '#ffd1dc', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px' }}>Código</th>
                <th style={{ padding: '10px 12px' }}>Producto</th>
                <th style={{ padding: '10px 12px' }}>Cantidad</th>
                <th style={{ padding: '10px 12px' }}>Total Cobrado</th>
                <th style={{ padding: '10px 12px' }}>Hora</th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '16px', textAlign: 'center', color: '#999' }}>No hay ventas registradas en esta fecha.</td>
                </tr>
              ) : (
                ventas.map(venta => (
                  <tr key={venta.id} style={{ borderBottom: '1px solid #eee', background: '#fff' }}>
                    <td style={{ padding: '10px 12px', color: '#888' }}>#{venta.id}</td>
                    <td style={{ padding: '10px 12px', fontWeight: '600' }}>{venta.nombre}</td>
                    <td style={{ padding: '10px 12px' }}>{venta.cantidad} pza</td>
                    <td style={{ padding: '10px 12px', fontWeight: 'bold', color: '#111' }}>${venta.total} MXN</td>
                    <td style={{ padding: '10px 12px', color: '#666' }}>{new Date(venta.fecha_hora).toLocaleTimeString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;