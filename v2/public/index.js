console.log('DevPulse v2 loaded');
console.log("TODO");
console.log("* Proyectos: Estados dinamicos, colores");
console.log("* Proyectos: Cantidad de actividades pendientes");
console.log("TODO");

var formActionProject = 'new';

function validarParametroUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const proyectoId = urlParams.get('tarea');
    if (proyectoId) {
        openModalActiviades(proyectoId);
    }

    // 1. Obtener la URL actual
    let url = new URL(window.location.href);
    // 2. Eliminar un parámetro específico
    url.searchParams.delete('tarea');
    // 3. Actualizar la URL sin recargar
    window.history.replaceState({}, document.title, url.toString());

}

validarParametroUrl();

function cargarEstadosProyecto() {
    for (const state of PROJECT_STATES.ALL) {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        document.getElementById('formNPEstatus').appendChild(option);
    }
}

cargarEstadosProyecto();

const formNPTiempo = document.getElementById('formNPTiempo');
const formNPTiempoValue = document.getElementById('formNPTiempoValue');

const formNPDesarrollo = document.getElementById('formNPDesarrollo');
const formNPDesarrolloValue = document.getElementById('formNPDesarrolloValue');

formNPTiempo.oninput = function () {
    formNPTiempoValue.innerHTML = this.value + '%';
}

formNPDesarrollo.oninput = function () {
    formNPDesarrolloValue.innerHTML = this.value + '%';
}

function openModal(id) {
    console.log('Opening modal for project:', id);
    document.getElementById(id).style.display = 'block';
}

function closeModal(id) {
    console.log('Closing modal for project:', id);
    document.getElementById(id).style.display = 'none';
}

function openCity(cityName) {
    var i;
    var x = document.getElementsByClassName("city");
    for (i = 0; i < x.length; i++) {
        x[i].style.display = "none";
    }
    document.getElementById(cityName).style.display = "block";
}

function myFunction() {
    var x = document.getElementById("demo");
    if (x.className.indexOf("w3-show") == -1) {
        x.className += " w3-show";
    } else {
        x.className = x.className.replace(" w3-show", "");
    }
}

function cargarProyectosActivos() {
    document.getElementById('txtTitle').textContent = 'Proyectos Activos';
    const proyectos = getProyectosActivos();
    console.log("Proyectos activos:", proyectos);
    let html = '';
    for (const proyecto of proyectos) {
        console.log("Proyecto:", proyecto);
        html += `<div class="w3-col s12 m6 l4">
                    <div class="card w3-margin-bottom">
                        <header class="w3-container ${getColorCardProject(proyecto.estado)}">
                            <div id="project-title" style="font-size: 1.5em;">${proyecto.nombre}</div>
                            <div class="truncate-multi" id="project-description" style="font-size: 1em;">
                                ${proyecto.descripcion}
                            </div>
                        </header>

                        <div class="w3-container w3-padding">
                            <div>
                                <span class="w3-tag ${getColorCardProject(proyecto.estado)}">${proyecto.estado}</span>
                                <!-- span class="w3-text-pink"
                                    style="border: 1px solid pink; padding: 2px 5px; border-radius: 3px;">
                                    En tiempo
                                </span -->
                            </div>

                            <div class="w3-row w3-margin-top w3-margin-bottom">
                                <div class="w3-col s6 m6 l6">
                                    📅 Inicio: <small> ${proyecto.fecha_inicio}</small>
                                </div>
                                <div class="w3-col s6 m6 l6">
                                    🎯 Fin: <small> ${proyecto.fecha_fin}</small>
                                </div>
                            </div>


                            <strong>Tiempo asignado</strong>
                            <div class="w3-white w3-round-xlarge  w3-tiny">
                                <div class="w3-container w3-blue w3-round-xlarge" style="width:${proyecto.tiempo_asignado}%">${proyecto.tiempo_asignado}%</div>
                            </div>

                            <strong>Desarrollo del Proyecto:</strong>
                            <div class="w3-white w3-round-xlarge  w3-tiny">
                                <div class="w3-container w3-green w3-round-xlarge" style="width:${proyecto.desarrollo}%">${proyecto.desarrollo}%</div>
                            </div>
                            <br>
                        </div>

                        <footer class="w3-container  ${getColorCardProject(proyecto.estado)} w3-padding">
                            <button class="w3-button w3-light-green"  onclick="openModalActiviades(${proyecto.id}, true)">
                                📋 Actividades <span class="w3-badge w3-red w3-small" id="activeComments${proyecto.id}">8</span>
                            </button>
                            <button class="w3-button  w3-green" style="float: right;" onclick="editarProyecto(${proyecto.id})">
                                📝 Editar
                            </button>
                        </footer>
                    </div>
                </div>`;
    }
    document.getElementById('listaProyectos').innerHTML = html;

    for (const proyecto of proyectos) {
        contarActividadesActivasPorOroyecto(proyecto.id);
    }
}

function getColorCardProject(estatus) {

    // 'Baja', 'Media', 'Alta', 'Urgente'

    if (estatus=='Soporte' || estatus == 'Alta') return 'w3-pink';
    else if (estatus=='Cerrado' || estatus == 'Urgente') return 'w3-red';
    else if (estatus=='Revision') return 'w3-teal';
    else if (estatus=='En Proceso' || estatus == 'Media') return 'w3-indigo';
    else return 'w3-light-blue';
    
}

cargarProyectosActivos();

function contarActividadesActivasPorOroyecto(idProyecto) {

    let count = 0;
    const tareas = getActividadesByProject(idProyecto);

    for (let i = 0; i < tareas.length; i++) {
        const tarea = tareas[i];
        if (tarea.estatus !== 'Cerrado') count++;
    }

    document.getElementById(`activeComments${idProyecto}`).innerHTML = count;
}

function editarProyecto(id) {
    console.log('Editar proyecto con ID:', id);
    formActionProject = 'edit';

    const proyecto = getProyectoById(id);

    if (!proyecto) {
        console.error('Proyecto no encontrado');
        return;
    }

    console.log(proyecto);

    document.getElementById("formNPId").value = proyecto.id;
    document.getElementById("formNPNombre").value = proyecto.nombre;
    document.getElementById("formNPDescripcion").value = proyecto.descripcion;
    document.getElementById("formNPEstatus").value = proyecto.estado;
    document.getElementById("formNPTiempo").value = proyecto.tiempo_asignado;
    document.getElementById("formNPDesarrollo").value = proyecto.desarrollo;
    document.getElementById("formNPFechaInicio").value = proyecto.fecha_inicio;
    document.getElementById("formNPFechaFin").value = proyecto.fecha_fin;

    document.getElementById('formNPTitle').textContent = 'Editar proyecto';

    openModal('mdlFormProyecto');
}


function nuevoProyecto() {
    console.log('Nuevo proyecto');
    formActionProject = 'new';
    document.getElementById('formNPTitle').textContent = 'Registra un nuevo proyecto';
    document.getElementById("formProyecto").reset();
    openModal('mdlFormProyecto');
}

function cargarProyectosCerrados() {
    document.getElementById('txtTitle').textContent = 'Proyectos Cerrados';
    const proyectos = getProyectosCerrados();
    console.log("Proyectos cerrados:", proyectos);
    let html = '';
    for (const proyecto of proyectos) {
        console.log("Proyecto:", proyecto);
        html += `<div class="w3-col s12 m6 l4">
                    <div class="card w3-margin-bottom">
                        <header class="w3-container w3-red">
                            <div id="project-title" style="font-size: 1.5em;">${proyecto.nombre}</div>
                            <div class="truncate-multi" id="project-description" style="font-size: 1em;">
                                ${proyecto.descripcion}
                            </div>
                        </header>

                        <div class="w3-container w3-padding">
                            <div>
                                <strong>Fecha de Inicio:</strong> ${proyecto.fecha_inicio}
                            </div>
                            <div>
                                <strong>Fecha de Fin:</strong> ${proyecto.fecha_fin}
                            </div>
                            <div>
                                <strong>Tiempo Asignado:</strong> ${proyecto.tiempo_asignado} días
                            </div>
                            <div>
                                <strong>Desarrollo del Proyecto:</strong> ${proyecto.desarrollo}%
                            </div>
                        </div>

                        <footer class="w3-container w3-red w3-padding">
                            <button class="w3-button  w3-teal" onclick="openModalActiviades(${proyecto.id}, false)">
                                📋 Actividades <span class="w3-badge w3-red w3-small">8</span>
                            </button>
                            <button class="w3-button  w3-green" style="float: right;" onclick="editarProyecto(${proyecto.id})">
                                📝 Editar
                            </button>
                        </footer>
                    </div>
                </div>`;
    }
    document.getElementById('listaProyectos').innerHTML = html;
}

function handleSelectChange(value, projectId) {
    console.log("New value:", value);
    console.log("Project ID:", projectId);
}


/**
 * Funciones de actividades
 */

function cargarEstadosActividades() {
    for (const state of TASK_STATES.ALL) {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        document.getElementById('formAEstatus').appendChild(option);
    }
}

cargarEstadosActividades();

function cargarPrioridadActividades() {
    for (const state of TASK_PRIORITY) {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        document.getElementById('formAPrioridad').appendChild(option);
    }
}

cargarPrioridadActividades();

function openModalActiviades(idProyecto, estadoProyecto) {
    console.log("ID Proyecto:", idProyecto);
    console.log("Estado Proyecto:", estadoProyecto);

    // Set the project ID in the form
    document.getElementById('formAIdProyecto').value = idProyecto;
    cargarActiviadesPorProyecto(idProyecto);
}

function nuevaTarea() {
    closeModal('mdlListaActiviades');
    openModal('mdlFormActividad');
}

function cerrarTarea(idActividad) {
    if (confirm("¿Estás seguro de que quieres cerrar la actividad?")) {
        console.log("Cerrar tarea:", idActividad);
        updateTaskStatus(idActividad, 'Cerrado');
        document.getElementById('btnCerrar' + idActividad).classList.add('w3-hide');
        document.getElementById(`estatusTarea${idActividad}`).value = 'Cerrado';
    }
}

function accordionButtons(id) {
    var x = document.getElementById(id);
    if (x.className.indexOf("w3-show") == -1) {
        x.className += " w3-show";
    } else {
        x.className = x.className.replace(" w3-show", "");
    }
}

function cargarActiviadesPorProyecto(idProyecto) {
    console.log("ID Proyecto:", idProyecto);
    const actividades = getActividadesByProject(idProyecto);
    console.log("Actividades:", actividades);

    let html = '';

    for (const actividad of actividades) {
        html += `<div class="w3-container w3-card w3-margin-bottom" style="padding-bottom: 8px;">
                        <div><strong>${actividad.actividad}</strong></div>
                        <div><small>${actividad.descripcion}</small></div>
                        <br>
                        <div>
                            <select id="estatusTarea${actividad.id}" name="estatusTarea${actividad.id}" class="w3-select w3-border padding-xs ${actividad.estatus}" style="width: 120px;" onchange="handleSelectChangeTareaEstatus(this.value, ${actividad.id})">
                                <option value="Pendiente">Pendiente</option>
                                <option value="Proceso">Proceso</option>
                                <option value="Revision">Revision</option>
                                <option value="Cerrado">Cerrado</option>
                            </select>
                            <span class="w3-tag ${getColorCardProject(actividad.prioridad)}">${actividad.prioridad}</span>
                            <button id="btnCerrar${actividad.id}" class="w3-btn w3-deep-orange w3-padding-small ${(actividad.estatus == 'Cerrado') ? 'w3-hide' : ''}"
                                style="float: right; padding: 0px 4px !important; border-radius: 4px;"
                                onclick="cerrarTarea(${actividad.id})">
                                <small>CERRAR</small>
                            </button>
                        </div>
                        <br>
                        <button onclick="accordionButtons('accordionComments${actividad.id}')" class="w3-btn w3-block w3-pale-green">
                            Comentarios
                        </button>

                        <div id="accordionComments${actividad.id}" class="w3-hide w3-container w3-pale-green w3-serif"
                            style="padding-bottom: 8px;">
                            <button class="w3-btn w3-white w3-border w3-border-red w3-round-large padding-xs" onclick="agregarComentario(${actividad.id})">
                                agregar
                            </button>
                            <div id="listaComentarios${actividad.id}"></div>
                        </div>
                    </div>`;

    }

    document.getElementById('listaActividades').innerHTML = html;
    openModal('mdlListaActiviades');

    for (let i = 0; i < actividades.length; i++) {
        const actividad = actividades[i];
        listarComentarios(actividad.id);

        document.getElementById(`estatusTarea${actividad.id}`).value = actividades[i].estatus;
    }

}

function handleSelectChangeTareaEstatus(value, id) {
    console.log("handleSelectChangeTareaEstatus");
    console.log("Value: ", value);
    console.log("Id: ", id);
}

/**
 * Funciones de comentarios
 */
function agregarComentario(idActividad) {
    console.log("agregarComentario");
    console.log("Id Activiadad: ", idActividad);
    document.getElementById('formACId').value = idActividad;
    openModal('mdlFormComentario');

}

function listarComentarios(idActividad) {
    console.log("listarComentarios");
    console.log("Id Activiadad: ", idActividad);
    const comentarios = findComentariosById(idActividad);
    console.log("Comentarios: ", comentarios);
    if (comentarios.length == 0) return;
    let html = '';
    for (let i = 0; i < comentarios.length; i++) {
        const comentario = comentarios[i];
        html += `<div class="w3-card padding-small w3-round-large w3-margin-top">
                    <div>${comentario.fecha_creacion}</div>
                    <div>${comentario.nota}</div>
                </div>`;
    }

    document.getElementById(`listaComentarios${idActividad}`).innerHTML = html;

}

