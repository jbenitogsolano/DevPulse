console.log('Proyecto module loaded');
const keyProyectos = 'devpulse_proyectos';

// Estados de proyectos
const PROJECT_STATES = {
    ACTIVE: ['En Espera', 'En Proceso', 'Revision', 'Soporte'],
    CLOSED: ['Cerrado'],
    ALL: ['En Espera', 'En Proceso', 'Revision', 'Soporte', 'Cerrado']
};

const formProyecto = document.getElementById('formProyecto');

formProyecto.addEventListener('submit', function (event) {
    // Stop the form from submitting
    event.preventDefault();
    console.log('Form formProyecto submission prevented!');

    // GET ALL VALUES using FormData
    const formData = new FormData(formProyecto);
    const data = Object.fromEntries(formData.entries());

    let idProyecto = Date.now();
    if (formActionProject === 'edit') idProyecto = data.formNPId;

    const proyecto = {
        id: idProyecto,
        nombre: data.formNPNombre,
        descripcion: data.formNPDescripcion,
        fecha_inicio: data.formNPFechaInicio,
        fecha_fin: data.formNPFechaFin,
        estado: data.formNPEstatus,
        tiempo_asignado: data.formNPTiempo,
        desarrollo: data.formNPDesarrollo
    };

    console.log("All values:", data);
    console.log("Proyecto:", proyecto);

    const proyectos = getProyectos();

    if (formActionProject === 'new') {
        proyectos.unshift(proyecto);
    } else if (formActionProject === 'edit') {
        const index = proyectos.findIndex(proyecto => proyecto.id == idProyecto);
        proyectos[index] = proyecto;
    }

    // Save to localStorage
    localStorage.setItem(keyProyectos, JSON.stringify(proyectos));
    closeModal('mdlFormProyecto');
    formProyecto.reset();
    location.reload();
});

function getProyectos() {
    const proyectos = localStorage.getItem(keyProyectos) || '[]';
    const proyectosArray = JSON.parse(proyectos);
    return proyectosArray;
}


function getProyectosActivos() {
    const proyectos = getProyectos();
    const proyectosActivos = proyectos.filter(proyecto => PROJECT_STATES.ACTIVE.includes(proyecto.estado));
    return proyectosActivos;
}

function getProyectoById(id) {
    const proyectos = getProyectos();
    const proyecto = proyectos.find(proyecto => proyecto.id == id);
    return proyecto;
}

function getProyectosCerrados() {
    const proyectos = getProyectos();
    const proyectosCerrados = proyectos.filter(proyecto => PROJECT_STATES.CLOSED.includes(proyecto.estado));
    return proyectosCerrados;
}
