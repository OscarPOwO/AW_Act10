//Comentarios por rol: Lector solo lee, Editor comenta, Administrador comenta y borra
var sesion = obtenerSesion();
var listaComentarios = document.getElementById("comentariosGuardados");
var formulario = document.getElementById("formComentario");
var avisoLector = document.getElementById("avisoLector");

function leerComentarios() {
    try {
        return JSON.parse(localStorage.getItem("comentarios")) || [];
    } catch (e) {
        return [];
    }
}

function mostrarComentarios() {
    var comentarios = leerComentarios();
    listaComentarios.innerHTML = "";

    for (var i = 0; i < comentarios.length; i++) {
        var caja = document.createElement("div");
        caja.className = "comentario";

        var titulo = document.createElement("h3");
        titulo.className = "subtitulo";
        titulo.textContent = comentarios[i].usuario + ":";

        var nota = document.createElement("span");
        nota.className = "nota";
        nota.textContent = comentarios[i].nota + "/10";

        var texto = document.createElement("p");
        texto.textContent = comentarios[i].texto;

        caja.appendChild(titulo);
        caja.appendChild(nota);
        caja.appendChild(texto);

        //solo el Administrador puede borrar
        if (sesion.rol === "Administrador") {
            var borrar = document.createElement("button");
            borrar.type = "button";
            borrar.className = "btn btn-sm btn-outline-danger mb-3";
            borrar.textContent = "Borrar";
            borrar.dataset.indice = i;
            borrar.addEventListener("click", borrarComentario);
            caja.appendChild(borrar);
        }

        listaComentarios.appendChild(caja);
    }
}

function agregarComentario(e) {
    e.preventDefault();
    if (sesion.rol === "Lector") {
        return;
    }

    var texto = document.getElementById("textoComentario").value.trim();
    var nota = document.getElementById("notaComentario").value;
    if (texto === "") {
        alert("Escribe un comentario.");
        return;
    }

    var comentarios = leerComentarios();
    comentarios.push({usuario: sesion.user, nota: nota, texto: texto});
    localStorage.setItem("comentarios", JSON.stringify(comentarios));

    formulario.reset();
    mostrarComentarios();
}

function borrarComentario() {
    if (sesion.rol !== "Administrador") {
        return;
    }
    var comentarios = leerComentarios();
    comentarios.splice(Number(this.dataset.indice), 1);
    localStorage.setItem("comentarios", JSON.stringify(comentarios));
    mostrarComentarios();
}

if (sesion) {
    if (sesion.rol === "Lector") {
        formulario.classList.add("d-none");
        avisoLector.classList.remove("d-none");
    }
    formulario.addEventListener("submit", agregarComentario);
    mostrarComentarios();
}
