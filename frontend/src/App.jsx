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
  
  const categorias = ['pasteles', 'raspados', 'frappes', 'velas', 'cucharas', 'globos'];
  const [categoriaActiva, setCategoriaActiva] = useState('pasteles');

  const [nombreNuevo, setNombreNuevo] = useState('');
  const [precioNuevo, setPrecioNuevo] = useState('');
  const [stockNuevo, setStockNuevo] = useState('');
  const [categoriaNueva, setCategoriaNueva] = useState('pasteles');

  const [idEditando, setIdEditando] = useState(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [precioEditado, setPrecioEditado] = useState('');
  const [stockEditado, setStockEditado] = useState('');

  const fechaHoy = new Date().toISOString().split('T')[0];
  const [fechaFiltro, setFechaFiltro] = useState(fechaHoy);

  const cargarDatos = () => {
    fetch('http://localhost:5000/api/productos')
      .then(res => res.json())
      .then(data => setProductos(data));

    fetch(`http://localhost:5000/api/ventas/filtradas?fecha=${fechaFiltro}`)
      .then(res => res.json())
      .then(data => setVentas(data));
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
        categoria: categoriaNueva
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
  const productosFiltrados = productos.filter(p => p.categoria.toLowerCase() === categoriaActiva.toLowerCase());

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
    <div style={{ minHeight: '100vh', width: '100vw', backgroundColor: '#fafafa', padding: '20px 30px', boxSizing: 'border-box', fontFamily: '"Segoe UI", Roboto, sans-serif', margin: 0, overflowX: 'hidden' }}>
      
      {/* HEADER CON LOGO Y TÍTULO CENTRADOS Y ESPACIOSOS */}
      <header style={{ background: '#111111', color: '#FFF', padding: '30px 40px', borderRadius: '16px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '100%', boxSizing: 'border-box', minHeight: '130px' }}>
        
        {/* ESPACIADOR IZQUIERDO */}
        <div style={{ width: '150px' }}></div>

        {/* LOGO Y NOMBRE CENTRADOS CON ESPACIO */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          <img 
            src={logoFer} 
            alt="Logo Fer" 
            style={{ width: '75px', height: '75px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #ffd1dc', boxShadow: '0 4px 15px rgba(255,209,220,0.4)' }} 
          />
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', letterSpacing: '1px', fontWeight: '700', color: '#ffd1dc' }}>PASTELES Y POSTRES FER</h1>
            <p style={{ margin: '6px 0 0 0', color: '#a0a0a0', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px' }}>Gestión de Inventario y Caja</p>
          </div>
        </div>

        {/* BOTÓN CERRAR SESIÓN A LA DERECHA */}
        <div style={{ marginLeft: 'auto', zIndex: 2 }}>
          <button onClick={() => setAutenticado(false)} style={{ background: 'transparent', border: '1px solid #ffd1dc', color: '#ffd1dc', padding: '11px 22px', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', transition: 'all 0.2s' }}>
            Cerrar Sesión 🔒
          </button>
        </div>
      </header>

      {mensaje && (
        <div style={{ background: '#ffd1dc', color: '#4a3b3e', padding: '15px', borderRadius: '12px', marginBottom: '20px', fontWeight: 'bold', textAlign: 'center', border: '1px solid #ffb7c5', width: '100%', boxSizing: 'border-box' }}>
          {mensaje}
        </div>
      )}

      {/* CONTENEDORES PRINCIPALES */}
      <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: '20px', marginBottom: '20px', width: '100%', boxSizing: 'border-box' }}>
        
        {/* FORMULARIO IZQUIERDO */}
        <div style={{ background: '#111111', color: '#fff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.05)', height: 'fit-content', boxSizing: 'border-box', width: '100%' }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#ffd1dc', borderBottom: '1px solid #222', paddingBottom: '10px', fontSize: '18px' }}>Nuevo Producto</h3>
          <form onSubmit={agregarProducto}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Nombre:</label>
              <input type="text" value={nombreNuevo} onChange={e => setNombreNuevo(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box' }} placeholder="Ej. Pastel de Fresas" required />
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Categoría:</label>
              <select value={categoriaNueva} onChange={e => setCategoriaNueva(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box' }}>
                {categorias.map(cat => <option key={cat} value={cat}>{cat.toUpperCase()}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '25px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Precio ($):</label>
                <input type="number" value={precioNuevo} onChange={e => setPrecioNuevo(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box' }} placeholder="120" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Stock:</label>
                <input type="number" value={stockNuevo} onChange={e => setStockNuevo(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box' }} placeholder="10" required />
              </div>
            </div>

            <button type="submit" style={{ width: '100%', padding: '14px', background: '#ffd1dc', color: '#111', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
              + Registrar en Vitrina
            </button>
          </form>
        </div>

        {/* VITRINA DERECHA */}
        <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0', boxSizing: 'border-box', width: '100%', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ display: 'flex', gap: '12px', marginBottom: '25px', flexWrap: 'wrap' }}>
            {categorias.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                style={{
                  padding: '12px 22px', borderRadius: '35px', border: 'none',
                  background: categoriaActiva === cat ? '#ffd1dc' : '#111111',
                  color: categoriaActiva === cat ? '#111111' : '#ffffff',
                  fontWeight: '700', cursor: 'pointer', textTransform: 'uppercase', fontSize: '13px', letterSpacing: '1.5px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  transition: 'all 0.2s ease'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <h3 style={{ margin: '0 0 20px 0', textTransform: 'uppercase', fontSize: '16px', color: '#333', letterSpacing: '1.5px', borderBottom: '1px solid #eee', paddingBottom: '10px', fontWeight: '700' }}>
            Vitrina: {categoriaActiva.toUpperCase()}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px', width: '100%', boxSizing: 'border-box' }}>
            {productosFiltrados.length === 0 ? (
              <p style={{ color: '#888', fontStyle: 'italic', gridColumn: '1 / -1', padding: '20px 0' }}>No hay productos registrados en esta categoría.</p>
            ) : (
              productosFiltrados.map(producto => (
                <div
                  key={producto.id}
                  style={{
                    padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0',
                    background: '#fafafa', boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', boxSizing: 'border-box'
                  }}
                >
                  {idEditando === producto.id ? (
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <input type="text" value={nombreEditado} onChange={e => setNombreEditado(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc', textAlign: 'center' }} />
                      <input type="number" value={precioEditado} onChange={e => setPrecioEditado(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc', textAlign: 'center' }} />
                      <input type="number" value={stockEditado} onChange={e => setStockEditado(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc', textAlign: 'center' }} />
                      
                      <div style={{ display: 'flex', gap: '8px', marginTop: '5px' }}>
                        <button onClick={() => guardarEdicion(producto.id)} style={{ flex: 1, padding: '8px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Listo</button>
                        <button onClick={() => setIdEditando(null)} style={{ flex: 1, padding: '8px', background: '#7f8c8d', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '12px' }}>
                        <button onClick={() => activarEdicion(producto)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '14px' }} title="Editar">✏️</button>
                        <button onClick={() => eliminarProducto(producto.id, producto.nombre)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '14px' }} title="Eliminar">🗑️</button>
                      </div>

                      <span style={{ fontSize: '17px', fontWeight: '600', color: '#111', marginBottom: '12px', marginTop: '10px', textAlign: 'center' }}>{producto.nombre}</span>
                      
                      <button
                        onClick={() => registrarVenta(producto)}
                        disabled={producto.stock <= 0}
                        style={{
                          width: '100%', padding: '14px', borderRadius: '25px', border: 'none',
                          background: producto.stock > 0 ? '#ffd1dc' : '#f1f1f1',
                          color: '#111', fontWeight: 'bold', fontSize: '17px', cursor: producto.stock > 0 ? 'pointer' : 'not-allowed',
                          marginBottom: '12px', boxShadow: producto.stock > 0 ? '0 2px 8px rgba(255,209,220,0.5)' : 'none'
                        }}
                      >
                        ${producto.precio} MXN
                      </button>

                      <small style={{ color: producto.stock < 4 ? '#c0392b' : '#555', fontWeight: '600', fontSize: '13px' }}>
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
      <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#111' }}>Balance de Caja</h3>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#555' }}>Ver día:</label>
            <input 
              type="date" 
              value={fechaFiltro} 
              onChange={e => setFechaFiltro(e.target.value)} 
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px', fontFamily: 'inherit' }}
            />
            <button 
              onClick={imprimirTicket} 
              style={{ background: '#111111', color: '#ffd1dc', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
            >
              🖨️ Imprimir Ticket
            </button>
          </div>

          <div style={{ fontSize: '20px', background: '#111', color: '#ffd1dc', padding: '10px 25px', borderRadius: '30px', fontWeight: 'bold' }}>
            Dinero en Caja: ${totalGanancias.toFixed(2)} MXN
          </div>
        </div>
        
        <div style={{ background: '#fafafa', borderRadius: '12px', overflowX: 'auto', border: '1px solid #eee', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', color: '#333', fontSize: '14px', minWidth: '600px' }}>
            <thead>
              <tr style={{ background: '#111', color: '#ffd1dc', textAlign: 'left' }}>
                <th style={{ padding: '15px' }}>Código</th>
                <th style={{ padding: '15px' }}>Producto</th>
                <th style={{ padding: '15px' }}>Cantidad</th>
                <th style={{ padding: '15px' }}>Total Cobrado</th>
                <th style={{ padding: '15px' }}>Hora</th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No hay ventas registradas en esta fecha.</td>
                </tr>
              ) : (
                ventas.map(venta => (
                  <tr key={venta.id} style={{ borderBottom: '1px solid #eee', background: '#fff' }}>
                    <td style={{ padding: '15px', color: '#888' }}>#{venta.id}</td>
                    <td style={{ padding: '15px', fontWeight: '600' }}>{venta.nombre}</td>
                    <td style={{ padding: '15px' }}>{venta.cantidad} pza</td>
                    <td style={{ padding: '15px', fontWeight: 'bold', color: '#111' }}>${venta.total} MXN</td>
                    <td style={{ padding: '15px', color: '#666' }}>{new Date(venta.fecha_hora).toLocaleTimeString()}</td>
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