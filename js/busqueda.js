var campo = document.querySelector("input[name='q']");
var contenedor = document.getElementById("listaSeries");
var aviso = document.getElementById("sinResultados");
var portadas = [];

function filtrar() {
    var texto = campo.value.toLowerCase();
    var contador = 0;

    for (var i = 0; i < portadas.length; i++) {
        var info = portadas[i].dataset.titulo + " " + portadas[i].dataset.generos;

        if (info.toLowerCase().includes(texto)) {
            portadas[i].classList.remove("d-none");
            contador++;
        } else {
            portadas[i].classList.add("d-none");
        }
    }

    aviso.classList.toggle("d-none", contador > 0);
}

var traduccion = {
    "Action": "accion",
    "Comedy": "comedia",
    "Fantasy": "fantasia",
    "Romance": "romance",
    "Suspense": "suspenso",
    "Drama": "drama",
    "Adventure": "aventura"
};

function mostrarSeries(series) {
    for (var i = 0; i < series.length; i++) {
        var titulo = series[i].title_english || series[i].title;
        var imagen = series[i].images.jpg.image_url;

        var generos = "";
        for (var j = 0; j < series[i].genres.length; j++) {
            var nombre = series[i].genres[j].name;
            generos = generos + " " + (traduccion[nombre] || nombre.toLowerCase());
        }

        var columna = document.createElement("div");
        columna.className = "col";
        columna.dataset.titulo = titulo;
        columna.dataset.generos = generos;

        var enlace = document.createElement("a");
        enlace.href = "serie.html";

        var foto = document.createElement("img");
        foto.src = imagen;
        foto.alt = titulo;
        foto.className = "img-fluid portada";
        foto.loading = "lazy";

        enlace.appendChild(foto);
        columna.appendChild(enlace);
        contenedor.appendChild(columna);
    }
    portadas = document.querySelectorAll("#popular .col");
    filtrar();
}

var parametros = new URLSearchParams(window.location.search);
campo.value = parametros.get("q") || parametros.get("genero") || "";

campo.addEventListener("input", filtrar);

function cargarLocal() {
    fetch("series.json")
        .then(function(respuesta) {
            return respuesta.json();
        })
        .then(function(locales) {
            var series = [];
            for (var i = 0; i < locales.length; i++) {
                var generos = [];
                var lista = locales[i].generos.split(" ");
                for (var j = 0; j < lista.length; j++) {
                    generos.push({name: lista[j]});
                }
                series.push({
                    title: locales[i].titulo,
                    images: {jpg: {image_url: "images/" + locales[i].imagen}},
                    genres: generos
                });
            }
            mostrarSeries(series);
        })
        .catch(function() {
            aviso.textContent = "No se pudo cargar el catálogo.";
            aviso.classList.remove("d-none");
        });
}

//API
fetch("https://api.jikan.moe/v4/top/anime?limit=24&sfw", {signal: AbortSignal.timeout(4000)})
    .then(function(respuesta) {
        if (!respuesta.ok) {
            throw new Error("La API respondió con error");
        }
        return respuesta.json();
    })
    .then(function(resultado) {
        mostrarSeries(resultado.data);
    })
    .catch(function() {
        cargarLocal();
    });
