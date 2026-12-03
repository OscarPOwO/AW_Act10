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
    "Thriller": "suspenso",
    "Mystery": "suspenso",
    "Psychological": "suspenso",
    "Drama": "drama",
    "Adventure": "aventura"
};

function mostrarSeries(series) {
    var fragmento = document.createDocumentFragment();
    var cantidad = 0;

    for (var i = 0; i < series.length; i++) {
        var datos = series[i];
        if (!datos || !datos.images || !datos.images.jpg || !datos.images.jpg.image_url) {
            continue;
        }

        var titulo = datos.title_english || datos.title || "Sin título";
        var imagen = datos.images.jpg.image_url;
        var listaGeneros = datos.genres || [];

        var generos = "";
        for (var j = 0; j < listaGeneros.length; j++) {
            var nombre = listaGeneros[j].name;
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
        fragmento.appendChild(columna);
        cantidad++;
    }

    contenedor.innerHTML = "";
    contenedor.appendChild(fragmento);
    portadas = document.querySelectorAll("#popular .col");
    filtrar();
    return cantidad;
}

var parametros = new URLSearchParams(window.location.search);
campo.value = parametros.get("q") || parametros.get("genero") || "";

campo.addEventListener("input", filtrar);

function cargarLocal() {
    fetch("series.json")
        .then(function(respuesta) {
            if (!respuesta.ok) {
                throw new Error("No se encontró series.json");
            }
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
            contenedor.innerHTML = "";
            aviso.textContent = "No se pudo cargar el catálogo.";
            aviso.classList.remove("d-none");
        });
}

//API
function convertirAniList(lista) {
    var series = [];

    for (var i = 0; i < lista.length; i++) {
        var item = lista[i];
        if (!item || !item.coverImage || !item.coverImage.large) {
            continue;
        }

        var generos = [];
        var nombres = item.genres || [];
        for (var j = 0; j < nombres.length; j++) {
            generos.push({name: nombres[j]});
        }

        series.push({
            title: item.title ? (item.title.english || item.title.romaji) : "",
            images: {jpg: {image_url: item.coverImage.large}},
            genres: generos
        });
    }
    return series;
}

function cargarAPI() {
    var temporizador = null;
    var consulta = "query { Page(page: 1, perPage: 24) { media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { id title { romaji english } coverImage { large } genres } } }";
    var opciones = {
        method: "POST",
        headers: {"Content-Type": "application/json", "Accept": "application/json"},
        body: JSON.stringify({query: consulta})
    };

    if (typeof AbortController !== "undefined") {
        var controlador = new AbortController();
        opciones.signal = controlador.signal;
        temporizador = setTimeout(function() {
            controlador.abort();
        }, 6000);
    }

    fetch("https://graphql.anilist.co", opciones)
        .then(function(respuesta) {
            if (!respuesta.ok) {
                throw new Error("La API respondió con error");
            }
            return respuesta.json();
        })
        .then(function(resultado) {
            clearTimeout(temporizador);
            var lista = resultado.data && resultado.data.Page ? resultado.data.Page.media : null;
            if (!Array.isArray(lista) || mostrarSeries(convertirAniList(lista)) === 0) {
                throw new Error("La API no devolvió series válidas");
            }
        })
        .catch(function() {
            clearTimeout(temporizador);
            cargarLocal();
        });
}

try {
    cargarAPI();
} catch (e) {
    cargarLocal();
}
