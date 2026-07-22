const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors()); // Permite conectar el frontend con el backend

// Conexión a la base de datos de Laragon
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pasteleria_db'
});

db.connect(err => {
    if (err) throw err;
    console.log('Conectado exitosamente a la base de datos de Laragon');
});

// 1. RUTA PARA OBTENER LOS PRODUCTOS (Para mostrar los botones en la pantalla)
app.get('/api/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// 2. RUTA PARA REGISTRAR LA VENTA (La que reemplaza la libreta)
app.post('/api/ventas', (req, res) => {
    const { producto_id, cantidad, precio } = req.body;
    const total = precio * cantidad;

    // A. Insertamos el registro en la tabla de ventas
    db.query('INSERT INTO ventas (producto_id, cantidad, total) VALUES (?, ?, ?)', 
    [producto_id, cantidad, total], (err, result) => {
        if (err) return res.status(500).send(err);

        // B. Restamos automáticamente 1 unidad del stock del producto
        db.query('UPDATE productos SET stock = stock - ? WHERE id = ?', 
        [cantidad, producto_id], (err, updateResult) => {
            if (err) return res.status(500).send(err);
            res.json({ mensaje: 'Venta registrada e inventario actualizado con éxito', total });
        });
    });
});
// 3. RUTA PARA OBTENER EL HISTORIAL DE VENTAS (Nuevo)
app.get('/api/ventas', (req, res) => {
    const query = `
        SELECT v.id, p.nombre, v.cantidad, v.total, v.fecha_hora 
        FROM ventas v 
        JOIN productos p ON v.producto_id = p.id 
        ORDER BY v.fecha_hora DESC
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// 4. RUTA PARA AGREGAR UN NUEVO PRODUCTO CON CATEGORÍA (Actualizado)
app.post('/api/productos', (req, res) => {
    const { nombre, precio, stock, categoria } = req.body;
    db.query('INSERT INTO productos (nombre, precio, stock, categoria) VALUES (?, ?, ?, ?)', 
    [nombre, precio, stock, categoria], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ mensaje: 'Producto agregado correctamente', id: result.insertId });
    });
});
// 5. RUTA PARA EDITAR UN PRODUCTO EXISTENTE (Nuevo)
app.put('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, precio, stock } = req.body;
    
    db.query(
        'UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?',
        [nombre, precio, stock, id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json({ mensaje: 'Producto actualizado con éxito' });
        }
    );
});
// 6. RUTA PARA ELIMINAR UN PRODUCTO (Nuevo)
app.delete('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM productos WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ mensaje: 'Producto eliminado correctamente' });
    });
});

// 7. RUTA PARA OBTENER VENTAS FILTRADAS POR FECHA (Nuevo)
app.get('/api/ventas/filtradas', (req, res) => {
    const { fecha } = req.query; // Ejemplo: '2026-07-22'
    
    db.query(
        `SELECT v.id, p.nombre, v.cantidad, v.total, v.fecha_hora 
         FROM ventas v 
         JOIN productos p ON v.producto_id = p.id 
         WHERE DATE(v.fecha_hora) = ?
         ORDER BY v.fecha_hora DESC`,
        [fecha],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json(result);
        }
    );
});
// Encendemos el servidor en el puerto 5000
app.listen(5000, () => {
    console.log('Servidor backend corriendo en http://localhost:5000');
});