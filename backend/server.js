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

// Encendemos el servidor en el puerto 5000
app.listen(5000, () => {
    console.log('Servidor backend corriendo en http://localhost:5000');
});