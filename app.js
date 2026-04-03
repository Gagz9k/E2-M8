const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware para JSON
app.use(express.json());

// Middleware para subida de archivos
app.use(fileUpload());

// Ruta base de prueba
app.get('/', (req, res) => {
  res.send('Servidor funcionando');
});

// Endpoint para subir avatar
app.post('/upload/avatar/:userId', (req, res) => {
  // 1. Verificar si se envió un archivo
  if (!req.files || Object.keys(req.files).length === 0 || !req.files.avatar) {
    return res.status(400).json({
      error: 'No se envió ningún archivo o falta el campo avatar'
    });
  }

  // 2. Acceder al archivo y al parámetro
  const avatar = req.files.avatar;
  const userId = req.params.userId;

  // 3. Validar extensión
  const extension = avatar.name.split('.').pop().toLowerCase();
  const extensionesPermitidas = ['png', 'jpg', 'jpeg', 'gif'];

  if (!extensionesPermitidas.includes(extension)) {
    return res.status(400).json({
      error: 'Extensión no permitida. Solo se aceptan png, jpg, jpeg y gif'
    });
  }

  // 4. Crear carpeta si no existe
  const uploadDir = path.join(__dirname, 'uploads', 'avatars');

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // 5. Construir ruta destino
  const rutaDestino = path.join(uploadDir, `${userId}.${extension}`);

  // 6. Mover archivo
  avatar.mv(rutaDestino, (err) => {
    if (err) {
      console.error('Error al mover el archivo:', err);
      return res.status(500).json({
        error: 'Error interno al guardar el archivo'
      });
    }

    res.status(200).json({
      mensaje: 'Avatar subido exitosamente!',
      archivo: `${userId}.${extension}`
    });
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});