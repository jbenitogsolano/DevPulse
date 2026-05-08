/**
 * Sistema de Comentarios para Actividades/Tareas
 * DevPulse v2 - Gestión de Proyectos
 */

class ComentariosManager {
    constructor() {
        this.comentarios = this.cargarComentarios();
        this.actividadActual = null;
    }

    /**
     * Cargar comentarios desde localStorage
     */
    cargarComentarios() {
        const comentariosGuardados = localStorage.getItem('devpulse_comentarios');
        return comentariosGuardados ? JSON.parse(comentariosGuardados) : {};
    }

    /**
     * Guardar comentarios en localStorage
     */
    guardarComentarios() {
        localStorage.setItem('devpulse_comentarios', JSON.stringify(this.comentarios));
    }

    /**
     * Agregar un nuevo comentario a una actividad
     */
    agregarComentario(idActividad, texto, autor = 'Usuario') {
        if (!idActividad || !texto || texto.trim() === '') {
            throw new Error('ID de actividad y texto del comentario son requeridos');
        }

        if (!this.comentarios[idActividad]) {
            this.comentarios[idActividad] = [];
        }

        const nuevoComentario = {
            id: this.generarId(),
            texto: texto.trim(),
            autor: autor,
            fecha: new Date().toISOString(),
            timestamp: Date.now()
        };

        this.comentarios[idActividad].unshift(nuevoComentario); // Agregar al principio
        this.guardarComentarios();
        
        return nuevoComentario;
    }

    /**
     * Obtener todos los comentarios de una actividad
     */
    obtenerComentarios(idActividad) {
        return this.comentarios[idActividad] || [];
    }

    /**
     * Eliminar un comentario específico
     */
    eliminarComentario(idActividad, idComentario) {
        if (!this.comentarios[idActividad]) {
            return false;
        }

        const comentariosFiltrados = this.comentarios[idActividad].filter(
            comentario => comentario.id !== idComentario
        );

        if (comentariosFiltrados.length === this.comentarios[idActividad].length) {
            return false; // No se encontró el comentario
        }

        this.comentarios[idActividad] = comentariosFiltrados;
        this.guardarComentarios();
        return true;
    }

    /**
     * Generar ID único para comentario
     */
    generarId() {
        return 'com_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Formatear fecha para mostrar
     */
    formatearFecha(fechaISO) {
        const fecha = new Date(fechaISO);
        const ahora = new Date();
        const diferencia = ahora - fecha;

        // Si es hoy
        if (diferencia < 24 * 60 * 60 * 1000 && fecha.getDate() === ahora.getDate()) {
            return fecha.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        }

        // Si es esta semana
        if (diferencia < 7 * 24 * 60 * 60 * 1000) {
            return fecha.toLocaleDateString('es-ES', { 
                weekday: 'short',
                hour: '2-digit', 
                minute: '2-digit' 
            });
        }

        // Si es más antiguo
        return fecha.toLocaleDateString('es-ES', { 
            day: 'numeric',
            month: 'short',
            year: fecha.getFullYear() !== ahora.getFullYear() ? 'numeric' : undefined
        });
    }

    /**
     * Renderizar comentarios en una actividad
     */
    renderizarComentarios(idActividad, contenedorId) {
        const contenedor = document.getElementById(contenedorId);
        if (!contenedor) {
            console.error(`Contenedor ${contenedorId} no encontrado`);
            return;
        }

        const comentarios = this.obtenerComentarios(idActividad);
        
        if (comentarios.length === 0) {
            contenedor.innerHTML = `
                <div class="w3-panel w3-pale-blue w3-border w3-border-blue w3-round-small w3-center">
                    <p>💬 No hay comentarios aún</p>
                    <p class="w3-small">Sé el primero en comentar</p>
                </div>
            `;
            return;
        }

        let htmlComentarios = '';
        comentarios.forEach(comentario => {
            const fechaFormateada = this.formatearFecha(comentario.fecha);
            
            htmlComentarios += `
                <div class="w3-card w3-round-large w3-margin-bottom w3-white" data-comentario-id="${comentario.id}">
                    <div class="w3-container w3-padding">
                        <div class="w3-row">
                            <div class="w3-col" style="width: 50px;">
                                <div class="w3-circle w3-blue-grey w3-center w3-padding-small" style="width: 40px; height: 40px;">
                                    <span class="w3-large">${comentario.autor.charAt(0).toUpperCase()}</span>
                                </div>
                            </div>
                            <div class="w3-rest">
                                <div class="w3-row">
                                    <div class="w3-col">
                                        <strong>${comentario.autor}</strong>
                                        <span class="w3-text-grey w3-small w3-margin-left">${fechaFormateada}</span>
                                    </div>
                                    <div class="w3-right">
                                        <button class="w3-button w3-small w3-text-red w3-hover-none" 
                                                onclick="comentariosManager.eliminarComentarioUI('${idActividad}', '${comentario.id}')"
                                                title="Eliminar comentario">
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                                <div class="w3-margin-top">
                                    <p class="w3-margin-0">${this.escaparHTML(comentario.texto)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        contenedor.innerHTML = htmlComentarios;
    }

    /**
     * Escapar HTML para prevenir XSS
     */
    escaparHTML(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }

    /**
     * Eliminar comentario con confirmación UI
     */
    eliminarComentarioUI(idActividad, idComentario) {
        if (confirm('¿Estás seguro de que deseas eliminar este comentario?')) {
            if (this.eliminarComentario(idActividad, idComentario)) {
                // Recargar los comentarios
                this.renderizarComentarios(idActividad, `comentarios-${idActividad}`);
                this.mostrarNotificación('Comentario eliminado correctamente', 'success');
            } else {
                this.mostrarNotificación('No se pudo eliminar el comentario', 'error');
            }
        }
    }

    /**
     * Mostrar notificación
     */
    mostrarNotificacion(mensaje, tipo = 'info') {
        const colores = {
            success: 'w3-green',
            error: 'w3-red',
            info: 'w3-blue',
            warning: 'w3-yellow'
        };

        const notificacion = document.createElement('div');
        notificacion.className = `w3-panel ${colores[tipo]} w3-display-topright w3-round-large w3-margin-top`;
        notificacion.style.cssText = 'z-index: 9999; min-width: 300px; max-width: 400px;';
        notificacion.innerHTML = `
            <span onclick="this.parentElement.remove()" class="w3-button w3-large w3-hover-none">&times;</span>
            <p>${mensaje}</p>
        `;

        document.body.appendChild(notificacion);

        // Auto-eliminar después de 3 segundos
        setTimeout(() => {
            if (notificacion.parentElement) {
                notificacion.remove();
            }
        }, 3000);
    }

    /**
     * Obtener estadísticas de comentarios
     */
    obtenerEstadisticas() {
        let totalComentarios = 0;
        let actividadesConComentarios = 0;

        Object.keys(this.comentarios).forEach(idActividad => {
            const comentarios = this.comentarios[idActividad];
            if (comentarios.length > 0) {
                actividadesConComentarios++;
                totalComentarios += comentarios.length;
            }
        });

        return {
            totalComentarios,
            actividadesConComentarios,
            totalActividades: Object.keys(this.comentarios).length
        };
    }

    /**
     * Buscar comentarios por texto
     */
    buscarComentarios(textoBusqueda) {
        const resultados = [];
        const busquedaLower = textoBusqueda.toLowerCase();

        Object.keys(this.comentarios).forEach(idActividad => {
            this.comentarios[idActividad].forEach(comentario => {
                if (comentario.texto.toLowerCase().includes(busquedaLower) ||
                    comentario.autor.toLowerCase().includes(busquedaLower)) {
                    resultados.push({
                        idActividad,
                        comentario
                    });
                }
            });
        });

        return resultados;
    }
}

// Instancia global del manejador de comentarios
const comentariosManager = new ComentariosManager();

/**
 * Funciones globales para manejar comentarios en las actividades
 */

/**
 * Mostrar formulario de comentarios para una actividad
 */
function mostrarFormularioComentarios(idActividad, nombreActividad) {
    // Crear modal de comentarios si no existe
    let modalComentarios = document.getElementById('mdlComentarios');
    
    if (!modalComentarios) {
        modalComentarios = document.createElement('div');
        modalComentarios.id = 'mdlComentarios';
        modalComentarios.className = 'w3-modal';
        modalComentarios.innerHTML = `
            <div class="w3-modal-content w3-card-4 w3-animate-zoom" style="max-width: 600px;">
                <div class="w3-container w3-card-4 w3-light-grey">
                    <h3>
                        <span id="comentariosTitle">Comentarios</span>
                        <span onclick="closeModal('mdlComentarios')" 
                              class="w3-button w3-large w3-hover-red w3-display-topright" title="Close Modal">&times;</span>
                    </h3>
                    <br>
                    
                    <!-- Formulario para agregar comentario -->
                    <div class="w3-card w3-round-large w3-white w3-margin-bottom">
                        <div class="w3-container w3-padding">
                            <h5 class="w3-margin-0">💬 Agregar nuevo comentario</h5>
                            <form id="formComentario" onsubmit="agregarComentario(event)">
                                <input type="hidden" id="comentarioIdActividad">
                                <p class="w3-margin-top">
                                    <textarea class="w3-input w3-border" id="comentarioTexto" 
                                              placeholder="Escribe tu comentario aquí..." 
                                              rows="3" required></textarea>
                                </p>
                                <p>
                                    <label for="comentarioAutor">Tu nombre:</label>
                                    <input class="w3-input w3-border" id="comentarioAutor" 
                                           type="text" value="Usuario" required>
                                </p>
                                <button type="submit" class="w3-button w3-blue w3-round">
                                    💬 Comentar
                                </button>
                            </form>
                        </div>
                    </div>
                    
                    <!-- Lista de comentarios -->
                    <div id="listaComentarios" class="scroll-v" style="max-height: 400px;">
                        <!-- Los comentarios se cargarán aquí -->
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalComentarios);
    }

    // Configurar el modal
    document.getElementById('comentariosTitle').textContent = `💬 Comentarios: ${nombreActividad}`;
    document.getElementById('comentarioIdActividad').value = idActividad;
    document.getElementById('comentarioTexto').value = '';
    document.getElementById('comentarioAutor').value = localStorage.getItem('devpulse_usuario') || 'Usuario';

    // Cargar comentarios existentes
    comentariosManager.renderizarComentarios(idActividad, 'listaComentarios');

    // Mostrar modal
    document.getElementById('mdlComentarios').style.display = 'block';
}

/**
 * Agregar comentario desde el formulario
 */
function agregarComentario(event) {
    event.preventDefault();

    const idActividad = document.getElementById('comentarioIdActividad').value;
    const texto = document.getElementById('comentarioTexto').value;
    const autor = document.getElementById('comentarioAutor').value;

    try {
        const nuevoComentario = comentariosManager.agregarComentario(idActividad, texto, autor);
        
        // Guardar el nombre del usuario
        localStorage.setItem('devpulse_usuario', autor);
        
        // Limpiar formulario
        document.getElementById('comentarioTexto').value = '';
        
        // Recargar comentarios
        comentariosManager.renderizarComentarios(idActividad, 'listaComentarios');
        
        // Mostrar notificación
        comentariosManager.mostrarNotificación('Comentario agregado correctamente', 'success');
        
        // Actualizar contador de comentarios en la actividad si existe
        actualizarContadorComentarios(idActividad);
        
    } catch (error) {
        comentariosManager.mostrarNotificación(error.message, 'error');
    }
}

/**
 * Actualizar contador de comentarios en la actividad
 */
function actualizarContadorComentarios(idActividad) {
    const comentarios = comentariosManager.obtenerComentarios(idActividad);
    const contador = document.getElementById(`contador-comentarios-${idActividad}`);
    
    if (contador) {
        contador.textContent = comentarios.length;
        if (comentarios.length > 0) {
            contador.className = 'w3-badge w3-blue w3-margin-left';
        } else {
            contador.className = 'w3-badge w3-grey w3-margin-left';
        }
    }
}

/**
 * Integrar comentarios en las tarjetas de actividades
 * Esta función modifica la función existente que renderiza actividades
 */
function integrarComentariosEnActividades() {
    // Sobrescribir la función que renderiza actividades para incluir comentarios
    const originalRenderizarActividades = window.renderizarActividades;
    
    if (typeof originalRenderizarActividades === 'function') {
        window.renderizarActividades = function(actividades, contenedorId) {
            // Llamar a la función original
            originalRenderizarActividades(actividades, contenedorId);
            
            // Después de renderizar, agregar botones de comentarios
            setTimeout(() => {
                actividades.forEach(actividad => {
                    const comentarios = comentariosManager.obtenerComentarios(actividad.id);
                    const actividadCard = document.querySelector(`[data-actividad-id="${actividad.id}"]`);
                    
                    if (actividadCard) {
                        // Buscar el contenedor de acciones
                        const accionesContainer = actividadCard.querySelector('.w3-right');
                        if (accionesContainer) {
                            // Agregar botón de comentarios
                            const botonComentarios = document.createElement('button');
                            botonComentarios.className = 'w3-button w3-small w3-blue w3-round w3-margin-left';
                            botonComentarios.innerHTML = `
                                💬 
                                <span id="contador-comentarios-${actividad.id}" class="w3-badge ${comentarios.length > 0 ? 'w3-blue' : 'w3-grey'} w3-margin-left">
                                    ${comentarios.length}
                                </span>
                            `;
                            botonComentarios.title = 'Ver comentarios';
                            botonComentarios.onclick = () => mostrarFormularioComentarios(actividad.id, actividad.nombre);
                            
                            accionesContainer.appendChild(botonComentarios);
                        }
                    }
                });
            }, 100);
        };
    }
}

/**
 * Inicializar el sistema de comentarios
 */
function inicializarComentarios() {
    console.log('📝 Inicializando sistema de comentarios...');
    
    // Integrar comentarios en las actividades
    integrarComentariosEnActividades();
    
    // Mostrar estadísticas en consola
    const stats = comentariosManager.obtenerEstadisticas();
    console.log('📊 Estadísticas de comentarios:', stats);
    
    console.log('✅ Sistema de comentarios inicializado correctamente');
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Esperar un poco para que otros scripts se carguen
    setTimeout(inicializarComentarios, 500);
});

// Exportar para uso global
window.comentariosManager = comentariosManager;
window.mostrarFormularioComentarios = mostrarFormularioComentarios;
window.agregarComentario = agregarComentario;
window.actualizarContadorComentarios = actualizarContadorComentarios;
