console.log("Comentario.js loaded");
const keyComentarios = "devpulse_comentarios";
var formActionComentario = 'new';

function findComentariosById(idActividad) {
    const comentarios = JSON.parse(localStorage.getItem(keyComentarios)) || [];
    return comentarios.filter(comentario => comentario.idActividad == idActividad);
}

function addComentario(comentario) {
    const comentarios = JSON.parse(localStorage.getItem(keyComentarios)) || [];
    comentarios.unshift(comentario);
    localStorage.setItem(keyComentarios, JSON.stringify(comentarios));
}

function updateComentario(comentario) {
    const comentarios = JSON.parse(localStorage.getItem(keyComentarios)) || [];
    const index = comentarios.findIndex(coment => coment.id === comentario.id);
    if (index !== -1) {
        comentarios[index] = comentario;
        localStorage.setItem(keyComentarios, JSON.stringify(comentarios));
    }
}

const formComentario = document.getElementById('formComentario');

formComentario.addEventListener('submit', function (event) {
    event.preventDefault();

    const formData = new FormData(formComentario);
    const data = Object.fromEntries(formData.entries());
    console.log("All values:", data);

    const comentario = {
        id: Date.now(),
        idActividad: data.formACId,
        nota: data.formCNota,
        fecha_creacion: new Date().toISOString()
    };

    addComentario(comentario);
    closeModal('mdlFormComentario');
    formComentario.reset();
    listarComentarios(data.formACId);
});