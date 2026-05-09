console.log("Tarea.js loaded");

const keyTarea = "devpulse_tareas";
var formActionActividad = 'new';

const TASK_STATES = {
    ACTIVE: ['Pendiente', 'Proceso', 'Revision'],
    CLOSED: ['Cerrado'],
    ALL: ['Pendiente', 'Proceso', 'Revision', 'Cerrado']
};

const TASK_PRIORITY = ['Baja', 'Media', 'Alta', 'Urgente'];

const formActividad = document.getElementById('formActividad');

formActividad.addEventListener('submit', function (event) {
    event.preventDefault();
    console.log('Form formActividad submission prevented!');

    const formData = new FormData(formActividad);
    const data = Object.fromEntries(formData.entries());
    console.log("All values:", data);


    let idTarea = Date.now();
    let fecha_actualizacion = null;
    let fecha_cierre = null;
    let fecha_creacion = null;
    
    if (formActionActividad==='new') {
        fecha_creacion = new Date().toISOString();
    } else {
        const task = findTaskById(data.formAId);
        fecha_creacion = task.fecha_creacion;
    }

    if (formActionActividad === 'edit') {
        idTarea = data.formAId;
        fecha_actualizacion = new Date().toISOString();
    }

    if (data.formAEstatus === 'Cerrado') {
        fecha_cierre = new Date().toISOString();
    }

    const tarea = {
        id: idTarea,
        idProyecto: data.formAIdProyecto,
        fecha_creacion: fecha_creacion,
        fecha_actualizacion: fecha_actualizacion,
        fecha_cierre: fecha_cierre,
        actividad: data.formAActividad,
        descripcion: data.formADescripcion,
        estatus: data.formAEstatus,
        prioridad: data.formAPrioridad
    };

    console.log("Tarea:", tarea);
    console.log("All values:", data);

    const actividades = getActividades();
    console.log("Actividades:", actividades);

    if (formActionActividad === 'new') {
        actividades.unshift(tarea);
    } else if (formActionActividad === 'edit') {
        const index = actividades.findIndex(task => task.id == idTarea);
        actividades[index] = tarea;
    }

    // Save to localStorage
    localStorage.setItem(keyTarea, JSON.stringify(actividades));
    closeModal('mdlFormActividad');
    formActividad.reset();
    window.location.search = "?tarea=" + data.formAIdProyecto;    
});

function getActividades() {
    const actividades = localStorage.getItem(keyTarea) || '[]';
    const actividadesArray = JSON.parse(actividades);
    return actividadesArray;
}

function findTaskById(id) {
    const actividades = getActividades();
    return actividades.find(task => task.id == id);
}

function getActividadesByProject(idProyecto) {
    const actividades = getActividades();
    return actividades.filter(task => task.idProyecto == idProyecto);
}

function updateTaskStatus(id, status) {
    const actividades = getActividades();
    const index = actividades.findIndex(task => task.id == id);
    actividades[index].estatus = status;
    localStorage.setItem(keyTarea, JSON.stringify(actividades));
}