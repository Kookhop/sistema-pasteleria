import React, { useState, useEffect } from 'react';

function App() {
  const [productos, setProductos] = useState([]);
  const [mensaje, setMensaje] = useState('');

  // Cargar los productos desde el backend al abrir la app
  useEffect(() => {
    fetch('http://localhost:5000/api/productos')
      .then(res => res.json())
      .then(data => setProductos(data));
  }, [mensaje]); // Se vuelve a cargar si hay una nueva venta para actualizar los números del stock

  // Función que se ejecuta al presionar el botón de un pastel
  const registrarVenta = (producto) => {
    if (producto.stock <= 0) {
      alert("¡Error! Ya no quedan unidades de este producto en vitrina.");
      return;
    }

    fetch('http://localhost:5000/api/ventas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        producto_id: producto.id,
        cantidad: 1,
        precio: producto.precio
      })
    })
    .then(res => res.json())
    .then(data => {
      setMensaje(`¡Venta exitosa! Se cobraron $${data.total} pesos por un ${producto.nombre}.`);
      // Limpiar el mensaje de notificación después de 4 segundos
      setTimeout(() => setMensaje(''), 4000);
    });
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ background: '#2c3e50', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
        <h1 style={{ margin: 0 }}>Punto de Venta - Pastelería</h1>
        <p style={{ margin: '5px 0 0 0' }}>Sustitución digital del registro manual de libreta</p>
      </header>

      {mensaje && (
        <div style={{ background: '#d4edda', color: '#155724', padding: '15px', borderRadius: '5px', marginBottom: '20px', fontWeight: 'bold' }}>
          {mensaje}
        </div>
      )}

      <h2>Menú de Ventas (Botones Táctiles)</h2>
      <p>Haz clic en el producto para registrar el cobro y descontar 1 unidad del stock:</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        {productos.map(producto => (
          <button
            key={producto.id}
            onClick={() => registrarVenta(producto)}
            style={{
              padding: '25px',
              fontSize: '16px',
              fontWeight: 'bold',
              borderRadius: '10px',
              border: '2px solid #2980b9',
              background: producto.stock > 0 ? '#ebf5fb' : '#f2f4f4',
              color: '#2c3e50',
              cursor: producto.stock > 0 ? 'pointer' : 'not-allowed',
              textAlign: 'center'
            }}
            disabled={producto.stock <= 0}
          >
            <div style={{ fontSize: '20px', color: '#2980b9', marginBottom: '5px' }}>{producto.nombre}</div>
            <div>Precio: ${producto.precio} MXN</div>
            <div style={{ fontSize: '13px', color: producto.stock < 5 ? 'red' : 'green', marginTop: '5px' }}>
              {producto.stock > 0 ? `En vitrina: ${producto.stock} pzas` : '¡AGOTADO! Hornear más'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;