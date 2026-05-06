// Variables globales
let vistaActual = 'activos';
let proyectoActualId = null;

// Elementos del DOM
const proyectoForm = document.getElementById('proyectoForm');
const projectsList = document.getElementById('projectsList');
const createModal = document.getElementById('createModal');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const actividadesModal = document.getElementById('actividadesModal');
const actividadForm = document.getElementById('actividadForm');
const notaRapidaModal = document.getElementById('notaRapidaModal');
const notaRapidaForm = document.getElementById('notaRapidaForm');

// ===== FUNCIONES PRINCIPALES =====

// Función para cargar proyectos activos
async function cargarProyectosActivos() {
    try {
        const proyectos = LocalStorageManager.getActiveProjects();
        
        // Calcular salud para cada proyecto
        const proyectosConSalud = proyectos.map(proyecto => ({
            ...proyecto,
            salud: calcularSemafiroSalud(proyecto)
        }));
        
        mostrarProyectos(proyectosConSalud, 'activos');
        
        // Verificar carga cognitiva
        await verificarCargaCognitiva();
    } catch (error) {
        console.error('Error al cargar proyectos activos:', error);
        mostrarError('Error al cargar los proyectos activos');
    }
}

// Función para cargar proyectos cerrados
async function cargarProyectosCerrados() {
    try {
        const proyectos = LocalStorageManager.getClosedProjects();
        
        // Calcular salud para cada proyecto
        const proyectosConSalud = proyectos.map(proyecto => ({
            ...proyecto,
            salud: calcularSemafiroSalud(proyecto)
        }));
        
        mostrarProyectos(proyectosConSalud, 'cerrados');
    } catch (error) {
        console.error('Error al cargar proyectos cerrados:', error);
        mostrarError('Error al cargar los proyectos cerrados');
    }
}

// Funciones para mostrar proyectos (tabs)
function mostrarProyectosActivos() {
    vistaActual = 'activos';
    
    // Actualizar tabs
    document.getElementById('activosTab').classList.add('active');
    document.getElementById('cerradosTab').classList.remove('active');
    
    // Actualizar título
    document.getElementById('sectionTitle').textContent = 'Proyectos Activos';
    
    // Mostrar botón de nuevo proyecto
    document.getElementById('nuevoProyectoBtn').style.display = 'block';
    
    // Cargar proyectos activos
    cargarProyectosActivos();
}

function mostrarProyectosCerrados() {
    vistaActual = 'cerrados';
    
    // Actualizar tabs
    document.getElementById('cerradosTab').classList.add('active');
    document.getElementById('activosTab').classList.remove('active');
    
    // Actualizar título
    document.getElementById('sectionTitle').textContent = 'Proyectos Cerrados';
    
    // Ocultar botón de nuevo proyecto
    document.getElementById('nuevoProyectoBtn').style.display = 'none';
    
    // Cargar proyectos cerrados
    cargarProyectosCerrados();
}

// Función para reabrir un proyecto
async function reabrirProyecto(proyectoId) {
    if (!confirm('¿Estás seguro de que deseas reabrir este proyecto?')) {
        return;
    }
    
    try {
        const proyecto = LocalStorageManager.reopenProject(proyectoId);
        
        if (proyecto) {
            mostrarExito('Proyecto reabierto exitosamente');
            
            // Recargar la vista actual
            if (vistaActual === 'activos') {
                cargarProyectosActivos();
            } else {
                cargarProyectosCerrados();
            }
        } else {
            mostrarError('No se pudo reabrir el proyecto');
        }
    } catch (error) {
        console.error('Error al reabrir proyecto:', error);
        mostrarError('Error al reabrir el proyecto');
    }
}

// ===== GESTIÓN DE PROYECTOS =====

// Función para mostrar proyectos en la interfaz
function mostrarProyectos(proyectos, tipoVista = 'activos') {
    if (proyectos.length === 0) {
        const mensajeVacia = tipoVista === 'activos' 
            ? '<h3>No hay proyectos activos</h3><p>Crea tu primer proyecto o importa datos desde un backup</p>'
            : '<h3>No hay proyectos cerrados</h3><p>No tienes proyectos finalizados o cerrados</p>';
        
        projectsList.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                ${mensajeVacia}
            </div>
        `;
        return;
    }

    projectsList.innerHTML = proyectos.map(proyecto => {
        // Escapar correctamente el nombre del proyecto
        const nombreEscapado = proyecto.nombre.replace(/'/g, "\\'").replace(/"/g, '\\"');
        
        // Convertir ID a string y escaparlo para JavaScript
        const idString = String(proyecto.id);
        const idEscapado = idString.replace(/'/g, "\\'").replace(/"/g, '\\"');
        
        return `
        <div class="project-card ${proyecto.salud ? `salud-${proyecto.salud.color}` : ''} ${proyecto.salud ? `tooltip-custom tooltip-salud-${proyecto.salud.color}` : ''}" 
             ${proyecto.salud ? `data-tooltip="${getTooltipSalud(proyecto.salud)}"` : ''}>
            <div class="project-header">
                <div>
                    <div class="project-title">${proyecto.nombre}</div>
                    <div>
                        <span class="project-status status-${proyecto.estado.toLowerCase().replace(' ', '-')}">${proyecto.estado}</span>
                        ${proyecto.salud ? getSaludIndicador(proyecto.salud) : ''}
                    </div>
                </div>
            </div>
            
            ${proyecto.descripcion ? `<p class="project-description">${proyecto.descripcion}</p>` : ''}
            
            <div class="project-dates">
                ${proyecto.fechaInicio ? `<span>📅 Inicio: ${formatDate(proyecto.fechaInicio)}</span>` : ''}
                ${proyecto.fechaFin ? `<span>🎯 Fin: ${formatDate(proyecto.fechaFin)}</span>` : ''}
            </div>
            
            ${proyecto.salud ? getProgresoMejorado(proyecto.salud, proyecto.tiempoAsignado) : `
            <div class="project-progress">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>Desarrollo: ${proyecto.desarrollo || 0}%</span>
                    <span>Tiempo: ${proyecto.tiempoAsignado}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${proyecto.desarrollo || 0}%"></div>
                </div>
            </div>
            `}
            
            <div class="project-actions">
                <button class="btn btn-small btn-actividades" onclick="abrirActividadesModal('${idEscapado}', '${nombreEscapado}')">
                    📋 Actividades
                </button>
                ${tipoVista === 'cerrados' ? 
                    `<button class="btn btn-small btn-success" onclick="reabrirProyecto('${idEscapado}')">
                        🔄 Reabrir
                    </button>` :
                    `<button class="btn btn-small btn-edit" onclick="editarProyecto('${idEscapado}')">Editar</button>`
                }
            </div>
        </div>
    `;
    }).join('');
}

// Función para crear un nuevo proyecto
async function crearProyecto(e) {
    e.preventDefault();
    
    const formData = new FormData(proyectoForm);
    const proyecto = {
        nombre: formData.get('nombre'),
        descripcion: formData.get('descripcion'),
        fechaInicio: formData.get('fechaInicio') || null,
        fechaFin: formData.get('fechaFin') || null,
        estado: formData.get('estado'),
        tiempoAsignado: parseInt(formData.get('tiempoAsignado')) || 0,
        desarrollo: 0
    };

    try {
        const nuevoProyecto = LocalStorageManager.createProject(proyecto);
        
        closeCreateModal();
        cargarProyectosActivos();
        mostrarExito('Proyecto creado exitosamente');
        proyectoForm.reset();
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al crear el proyecto');
    }
}

// Función para editar un proyecto - CORREGIDA
async function editarProyecto(id) {
    try {
        console.log('Editando proyecto con ID:', id);
        
        // Verificar que LocalStorageManager esté disponible
        if (typeof LocalStorageManager === 'undefined') {
            console.error('LocalStorageManager no está disponible');
            mostrarError('Error: LocalStorageManager no encontrado');
            return;
        }
        
        const proyecto = LocalStorageManager.getProject(id);
        
        if (!proyecto) {
            console.error('Proyecto no encontrado con ID:', id);
            mostrarError('Proyecto no encontrado');
            return;
        }
        
        console.log('Proyecto encontrado:', proyecto);
        
        // Verificar que los elementos del DOM existan
        const editModal = document.getElementById('editModal');
        if (!editModal) {
            console.error('Modal de edición no encontrado');
            mostrarError('Error: Modal de edición no encontrado');
            return;
        }
        
        // Llenar el formulario de edición
        document.getElementById('editId').value = proyecto.id;
        document.getElementById('editNombre').value = proyecto.nombre;
        document.getElementById('editDescripcion').value = proyecto.descripcion || '';
        document.getElementById('editFechaInicio').value = proyecto.fechaInicio || '';
        document.getElementById('editFechaFin').value = proyecto.fechaFin || '';
        document.getElementById('editEstado').value = proyecto.estado;
        document.getElementById('editTiempoAsignado').value = proyecto.tiempoAsignado;
        document.getElementById('editDesarrollo').value = proyecto.desarrollo || 0;
        
        console.log('Formulario llenado, mostrando modal...');
        
        // Mostrar el modal
        editModal.style.display = 'block';
        
        console.log('Modal mostrado correctamente');
    } catch (error) {
        console.error('Error al cargar proyecto para editar:', error);
        mostrarError('Error al cargar el proyecto: ' + error.message);
    }
}

// Función para actualizar un proyecto
async function actualizarProyecto(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const proyecto = {
        nombre: document.getElementById('editNombre').value,
        descripcion: document.getElementById('editDescripcion').value,
        fechaInicio: document.getElementById('editFechaInicio').value || null,
        fechaFin: document.getElementById('editFechaFin').value || null,
        estado: document.getElementById('editEstado').value,
        tiempoAsignado: parseInt(document.getElementById('editTiempoAsignado').value) || 0,
        desarrollo: parseInt(document.getElementById('editDesarrollo').value) || 0
    };

    try {
        const proyectoActualizado = LocalStorageManager.updateProject(id, proyecto);
        
        if (proyectoActualizado) {
            closeEditModal();
            
            // Recargar la vista correcta según el nuevo estado
            if (['Finalizado', 'Cerrado'].includes(proyecto.estado)) {
                if (vistaActual === 'activos') {
                    mostrarProyectosCerrados();
                } else {
                    cargarProyectosCerrados();
                }
            } else {
                if (vistaActual === 'cerrados') {
                    mostrarProyectosActivos();
                } else {
                    cargarProyectosActivos();
                }
            }
            
            mostrarExito('Proyecto actualizado exitosamente');
        } else {
            mostrarError('No se pudo actualizar el proyecto');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al actualizar el proyecto');
    }
}

// ===== GESTIÓN DE ACTIVIDADES =====

// Función para abrir el modal de actividades - CORREGIDA Y MEJORADA
function abrirActividadesModal(proyectoId, proyectoNombre) {
    try {
        console.log('=== INICIANDO ABRIR MODAL DE ACTIVIDADES ===');
        console.log('ID del proyecto:', proyectoId);
        console.log('Nombre del proyecto:', proyectoNombre);
        
        // Verificar que LocalStorageManager esté disponible
        if (typeof LocalStorageManager === 'undefined') {
            console.error('LocalStorageManager no está disponible');
            mostrarError('Error: LocalStorageManager no encontrado');
            return;
        }
        
        // Verificar que el proyecto exista
        const proyecto = LocalStorageManager.getProject(proyectoId);
        if (!proyecto) {
            console.error('Proyecto no encontrado con ID:', proyectoId);
            mostrarError('Proyecto no encontrado');
            return;
        }
        
        console.log('Proyecto verificado:', proyecto);
        
        proyectoActualId = proyectoId;
        
        // Verificar que los elementos del DOM existan
        const actividadesModal = document.getElementById('actividadesModal');
        const actividadesModalTitle = document.getElementById('actividadesModalTitle');
        const actividadProyectoId = document.getElementById('actividadProyectoId');
        
        console.log('Verificando elementos del DOM...');
        console.log('actividadesModal:', actividadesModal);
        console.log('actividadesModalTitle:', actividadesModalTitle);
        console.log('actividadProyectoId:', actividadProyectoId);
        
        if (!actividadesModal) {
            console.error('Modal de actividades no encontrado');
            mostrarError('Error: Modal de actividades no encontrado');
            return;
        }
        
        if (!actividadesModalTitle) {
            console.error('Título del modal de actividades no encontrado');
            mostrarError('Error: Título del modal no encontrado');
            return;
        }
        
        if (!actividadProyectoId) {
            console.error('Campo proyectoId no encontrado');
            mostrarError('Error: Campo proyectoId no encontrado');
            return;
        }
        
        // Establecer título y proyectoId
        console.log('Estableciendo título y proyectoId...');
        actividadesModalTitle.textContent = `Actividades de ${proyectoNombre}`;
        actividadProyectoId.value = proyectoId;
        
        // Resetear el formulario de actividad
        if (actividadForm) {
            console.log('Reseteando formulario de actividad...');
            actividadForm.reset();
            // Eliminar listeners anteriores para evitar duplicados
            actividadForm.removeEventListener('submit', crearActividad);
            // Agregar listener correcto
            actividadForm.addEventListener('submit', crearActividad);
            console.log('Formulario reseteado y listener agregado');
        } else {
            console.error('Formulario de actividad no encontrado');
        }
        
        // Cargar actividades
        console.log('Cargando actividades...');
        cargarActividades(proyectoId);
        
        // Esperar un momento antes de mostrar el modal
        setTimeout(() => {
            console.log('Mostrando modal...');
            actividadesModal.style.display = 'block';
            console.log('Modal de actividades mostrado correctamente');
        }, 100);
        
        console.log('=== FUNCIÓN ABRIR MODAL COMPLETADA ===');
        
    } catch (error) {
        console.error('Error al abrir modal de actividades:', error);
        mostrarError('Error al abrir modal de actividades: ' + error.message);
    }
}

// Función para cargar actividades de un proyecto
async function cargarActividades(proyectoId) {
    try {
        console.log('Cargando actividades para proyecto:', proyectoId);
        
        const actividades = LocalStorageManager.getActivities(proyectoId);
        console.log('Actividades encontradas:', actividades);
        
        mostrarActividades(actividades);
    } catch (error) {
        console.error('Error al cargar actividades:', error);
        mostrarError('Error al cargar las actividades');
    }
}

// Función para mostrar actividades
function mostrarActividades(actividades) {
    const actividadesList = document.getElementById('actividadesList');
    
    if (!actividadesList) {
        console.error('Lista de actividades no encontrada');
        return;
    }
    
    if (actividades.length === 0) {
        actividadesList.innerHTML = `
            <div class="empty-activities">
                <p>📋 No hay actividades creadas aún</p>
                <p>Usa el formulario superior para crear la primera actividad</p>
            </div>
        `;
        return;
    }

    actividadesList.innerHTML = actividades.map(actividad => {
        // Convertir ID a string y escaparlo para JavaScript
        const idString = String(actividad.id);
        const idEscapado = idString.replace(/'/g, "\\'").replace(/"/g, '\\"');
        
        return `
        <div class="actividad-card">
            <div class="actividad-header">
                <div class="actividad-info">
                    <h4>${actividad.titulo}</h4>
                    <span class="actividad-estado estado-${actividad.estado.toLowerCase()}">
                        ${getEstadoIcono(actividad.estado)} ${actividad.estado}
                    </span>
                </div>
            </div>
            
            ${actividad.descripcion ? `<p class="actividad-descripcion">${actividad.descripcion}</p>` : ''}
            
            <div class="actividad-meta">
                <span>📅 ${formatDate(actividad.fechaCreacion)}</span>
            </div>
            
            <div class="actividad-actions">
                <button class="btn-actividad btn-edit" onclick="editarActividad('${idEscapado}')">
                    ✏️ Editar
                </button>
                <button class="btn-actividad btn-delete" onclick="eliminarActividad('${idEscapado}')">
                    🗑️ Eliminar
                </button>
                ${actividad.estado === 'DETENIDO' ? 
                    `<button class="btn-actividad btn-note" onclick="abrirNotaRapidaModal('${idEscapado}', 'DETENIMIENTO')">
                        📝 Nota
                    </button>` : ''
                }
            </div>
        </div>
    `;
    }).join('');
}

// Función para crear una actividad - CORREGIDA
async function crearActividad(e) {
    e.preventDefault();
    
    console.log('=== INICIANDO CREACIÓN DE ACTIVIDAD ===');
    
    // Verificar que el formulario exista
    if (!actividadForm) {
        console.error('El formulario de actividad no existe');
        mostrarError('Error: Formulario de actividad no encontrado');
        return;
    }
    
    const formData = new FormData(actividadForm);
    const actividad = {
        titulo: formData.get('titulo'),
        descripcion: formData.get('descripcion'),
        estado: formData.get('estado'),
        proyectoId: parseInt(formData.get('proyectoId'))
    };

    console.log('Datos de actividad:', actividad);

    // Validar datos
    if (!actividad.titulo || actividad.titulo.trim() === '') {
        mostrarError('El título de la actividad es requerido');
        return;
    }

    if (!actividad.proyectoId) {
        mostrarError('El ID del proyecto es requerido');
        return;
    }

    try {
        const nuevaActividad = LocalStorageManager.createActivity(actividad);
        
        console.log('Actividad creada:', nuevaActividad);
        
        // Limpiar formulario
        actividadForm.reset();
        
        // Recargar actividades
        cargarActividades(actividad.proyectoId);
        
        // Actualizar vista de proyectos
        if (vistaActual === 'activos') {
            cargarProyectosActivos();
        } else {
            cargarProyectosCerrados();
        }
        
        mostrarExito('Actividad creada exitosamente');
        console.log('=== CREACIÓN DE ACTIVIDAD COMPLETADA ===');
    } catch (error) {
        console.error('Error al crear actividad:', error);
        mostrarError('Error al crear la actividad');
    }
}

// Función para editar una actividad
async function editarActividad(id) {
    try {
        const actividad = LocalStorageManager.getActivity(id);
        
        if (!actividad) {
            mostrarError('Actividad no encontrada');
            return;
        }
        
        // Llenar formulario con datos existentes
        document.getElementById('actividadTitulo').value = actividad.titulo;
        document.getElementById('actividadDescripcion').value = actividad.descripcion || '';
        document.getElementById('actividadEstado').value = actividad.estado;
        
        // Cambiar el handler del formulario para actualizar
        actividadForm.removeEventListener('submit', crearActividad);
        actividadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            actualizarActividad(id);
        });
        
        // Abrir panel
        document.getElementById('createActivityPanel').style.display = 'block';
        document.querySelector('.panel-arrow').textContent = '↑';
        
        // Hacer scroll al formulario
        document.getElementById('createActivityPanel').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('Error al cargar actividad:', error);
        mostrarError('Error al cargar la actividad');
    }
}

// Función para actualizar una actividad
async function actualizarActividad(id) {
    const actividad = {
        titulo: document.getElementById('actividadTitulo').value,
        descripcion: document.getElementById('actividadDescripcion').value,
        estado: document.getElementById('actividadEstado').value
    };

    try {
        const actividadActualizada = LocalStorageManager.updateActivity(id, actividad);
        
        if (actividadActualizada) {
            // Restaurar handler original
            actividadForm.removeEventListener('submit', arguments.callee);
            actividadForm.addEventListener('submit', crearActividad);
            
            // Limpiar formulario y cerrar panel
            actividadForm.reset();
            document.getElementById('createActivityPanel').style.display = 'none';
            document.querySelector('.panel-arrow').textContent = '↓';
            
            // Recargar actividades
            cargarActividades(actividadActualizada.proyectoId);
            
            // Actualizar vista de proyectos si es necesario
            if (vistaActual === 'activos') {
                cargarProyectosActivos();
            } else {
                cargarProyectosCerrados();
            }
            
            mostrarExito('Actividad actualizada exitosamente');
        } else {
            mostrarError('No se pudo actualizar la actividad');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al actualizar la actividad');
    }
}

// Función para eliminar una actividad
async function eliminarActividad(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta actividad?')) {
        return;
    }
    
    try {
        const actividad = LocalStorageManager.getActivity(id);
        
        if (actividad && LocalStorageManager.deleteActivity(id)) {
            cargarActividades(actividad.proyectoId);
            
            // Actualizar vista de proyectos
            if (vistaActual === 'activos') {
                cargarProyectosActivos();
            } else {
                cargarProyectosCerrados();
            }
            
            mostrarExito('Actividad eliminada exitosamente');
        } else {
            mostrarError('No se pudo eliminar la actividad');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al eliminar la actividad');
    }
}

// ===== GESTIÓN DE NOTAS =====

// Función para abrir modal de nota rápida
function abrirNotaRapidaModal(actividadId, razon = 'DETENIMIENTO') {
    const actividad = LocalStorageManager.getActivity(actividadId);
    
    if (!actividad) {
        mostrarError('Actividad no encontrada');
        return;
    }
    
    document.getElementById('notaActividadId').value = actividadId;
    document.getElementById('notaRazon').value = razon;
    
    const tituloMap = {
        'DETENIMIENTO': 'Nota de Detenimiento',
        'RETRASO': 'Nota de Retraso',
        'CAMBIO': 'Nota de Cambio',
        'CORRECCION': 'Nota de Corrección',
        'CIERRE_SESION': 'Nota de Cierre de Sesión'
    };
    
    document.getElementById('notaRapidaTitle').textContent = tituloMap[razon] || 'Nota de Contexto';
    notaRapidaModal.style.display = 'block';
}

// Función para crear nota rápida
async function crearNotaRapida(e) {
    e.preventDefault();
    
    const nota = {
        contenido: document.getElementById('notaContenido').value,
        razon: document.getElementById('notaRazon').value,
        actividadId: parseInt(document.getElementById('notaActividadId').value)
    };

    try {
        const nuevaNota = LocalStorageManager.createNote(nota);
        
        closeNotaRapidaModal();
        mostrarExito('Nota guardada exitosamente');
    } catch (error) {
        console.error('Error:', error);
        mostrarError('Error al guardar la nota');
    }
}

// ===== INTELIGENCIA DE NEGOCIO =====

// Función para calcular semáforo de salud
function calcularSemafiroSalud(proyecto) {
    const { fechaInicio, fechaFin, desarrollo } = proyecto;
    
    // Si no hay fechas, no se puede calcular salud
    if (!fechaInicio || !fechaFin) {
        return {
            color: 'gris',
            progresoEsperado: 0,
            desarrollo,
            retraso: 0,
            mensaje: 'Sin fechas definidas'
        };
    }
    
    const ahora = new Date();
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    
    // Si el proyecto no ha comenzado
    if (ahora < inicio) {
        return {
            color: 'gris',
            progresoEsperado: 0,
            desarrollo,
            retraso: 0,
            mensaje: 'Proyecto no iniciado'
        };
    }
    
    // Calcular progreso esperado
    const progresoEsperado = Math.min(((ahora - inicio) / (fin - inicio)) * 100, 100);
    
    let color, mensaje;
    const retraso = desarrollo - progresoEsperado;
    
    if (ahora > fin) {
        color = 'rojo';
        mensaje = 'Proyecto vencido';
    } else if (retraso >= -15) {
        color = 'verde';
        mensaje = 'En tiempo o adelantado';
    } else if (retraso >= -30) {
        color = 'amarillo';
        mensaje = 'Leve retraso';
    } else {
        color = 'rojo';
        mensaje = 'Retraso crítico';
    }
    
    return {
        color,
        progresoEsperado: Math.round(progresoEsperado * 10) / 10,
        desarrollo,
        retraso: Math.round(retraso * 10) / 10,
        mensaje
    };
}

// Función para calcular carga cognitiva
async function verificarCargaCognitiva() {
    try {
        const proyectos = LocalStorageManager.getActiveProjects();
        const tiempoTotal = proyectos.reduce((total, proyecto) => total + (proyecto.tiempoAsignado || 0), 0);
        
        if (tiempoTotal > 80) {
            const proyectosEnRiesgo = proyectos
                .filter(p => p.tiempoAsignado > 0)
                .map(p => `• ${p.nombre} (${p.tiempoAsignado}%)`)
                .join('\n');
            
            mostrarAlertaCognitiva(tiempoTotal, proyectosEnRiesgo);
        }
    } catch (error) {
        console.error('Error al verificar carga cognitiva:', error);
    }
}

// Función para mostrar alerta cognitiva
function mostrarAlertaCognitiva(tiempoTotal, proyectosEnRiesgo) {
    const alerta = document.getElementById('cognitivaAlert');
    const mensaje = document.getElementById('cognitivaMessage');
    
    mensaje.innerHTML = `
        Tiempo total asignado: ${tiempoTotal}%<br>
        <small>Proyectos en riesgo:<br>${proyectosEnRiesgo}</small>
    `;
    
    alerta.style.display = 'block';
    
    // Auto-ocultar después de 10 segundos
    setTimeout(() => {
        if (alerta.style.display === 'block') {
            alerta.style.display = 'none';
        }
    }, 10000);
}

// ===== UTILIDADES DE UI =====

// Funciones para obtener indicadores visuales
function getSaludIndicador(salud) {
    const colorClass = `salud-${salud.color}`;
    const iconClass = salud.color;
    return `
        <span class="salud-indicador ${colorClass}">
            <span class="salud-icono ${iconClass}"></span>
            ${salud.mensaje}
        </span>
    `;
}

function getTooltipSalud(salud) {
    if (!salud) return '';
    
    let detalle = '';
    if (salud.retraso > 0) {
        detalle = `Retraso: ${salud.retraso}%`;
    } else if (salud.retraso < 0) {
        detalle = `Adelanto: ${Math.abs(salud.retraso)}%`;
    } else {
        detalle = 'En tiempo';
    }
    
    return `Progreso: ${salud.desarrollo}% | Esperado: ${salud.progresoEsperado}% | ${detalle}`;
}

function getProgresoMejorado(salud, tiempoAsignado) {
    return `
        <div class="progreso-container">
            <div class="progreso-info">
                <span>Desarrollo: ${salud.desarrollo}%</span>
                <span>Tiempo: ${tiempoAsignado}%</span>
            </div>
            <div class="progreso-doble">
                <div class="progreso-barra">
                    <div class="progreso-fill desarrollo" style="width: ${salud.desarrollo}%"></div>
                </div>
                <div class="progreso-barra">
                    <div class="progreso-fill esperado" style="width: ${salud.progresoEsperado}%"></div>
                </div>
            </div>
            <div class="progreso-leyenda">
                <span class="leyenda-desarrollo">● Desarrollo</span>
                <span class="leyenda-esperado">● Esperado</span>
            </div>
        </div>
    `;
}

function getEstadoIcono(estado) {
    const iconos = {
        'PENDIENTE': '⏳',
        'EN_PROGRESO': '🔄',
        'DETENIDO': '⏸️',
        'FINALIZADO': '✅'
    };
    return iconos[estado] || '📋';
}

function formatDate(dateString) {
    if (!dateString) return 'No definida';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Funciones de modales
function openCreateModal() {
    createModal.style.display = 'block';
}

function closeCreateModal() {
    createModal.style.display = 'none';
    proyectoForm.reset();
}

function closeEditModal() {
    editModal.style.display = 'none';
    editForm.reset();
}

function closeActividadesModal() {
    actividadesModal.style.display = 'none';
    if (actividadForm) {
        actividadForm.reset();
    }
    proyectoActualId = null;
}

function closeNotaRapidaModal() {
    notaRapidaModal.style.display = 'none';
    notaRapidaForm.reset();
}

function closeImportarModal() {
    document.getElementById('importarModal').style.display = 'none';
    resetearFormularioImportar();
}

function closeCognitivaAlert() {
    document.getElementById('cognitivaAlert').style.display = 'none';
}

function togglePanel(panelId) {
    const panel = document.getElementById(panelId);
    const arrow = panel.previousElementSibling.querySelector('.panel-arrow');
    
    if (panel.style.display === 'none') {
        panel.style.display = 'block';
        arrow.textContent = '↑';
    } else {
        panel.style.display = 'none';
        arrow.textContent = '↓';
    }
}

// Funciones de mensajes
function mostrarExito(mensaje) {
    // Crear toast de éxito
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
        <span class="toast-icon">✅</span>
        <span class="toast-message">${mensaje}</span>
    `;
    document.body.appendChild(toast);
    
    // Mostrar y ocultar
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function mostrarError(mensaje) {
    // Crear toast de error
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.innerHTML = `
        <span class="toast-icon">❌</span>
        <span class="toast-message">${mensaje}</span>
    `;
    document.body.appendChild(toast);
    
    // Mostrar y ocultar
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== FUNCIONES DE BACKUP =====

// Variables globales para importación
let datosImportar = null;

// Función para exportar datos
function exportarDatos() {
    try {
        // Verificar que LocalStorageManager esté disponible
        if (typeof LocalStorageManager === 'undefined') {
            mostrarError('Error: LocalStorageManager no disponible');
            return;
        }

        // Exportar todos los datos
        const datos = LocalStorageManager.exportData();
        
        // Crear el blob JSON
        const blob = new Blob([JSON.stringify(datos, null, 2)], { 
            type: 'application/json' 
        });
        
        // Crear URL para descarga
        const url = URL.createObjectURL(blob);
        
        // Generar nombre de archivo con timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const nombreArchivo = `devpulse-backup-${timestamp}.json`;
        
        // Crear enlace de descarga
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = nombreArchivo;
        enlace.style.display = 'none';
        
        // Agregar al DOM y hacer clic
        document.body.appendChild(enlace);
        enlace.click();
        
        // Limpiar
        document.body.removeChild(enlace);
        URL.revokeObjectURL(url);
        
        mostrarExito(`Datos exportados exitosamente: ${nombreArchivo}`);
        
        // Mostrar estadísticas
        console.log('Estadísticas de exportación:', {
            proyectos: datos.projects.length,
            actividades: datos.activities.length,
            notas: datos.notes.length,
            tamaño: JSON.stringify(datos).length
        });
        
    } catch (error) {
        console.error('Error al exportar datos:', error);
        mostrarError('Error al exportar los datos: ' + error.message);
    }
}

// Función para mostrar modal de importar
function mostrarImportarModal() {
    document.getElementById('importarModal').style.display = 'block';
    resetearFormularioImportar();
}

// Función para resetear formulario de importar
function resetearFormularioImportar() {
    document.getElementById('archivoImportar').value = '';
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('importarPreview').style.display = 'none';
    document.getElementById('btnPrevisualizar').style.display = 'inline-block';
    document.getElementById('btnImportar').style.display = 'none';
    datosImportar = null;
}

// Función para previsualizar importación
function previsualizarImportar() {
    const archivoInput = document.getElementById('archivoImportar');
    const archivo = archivoInput.files[0];
    
    if (!archivo) {
        mostrarError('Por favor, selecciona un archivo JSON');
        return;
    }
    
    if (!archivo.name.endsWith('.json')) {
        mostrarError('El archivo debe ser de tipo JSON');
        return;
    }
    
    // Mostrar información del archivo
    document.getElementById('fileName').textContent = archivo.name;
    document.getElementById('fileSize').textContent = formatFileSize(archivo.size);
    document.getElementById('fileInfo').style.display = 'flex';
    
    // Leer el archivo
    const lector = new FileReader();
    lector.onload = function(e) {
        try {
            const contenido = e.target.result;
            datosImportar = JSON.parse(contenido);
            
            // Validar estructura del archivo
            if (!validarEstructuraBackup(datosImportar)) {
                mostrarError('El archivo no tiene la estructura válida de backup de DevPulse');
                return;
            }
            
            // Mostrar vista previa
            mostrarVistaPrevia(datosImportar);
            
        } catch (error) {
            console.error('Error al leer archivo:', error);
            mostrarError('Error al leer el archivo JSON: ' + error.message);
        }
    };
    
    lector.readAsText(archivo);
}

// Función para validar estructura del backup
function validarEstructuraBackup(datos) {
    return datos && 
           typeof datos === 'object' &&
           Array.isArray(datos.projects) &&
           Array.isArray(datos.activities) &&
           Array.isArray(datos.notes);
}

// Función para mostrar vista previa
function mostrarVistaPrevia(datos) {
    const stats = `
        <div class="stat-item">
            <div class="stat-number">${datos.projects.length}</div>
            <div class="stat-label">Proyectos</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">${datos.activities.length}</div>
            <div class="stat-label">Actividades</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">${datos.notes.length}</div>
            <div class="stat-label">Notas</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">${formatFileSize(JSON.stringify(datos).length)}</div>
            <div class="stat-label">Tamaño</div>
        </div>
    `;
    
    document.getElementById('previewStats').innerHTML = stats;
    document.getElementById('importarPreview').style.display = 'block';
    document.getElementById('btnPrevisualizar').style.display = 'none';
    document.getElementById('btnImportar').style.display = 'inline-block';
}

// Función para importar datos
function importarDatos() {
    if (!datosImportar) {
        mostrarError('No hay datos para importar');
        return;
    }
    
    // Confirmar importación
    if (!confirm('⚠️ ESTÁS A PUNTO DE REEMPLAZAR TODOS LOS DATOS ACTUALES\n\n¿Estás seguro de que deseas continuar?\n\nEsta acción no se puede deshacer.')) {
        return;
    }
    
    try {
        // Importar datos usando LocalStorageManager
        const resultado = LocalStorageManager.importData(datosImportar);
        
        if (resultado) {
            mostrarExito('Datos importados exitosamente');
            closeImportarModal();
            
            // Recargar la vista actual
            if (vistaActual === 'activos') {
                cargarProyectosActivos();
            } else {
                cargarProyectosCerrados();
            }
            
            console.log('Importación completada:', {
                proyectos: datosImportar.projects.length,
                actividades: datosImportar.activities.length,
                notas: datosImportar.notes.length
            });
            
        } else {
            mostrarError('Error al importar los datos');
        }
        
    } catch (error) {
        console.error('Error al importar datos:', error);
        mostrarError('Error al importar los datos: ' + error.message);
    }
}

// Función para formatear tamaño de archivo
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Función adicional para resetear el formulario de actividad
function resetActividadForm() {
    if (actividadForm) {
        actividadForm.reset();
    }
}

// ===== EVENT LISTENERS =====

// Inicializar event listeners cuando el DOM esté listo
function initializeEventListeners() {
    console.log('Inicializando event listeners...');
    
    // Verificar que los elementos existan
    if (!proyectoForm) {
        console.error('proyectoForm no encontrado');
        return;
    }
    
    if (!editForm) {
        console.error('editForm no encontrado');
        return;
    }
    
    if (!actividadForm) {
        console.error('actividadForm no encontrado');
        return;
    }
    
    if (!notaRapidaForm) {
        console.error('notaRapidaForm no encontrado');
        return;
    }
    
    // Event listeners de formularios
    proyectoForm.addEventListener('submit', crearProyecto);
    editForm.addEventListener('submit', actualizarProyecto);
    actividadForm.addEventListener('submit', crearActividad);
    notaRapidaForm.addEventListener('submit', crearNotaRapida);
    
    // Event listener para el input de archivo
    const archivoInput = document.getElementById('archivoImportar');
    if (archivoInput) {
        archivoInput.addEventListener('change', function() {
            // Resetear vista previa cuando se cambia el archivo
            document.getElementById('importarPreview').style.display = 'none';
            document.getElementById('btnPrevisualizar').style.display = 'inline-block';
            document.getElementById('btnImportar').style.display = 'none';
            datosImportar = null;
        });
    }
    
    // Cerrar modals al hacer clic fuera
    window.addEventListener('click', function(event) {
        if (event.target === createModal) {
            closeCreateModal();
        }
        if (event.target === editModal) {
            closeEditModal();
        }
        if (event.target === actividadesModal) {
            closeActividadesModal();
        }
        if (event.target === notaRapidaModal) {
            closeNotaRapidaModal();
        }
        if (event.target === document.getElementById('importarModal')) {
            closeImportarModal();
        }
    });

    // Cerrar modals con Escape
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeCreateModal();
            closeEditModal();
            closeActividadesModal();
            closeNotaRapidaModal();
            if (document.getElementById('importarModal').style.display === 'block') {
                closeImportarModal();
            }
        }
    });
    
    console.log('Event listeners inicializados correctamente');
}

// ===== INICIALIZACIÓN =====

// Cargar proyectos al iniciar la página
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM cargado, inicializando DevPulse...');
    
    // Verificar que LocalStorageManager esté disponible
    if (typeof LocalStorageManager === 'undefined') {
        console.error('LocalStorageManager no está disponible');
        mostrarError('Error: LocalStorageManager no encontrado');
        return;
    }
    
    console.log('LocalStorageManager disponible');
    
    // Inicializar event listeners
    initializeEventListeners();
    
    console.log('Cargando proyectos...');
    
    cargarProyectosActivos();
    
    console.log('Inicialización completada');
});
