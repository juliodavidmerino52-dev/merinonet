const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Ruta para guardar ticket
app.post('/guardar-ticket', (req, res) => {
  const body = req.body;
  const ruta = path.join(__dirname, 'ReporteTickets', 'Reporte.json');

  try {
    let data = [];

    // Leer archivo existente si existe
    if (fs.existsSync(ruta)) {
      data = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    }

    // Calcular contador automático
    const nuevoContador =
      data.length > 0 ? data[data.length - 1].Contador + 1 : 1;

    // Crear nuevo ticket
    const nuevoTicket = {
      Contador: nuevoContador,
      DNI: body.DNI,
      Cliente: body.Cliente,
      Telefono: body.Telefono,
      Cantidad: body.Cantidad,
      Monto: body.Monto,
      Fecha: body.Fecha,
      Hora: body.Hora,
      MetodoPago: body.MetodoPago,
      Local: body.Local
    };

    // Agregar al array
    data.push(nuevoTicket);

    // Crear carpeta si no existe
    if (!fs.existsSync(path.dirname(ruta))) {
      fs.mkdirSync(path.dirname(ruta), { recursive: true });
    }

    // Guardar archivo actualizado
    fs.writeFileSync(ruta, JSON.stringify(data, null, 2), 'utf8');

    // Enviar respuesta
    res.json({ success: true, ticket: nuevoTicket });

  } catch (error) {
    console.error('Error guardando ticket:', error);
    res.status(500).json({ success: false, message: 'Error al guardar tickets' });
  }
});



// Ruta para consultar DNI vía API Peru
app.post('/api/dni', async (req, res) => {
  const { dni } = req.body;
  const TOKEN = 'ccc787966ad5b59b9aba4a18d988bb874fdc5b6741484a591d23ef9b01170143';

  if (!dni || dni.length !== 8) {
    return res.status(400).json({ success: false, message: 'DNI inválido' });
  }

  try {
    // Se usa GET a la URL con el DNI como parte del path
    const response = await fetch(`https://apiperu.dev/api/dni/${dni}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${TOKEN}`
      }
    });

    const data = await response.json();
    console.log("Respuesta API Peru:", data);

    if (data.success && data.data) {
      const nombreCompleto = `${data.data.nombres} ${data.data.apellido_paterno} ${data.data.apellido_materno}`;

      return res.json({
        success: true,
        data: {
          nombre_completo: nombreCompleto
        }
      });
    }

    return res.json({ success: false, message: "No encontrado" });

  } catch (error) {
    console.error('Error consultando API DNI:', error);
    res.status(500).json({ success: false, message: 'Error consultando API de DNI' });
  }
});



// Iniciar servidor

app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
