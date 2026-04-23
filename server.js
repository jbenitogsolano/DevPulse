const express = require('express');
const cors = require('cors');
const { Proyecto, Actividad, NotaContexto, initDB } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Inicializar base de datos
initDB();

// Endpoints API

// POST /proyectos - Crear un nuevo proyecto
app.post('/proyectos', async (req, res) => {
  try {
    const { nombre, descripcion, fechaInicio, fechaFin, estado, tiempoAsignado } = req.body;
    
    const nuevoProyecto = await Proyecto.create({
      nombre,
      descripcion,
      fechaInicio,
      fechaFin,
      estado: estado || 'En Espera',
      tiempoAsignado: tiempoAsignado || 0
    });
    
    res.status(201).json(nuevoProyecto);
  } catch (error) {
    console.error('Error al crear proyecto:', error);
    res.status(500).json({ error: 'Error al crear el proyecto' });
  }
});

// GET /proyectos - Listar todos los proyectos
app.get('/proyectos', async (req, res) => {
  try {
    const proyectos = await Proyecto.findAll({
      order: [['fechaCreacion', 'DESC']]
    });
    res.json(proyectos);
  } catch (error) {
    console.error('Error al obtener proyectos:', error);
    res.status(500).json({ error: 'Error al obtener los proyectos' });
  }
});

// PUT /proyectos/:id - Actualizar un proyecto
app.put('/proyectos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, fechaInicio, fechaFin, estado, tiempoAsignado, desarrollo } = req.body;
    
    const proyecto = await Proyecto.findByPk(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }
    
    await proyecto.update({
      nombre,
      descripcion,
      fechaInicio,
      fechaFin,
      estado,
      tiempoAsignado,
      desarrollo
    });
    
    res.json(proyecto);
  } catch (error) {
    console.error('Error al actualizar proyecto:', error);
    res.status(500).json({ error: 'Error al actualizar el proyecto' });
  }
});

// GET /proyectos/con-salud - Obtener proyectos activos con su semáforo de salud
app.get('/proyectos/con-salud', async (req, res) => {
  try {
    const proyectos = await Proyecto.findAll({
      where: {
        estado: ['En Espera', 'En Proceso', 'Revision', 'Soporte']
      },
      order: [['fechaCreacion', 'DESC']]
    });

    // Asegurar que siempre sea un array
    const proyectosArray = Array.isArray(proyectos) ? proyectos : [];
    
    const proyectosConSalud = await Promise.all(proyectosArray.map(async (proyecto) => {
      // Calcular desarrollo automático basado en actividades
      const desarrolloAutomatico = await calcularDesarrolloAutomatico(proyecto.id);
      
      // Actualizar el proyecto con el desarrollo calculado
      await proyecto.update({ desarrollo: desarrolloAutomatico });
      
      const salud = calcularSemafiroSalud(proyecto);
      return {
        ...proyecto.toJSON(),
        salud
      };
    }));

    res.json(proyectosConSalud);
  } catch (error) {
    console.error('Error al obtener proyectos con salud:', error);
    res.status(500).json({ error: 'Error al obtener los proyectos con salud' });
  }
});

// GET /proyectos/cerrados - Obtener proyectos cerrados/finalizados con su semáforo de salud
app.get('/proyectos/cerrados', async (req, res) => {
  try {
    const proyectos = await Proyecto.findAll({
      where: {
        estado: ['Finalizado', 'Cerrado']
      },
      order: [['fechaCreacion', 'DESC']]
    });

    // Asegurar que siempre sea un array
    const proyectosArray = Array.isArray(proyectos) ? proyectos : [];
    
    const proyectosConSalud = await Promise.all(proyectosArray.map(async (proyecto) => {
      // Calcular desarrollo automático basado en actividades
      const desarrolloAutomatico = await calcularDesarrolloAutomatico(proyecto.id);
      
      // Actualizar el proyecto con el desarrollo calculado
      await proyecto.update({ desarrollo: desarrolloAutomatico });
      
      const salud = calcularSemafiroSalud(proyecto);
      return {
        ...proyecto.toJSON(),
        salud
      };
    }));

    res.json(proyectosConSalud);
  } catch (error) {
    console.error('Error al obtener proyectos cerrados:', error);
    res.status(500).json({ error: 'Error al obtener los proyectos cerrados' });
  }
});

// GET /proyectos/:id - Obtener un proyecto específico
app.get('/proyectos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const proyecto = await Proyecto.findByPk(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }
    
    res.json(proyecto);
  } catch (error) {
    console.error('Error al obtener proyecto:', error);
    res.status(500).json({ error: 'Error al obtener el proyecto' });
  }
});

// ========= ENDPOINTS PARA SPRINT 3: INTELIGENCIA DE NEGOCIO =========

// Función para calcular el semáforo de salud de un proyecto
function calcularSemafiroSalud(proyecto) {
  const hoy = new Date();
  const fechaInicio = proyecto.fechaInicio ? new Date(proyecto.fechaInicio) : null;
  const fechaFin = proyecto.fechaFin ? new Date(proyecto.fechaFin) : null;
  const desarrollo = proyecto.desarrollo || 0;

  // Si no hay fechas, no se puede calcular el progreso esperado
  if (!fechaInicio || !fechaFin) {
    return { color: 'gris', progresoEsperado: 0, mensaje: 'Sin fechas definidas' };
  }

  // Si la fecha de fin ya pasó
  if (hoy > fechaFin) {
    if (desarrollo >= 100) {
      return { color: 'verde', progresoEsperado: 100, mensaje: 'Proyecto completado a tiempo' };
    } else {
      return { color: 'rojo', progresoEsperado: 100, mensaje: 'Proyecto vencido' };
    }
  }

  // Calcular progreso esperado
  const tiempoTotal = fechaFin - fechaInicio;
  const tiempoTranscurrido = hoy - fechaInicio;
  const progresoEsperado = Math.min(100, Math.max(0, (tiempoTranscurrido / tiempoTotal) * 100));

  // Determinar el color según la lógica del semáforo
  let color, mensaje;
  
  if (desarrollo >= progresoEsperado) {
    color = 'verde';
    mensaje = 'En tiempo o adelantado';
  } else {
    const retraso = progresoEsperado - desarrollo;
    
    if (retraso < 15) {
      color = 'amarillo';
      mensaje = 'Leve retraso';
    } else {
      color = 'rojo';
      mensaje = 'Retraso significativo';
    }
  }

  return {
    color,
    progresoEsperado: Math.round(progresoEsperado * 10) / 10,
    desarrollo,
    retraso: Math.round((progresoEsperado - desarrollo) * 10) / 10,
    mensaje
  };
};

// Función para calcular desarrollo automático basado en actividades finalizadas
async function calcularDesarrolloAutomatico(proyectoId) {
  try {
    const actividades = await Actividad.findAll({
      where: { proyectoId }
    });

    if (actividades.length === 0) {
      return 0;
    }

    const actividadesFinalizadas = actividades.filter(
      actividad => actividad.estado === 'FINALIZADO'
    );

    const desarrollo = Math.round((actividadesFinalizadas.length / actividades.length) * 100);
    return desarrollo;
  } catch (error) {
    console.error('Error al calcular desarrollo automático:', error);
    return 0;
  }
}

// GET /proyectos/:id/salud - Obtener semáforo de salud de un proyecto
app.get('/proyectos/:id/salud', async (req, res) => {
  try {
    const { id } = req.params;
    const proyecto = await Proyecto.findByPk(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }
    
    // Calcular desarrollo automático basado en actividades
    const desarrolloAutomatico = await calcularDesarrolloAutomatico(id);
    
    // Actualizar el proyecto con el desarrollo calculado
    await proyecto.update({ desarrollo: desarrolloAutomatico });
    
    const salud = calcularSemafiroSalud(proyecto);
    res.json(salud);
  } catch (error) {
    console.error('Error al calcular salud del proyecto:', error);
    res.status(500).json({ error: 'Error al calcular la salud del proyecto' });
  }
});

// GET /salud/cognitiva - Obtener estado de carga cognitiva
app.get('/salud/cognitiva', async (req, res) => {
  try {
    // Obtener todos los proyectos activos (que no estén cerrados)
    const proyectosActivos = await Proyecto.findAll({
      where: {
        estado: ['En Espera', 'En Proceso', 'Revision', 'Soporte']
      }
    });

    // Sumar el tiempo asignado de todos los proyectos activos
    const tiempoTotalAsignado = proyectosActivos.reduce((total, proyecto) => {
      return total + (proyecto.tiempoAsignado || 0);
    }, 0);

    const porcentajeCarga = tiempoTotalAsignado;
    let nivel, color, mensaje;

    if (porcentajeCarga >= 100) {
      nivel = 'crítico';
      color = 'rojo';
      mensaje = 'Saturación total - Reduce carga inmediatamente';
    } else if (porcentajeCarga >= 80) {
      nivel = 'alto';
      color = 'amarillo';
      mensaje = 'Riesgo de saturación - Considera reducir carga';
    } else if (porcentajeCarga >= 60) {
      nivel = 'medio';
      color = 'verde';
      mensaje = 'Carga moderada - Manejable';
    } else {
      nivel = 'bajo';
      color = 'verde';
      mensaje = 'Carga ligera - Óptimo';
    }

    res.json({
      porcentajeCarga,
      nivel,
      color,
      mensaje,
      proyectosActivos: proyectosActivos.length,
      tiempoTotalAsignado,
      proyectos: proyectosActivos.map(p => ({
        id: p.id,
        nombre: p.nombre,
        tiempoAsignado: p.tiempoAsignado,
        estado: p.estado
      }))
    });
  } catch (error) {
    console.error('Error al calcular carga cognitiva:', error);
    res.status(500).json({ error: 'Error al calcular la carga cognitiva' });
  }
});

// Endpoints para Actividades

// POST /proyectos/:proyectoId/actividades - Crear una nueva actividad
app.post('/proyectos/:proyectoId/actividades', async (req, res) => {
  try {
    const { proyectoId } = req.params;
    const { titulo, descripcion, estado } = req.body;
    
    // Verificar que el proyecto existe
    const proyecto = await Proyecto.findByPk(proyectoId);
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }
    
    const nuevaActividad = await Actividad.create({
      titulo,
      descripcion,
      estado: estado || 'PENDIENTE',
      proyectoId
    });
    
    // Actualizar desarrollo automático del proyecto
    const desarrolloAutomatico = await calcularDesarrolloAutomatico(proyectoId);
    await Proyecto.update({ desarrollo: desarrolloAutomatico }, { where: { id: proyectoId } });
    
    res.status(201).json(nuevaActividad);
  } catch (error) {
    console.error('Error al crear actividad:', error);
    res.status(500).json({ error: 'Error al crear la actividad' });
  }
});

// GET /proyectos/:proyectoId/actividades - Listar todas las actividades de un proyecto
app.get('/proyectos/:proyectoId/actividades', async (req, res) => {
  try {
    const { proyectoId } = req.params;
    
    // Verificar que el proyecto existe
    const proyecto = await Proyecto.findByPk(proyectoId);
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }
    
    const actividades = await Actividad.findAll({
      where: { proyectoId },
      order: [['fechaCreacion', 'DESC']]
    });
    
    // Asegurar que siempre devuelva un array
    const resultado = Array.isArray(actividades) ? actividades : [];
    res.json(resultado);
  } catch (error) {
    console.error('Error al obtener actividades:', error);
    res.status(500).json({ error: 'Error al obtener las actividades' });
  }
});

// PUT /actividades/:id - Actualizar una actividad
app.put('/actividades/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, estado } = req.body;
    
    const actividad = await Actividad.findByPk(id);
    
    if (!actividad) {
      return res.status(404).json({ error: 'Actividad no encontrada' });
    }
    
    // Si se está cambiando el estado a DETENIDO, verificar si se necesita nota de contexto
    const estadoAnterior = actividad.estado;
    const nuevoEstado = estado || actividad.estado;
    
    await actividad.update({
      titulo,
      descripcion,
      estado: nuevoEstado,
      fechaActualizacion: new Date()
    });
    
    // Actualizar desarrollo automático del proyecto
    const desarrolloAutomatico = await calcularDesarrolloAutomatico(actividad.proyectoId);
    await Proyecto.update({ desarrollo: desarrolloAutomatico }, { where: { id: actividad.proyectoId } });
    
    res.json(actividad);
  } catch (error) {
    console.error('Error al actualizar actividad:', error);
    res.status(500).json({ error: 'Error al actualizar la actividad' });
  }
});

// DELETE /actividades/:id - Eliminar una actividad
app.delete('/actividades/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const actividad = await Actividad.findByPk(id);
    
    if (!actividad) {
      return res.status(404).json({ error: 'Actividad no encontrada' });
    }
    
    const proyectoId = actividad.proyectoId;
    await actividad.destroy();
    
    // Actualizar desarrollo automático del proyecto
    const desarrolloAutomatico = await calcularDesarrolloAutomatico(proyectoId);
    await Proyecto.update({ desarrollo: desarrolloAutomatico }, { where: { id: proyectoId } });
    
    res.json({ message: 'Actividad eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar actividad:', error);
    res.status(500).json({ error: 'Error al eliminar la actividad' });
  }
});

// GET /actividades/:id - Obtener una actividad específica
app.get('/actividades/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const actividad = await Actividad.findByPk(id, {
      include: [{ model: Proyecto, as: 'proyecto' }]
    });
    
    if (!actividad) {
      return res.status(404).json({ error: 'Actividad no encontrada' });
    }
    
    res.json(actividad);
  } catch (error) {
    console.error('Error al obtener actividad:', error);
    res.status(500).json({ error: 'Error al obtener la actividad' });
  }
});

// Endpoints para Notas de Contexto

// POST /notas-contexto - Crear una nota de contexto
app.post('/notas-contexto', async (req, res) => {
  try {
    const { actividadId, proyectoId, nota, tipo } = req.body;
    
    const nuevaNota = await NotaContexto.create({
      actividadId,
      proyectoId,
      nota,
      tipo
    });
    
    res.status(201).json(nuevaNota);
  } catch (error) {
    console.error('Error al crear nota de contexto:', error);
    res.status(500).json({ error: 'Error al crear la nota de contexto' });
  }
});

// GET /proyectos/:proyectoId/notas-contexto - Obtener notas de contexto de un proyecto
app.get('/proyectos/:proyectoId/notas-contexto', async (req, res) => {
  try {
    const { proyectoId } = req.params;
    
    const notas = await NotaContexto.findAll({
      where: { proyectoId },
      order: [['fechaCreacion', 'DESC']],
      include: [
        { model: Actividad, as: 'actividad', required: false },
        { model: Proyecto, as: 'proyecto' }
      ]
    });
    
    res.json(notas);
  } catch (error) {
    console.error('Error al obtener notas de contexto:', error);
    res.status(500).json({ error: 'Error al obtener las notas de contexto' });
  }
});

// GET /notas-contexto/ultimas/:proyectoId - Obtener últimas notas de contexto de un proyecto
app.get('/notas-contexto/ultimas/:proyectoId', async (req, res) => {
  try {
    const { proyectoId } = req.params;
    
    const notas = await NotaContexto.findAll({
      where: { proyectoId },
      order: [['fechaCreacion', 'DESC']],
      limit: 5,
      include: [
        { model: Actividad, as: 'actividad', required: false }
      ]
    });
    
    res.json(notas);
  } catch (error) {
    console.error('Error al obtener últimas notas de contexto:', error);
    res.status(500).json({ error: 'Error al obtener las últimas notas de contexto' });
  }
});

// PUT /proyectos/:id/reabrir - Reabrir un proyecto cerrado
app.put('/proyectos/:id/reabrir', async (req, res) => {
  try {
    const { id } = req.params;
    const proyecto = await Proyecto.findByPk(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }
    
    // Verificar que el proyecto esté cerrado
    if (!['Finalizado', 'Cerrado'].includes(proyecto.estado)) {
      return res.status(400).json({ error: 'El proyecto no está cerrado' });
    }
    
    // Reabrir el proyecto cambiando a estado "En Proceso"
    await proyecto.update({ 
      estado: 'En Proceso',
      fechaActualizacion: new Date()
    });
    
    res.json(proyecto);
  } catch (error) {
    console.error('Error al reabrir proyecto:', error);
    res.status(500).json({ error: 'Error al reabrir el proyecto' });
  }
});

// Manejo de errores no capturados
process.on('uncaughtException', (error) => {
  console.error('Error no capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Rechazo no manejado:', reason);
});

// Iniciar servidor
const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// Manejar errores del servidor
server.on('error', (error) => {
  console.error('Error del servidor:', error);
});

// Evitar que el proceso se cierre
process.on('SIGINT', () => {
  console.log('\nRecibido SIGINT. Cerrando servidor...');
  server.close(() => {
    console.log('Servidor cerrado');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\nRecibido SIGTERM. Cerrando servidor...');
  server.close(() => {
    console.log('Servidor cerrado');
    process.exit(0);
  });
});
