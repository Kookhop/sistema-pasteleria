import React, { useState, useEffect } from 'react';

function App() {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  
  const categorias = ['pasteles', 'raspados', 'frappes', 'velas', 'cucharas', 'globos'];
  const [categoriaActiva, setCategoriaActiva] = useState('pasteles');

  // Formulario nuevo producto
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [precioNuevo, setPrecioNuevo] = useState('');
  const [stockNuevo, setStockNuevo] = useState('');
  const [categoriaNueva, setCategoriaNueva] = useState('pasteles');

  // Edición
  const [idEditando, setIdEditando] = useState(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [precioEditado, setPrecioEditado] = useState('');
  const [stockEditado, setStockEditado] = useState('');

  // FILTRO DE FECHA (Por defecto la fecha de hoy)
  const fechaHoy = new Date().toISOString().split('T')[0];
  const [fechaFiltro, setFechaFiltro] = useState(fechaHoy);

  const cargarDatos = () => {
    fetch('http://localhost:5000/api/productos')
      .then(res => res.json())
      .then(data => setProductos(data));

    // Cargar ventas filtradas por la fecha elegida
    fetch(`http://localhost:5000/api/ventas/filtradas?fecha=${fechaFiltro}`)
      .then(res => res.json())
      .then(data => setVentas(data));
  };

  useEffect(() => {
    cargarDatos();
  }, [mensaje, fechaFiltro]);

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
      setTimeout(() => setMensaje(''), 2500);
    });
  };

  // FUNCIÓN NUEVA: ELIMINAR PRODUCTO
  const eliminarProducto = (id, nombre) => {
    if (window.confirm(`¿Estás segura de que quieres borrar "${nombre}" de la vitrina?`)) {
      fetch(`http://localhost:5000/api/productos/${id}`, {
        method: 'DELETE'
      })
      .then(res => res.json())
      .then(() => {
        setMensaje('Producto eliminado correctamente.');
        setTimeout(() => setMensaje(''), 2500);
      });
    }
  };

  // FUNCIÓN NUEVA: IMPRIMIR TICKET DE LA CAJA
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
          <h3 class="centro">SISTEMA PASTELERÍA</h3>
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
          <p class="centro" style="margin-top:25px;">¡Gracias por tu trabajo!</p>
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
  const productosFiltrados = productos.filter(p => p.categoria === categoriaActiva);

  return (
    <div style={{ padding: '30px', fontFamily: '"Segoe UI", Roboto, sans-serif', maxWidth: '1100px', margin: '0 auto', backgroundColor: '#fafafa', minHeight: '100vh' }}>
      
      {/* HEADER */}
      <header style={{ background: '#111111', color: '#FFF', padding: '30px', borderRadius: '16px', marginBottom: '30px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <h1 style={{ margin: 0, fontSize: '32px', letterSpacing: '1px', fontWeight: '600', color: '#ffd1dc' }}>SISTEMA PASTELERÍA</h1>
        <p style={{ margin: '5px 0 0 0', color: '#a0a0a0', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px' }}>Gestión de Inventario y Caja</p>
      </header>

      {mensaje && (
        <div style={{ background: '#ffd1dc', color: '#4a3b3e', padding: '15px', borderRadius: '12px', marginBottom: '25px', fontWeight: 'bold', textAlign: 'center', border: '1px solid #ffb7c5' }}>
          {mensaje}
        </div>
      )}

      {/* CUERPO DEL SISTEMA */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '35px', marginBottom: '40px' }}>
        
        {/* FORMULARIO IZQUIERDO */}
        <div style={{ background: '#111111', color: '#fff', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.05)', height: 'fit-content' }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#ffd1dc', borderBottom: '1px solid #222', paddingBottom: '10px', fontSize: '18px' }}>Nuevo Producto</h3>
          <form onSubmit={agregarProducto}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Nombre:</label>
              <input type="text" value={nombreNuevo} onChange={e => setNombreNuevo(e.target.value)} style={{ width: '92%', padding: '10px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff' }} placeholder="Ej. Pastel de Fresas" required />
            </div>
            
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Categoría:</label>
              <select value={categoriaNueva} onChange={e => setCategoriaNueva(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff' }}>
                {categorias.map(cat => <option key={cat} value={cat}>{cat.toUpperCase()}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Precio ($):</label>
                <input type="number" value={precioNuevo} onChange={e => setPrecioNuevo(e.target.value)} style={{ width: '84%', padding: '10px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff' }} placeholder="120" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '5px', color: '#a0a0a0' }}>Stock:</label>
                <input type="number" value={stockNuevo} onChange={e => setStockNuevo(e.target.value)} style={{ width: '84%', padding: '10px', borderRadius: '8px', border: '1px solid #333', background: '#222', color: '#fff' }} placeholder="10" required />
              </div>
            </div>

            <button type="submit" style={{ width: '100%', padding: '12px', background: '#ffd1dc', color: '#111', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
              + Registrar en Vitrina
            </button>
          </form>
        </div>

        {/* VITRINA */}
        <div>
          {/* CATEGORÍAS */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {categorias.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                style={{
                  padding: '10px 20px', borderRadius: '30px', border: 'none',
                  background: categoriaActiva === cat ? '#ffd1dc' : '#111111',
                  color: categoriaActiva === cat ? '#111111' : '#ffffff',
                  fontWeight: '600', cursor: 'pointer', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <h3 style={{ margin: '0 0 15px 5px', textTransform: 'uppercase', fontSize: '14px', color: '#777', letterSpacing: '1px' }}>
            Vitrina: {categoriaActiva.toUpperCase()}
          </h3>
          
          {/* TARJETAS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
            {productosFiltrados.map(producto => (
              <div
                key={producto.id}
                style={{
                  padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0',
                  background: '#ffffff', boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative'
                }}
              >
                {idEditando === producto.id ? (
                  <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input type="text" value={nombreEditado} onChange={e => setNombreEditado(e.target.value)} style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc', textAlign: 'center' }} />
                    <input type="number" value={precioEditado} onChange={e => setPrecioEditado(e.target.value)} style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc', textAlign: 'center' }} />
                    <input type="number" value={stockEditado} onChange={e => setStockEditado(e.target.value)} style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc', textAlign: 'center' }} />
                    
                    <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
                      <button onClick={() => guardarEdicion(producto.id)} style={{ flex: 1, padding: '6px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Listo</button>
                      <button onClick={() => setIdEditando(null)} style={{ flex: 1, padding: '6px', background: '#7f8c8d', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* ACCIONES PEQUEÑAS (EDITAR Y ELIMINAR) */}
                    <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '10px' }}>
                      <button onClick={() => activarEdicion(producto)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '12px' }}>✏️</button>
                      <button onClick={() => eliminarProducto(producto.id, producto.nombre)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '12px' }}>🗑️</button>
                    </div>

                    <span style={{ fontSize: '16px', fontWeight: '600', color: '#111', marginBottom: '8px', marginTop: '10px', textAlign: 'center' }}>{producto.nombre}</span>
                    
                    <button
                      onClick={() => registrarVenta(producto)}
                      disabled={producto.stock <= 0}
                      style={{
                        width: '100%', padding: '10px', borderRadius: '20px', border: 'none',
                        background: producto.stock > 0 ? '#ffd1dc' : '#f1f1f1',
                        color: '#111', fontWeight: 'bold', fontSize: '16px', cursor: producto.stock > 0 ? 'pointer' : 'not-allowed',
                        marginBottom: '10px'
                      }}
                    >
                      ${producto.precio} MXN
                    </button>

                    <small style={{ color: producto.stock < 4 ? '#c0392b' : '#777', fontWeight: '600', fontSize: '12px' }}>
                      {producto.stock > 0 ? `Disponibles: ${producto.stock} pzas` : 'AGOTADO'}
                    </small>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECCIÓN BALANCE DE CAJA CON FILTROS E IMPRESIÓN */}
      <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#111' }}>Balance de Caja</h3>
          
          {/* CONTROLES DE FECHA E IMPRESIÓN */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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

          <div style={{ fontSize: '22px', background: '#111', color: '#ffd1dc', padding: '10px 25px', borderRadius: '30px', fontWeight: 'bold' }}>
            Dinero en Caja: ${totalGanancias.toFixed(2)} MXN
          </div>
        </div>
        
        <div style={{ background: '#fafafa', borderRadius: '12px', overflow: 'hidden', border: '1px solid #eee' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', color: '#333', fontSize: '14px' }}>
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
                  <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#999', italic: 'true' }}>No hay ventas registradas en esta fecha.</td>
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