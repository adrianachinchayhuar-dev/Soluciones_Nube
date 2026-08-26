const express = require('express');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://usuario:password@localhost:5432/db_test',
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

pool.query(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL
  );
`).catch(err => console.log('Error creando tabla:', err.message));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM usuarios ORDER BY id DESC');
    res.render('index', { usuarios: result.rows });
  } catch (err) {
    res.send('Error al cargar datos: ' + err.message);
  }
});

app.post('/crear', async (req, res) => {
  const { nombre, email } = req.body;
  try {
    await pool.query('INSERT INTO usuarios (nombre, email) VALUES ($1, $2)', [nombre, email]);
    res.redirect('/');
  } catch (err) {
    res.send('Error al guardar: ' + err.message);
  }
});

app.get('/eliminar/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
    res.redirect('/');
  } catch (err) {
    res.send('Error al eliminar: ' + err.message);
  }
});

app.listen(port, () => console.log(`Servidor activo en puerto ${port}`));