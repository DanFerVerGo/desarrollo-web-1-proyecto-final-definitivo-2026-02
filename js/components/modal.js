import { obtenerDetalles } from "../services/detalles.js";

//ventana con la informacion completa de una peli.
//se usa <dialog>, que ya cierra con Esc y bloquea el fondo
const modal = document.getElementById("modal");

const elementos = {
    poster: document.getElementById("modal-poster"),
    titulo: document.getElementById("modal-titulo"),
    anio: document.getElementById("modal-anio"),
    generos: document.getElementById("modal-generos"),
    puntaje: document.getElementById("modal-puntaje"),
    cargando: document.getElementById("modal-cargando"),
    datos: document.getElementById("modal-datos"),
    sinopsis: document.getElementById("modal-sinopsis"),
    estudios: document.getElementById("modal-estudios"),
    reparto: document.getElementById("modal-reparto"),
    aviso: document.getElementById("modal-aviso")
};

//para no pintar los datos de una peli anterior si llegan tarde
let peliculaAbierta = null;


//si el poster no carga se deja el cuadro gris
elementos.poster.querySelector("img").addEventListener("error", () => {

    elementos.poster.classList.add("sin-imagen");
});

document.getElementById("modal-cerrar").addEventListener("click", cerrarModal);

//clic afuera de la caja tambien cierra
modal.addEventListener("click", (evento) => {

    if (evento.target === modal) {
        cerrarModal();
    }
});

modal.addEventListener("close", () => {

    peliculaAbierta = null;
    document.body.classList.remove("sin-scroll");
});


export async function abrirModal(pelicula) {

    peliculaAbierta = pelicula;

    pintarDatosBasicos(pelicula);

    elementos.cargando.hidden = false;
    elementos.datos.hidden = true;
    elementos.aviso.hidden = true;

    document.body.classList.add("sin-scroll");
    modal.showModal();

    let detalles;

    try {

        detalles = await obtenerDetalles(pelicula);

    }

    catch (error) {

        console.error("No se pudieron cargar los detalles:", error);
        detalles = null;
    }

    //el usuario cerro o abrio otra peli mientras cargaba
    if (peliculaAbierta !== pelicula) {
        return;
    }

    pintarDetalles(pelicula, detalles);
}


function cerrarModal() {

    modal.close();
}


function pintarDatosBasicos(pelicula) {

    elementos.poster.classList.remove("sin-imagen");

    if (pelicula.image_url) {

        elementos.poster.querySelector("img").src = pelicula.image_url;
    }

    else {

        elementos.poster.classList.add("sin-imagen");
    }

    elementos.poster.querySelector("img").alt = "Póster de " + pelicula.title;

    elementos.titulo.textContent = pelicula.title;
    elementos.anio.textContent = pelicula.year || "Año desconocido";

    const generos = Array.isArray(pelicula.genre) ? pelicula.genre : [];
    elementos.generos.textContent = generos.join(" · ");
    elementos.generos.hidden = generos.length === 0;

    const estrellas = parseFloat(pelicula.stars);
    elementos.puntaje.hidden = isNaN(estrellas);

    if (!isNaN(estrellas)) {

        elementos.puntaje.textContent = estrellas.toFixed(1) + " / 5";
    }
}


function pintarDetalles(pelicula, detalles) {

    elementos.cargando.hidden = true;
    elementos.datos.hidden = false;

    //si Wikipedia no trae resumen se usa la descripcion de la API de pelis
    const sinopsis = detalles?.sinopsis || pelicula.description || "";
    elementos.sinopsis.textContent = sinopsis || "No hay sinopsis disponible.";

    elementos.estudios.textContent = detalles?.estudios.length
        ? detalles.estudios.join(", ")
        : "No disponible";

    elementos.reparto.innerHTML = "";

    if (detalles?.reparto.length) {

        detalles.reparto.forEach((nombre) => {

            const item = document.createElement("li");
            item.textContent = nombre;
            elementos.reparto.appendChild(item);
        });
    }

    else {

        const item = document.createElement("li");
        item.textContent = "No disponible";
        elementos.reparto.appendChild(item);
    }

    if (!detalles) {

        elementos.aviso.textContent = "No se pudo conectar con Wikidata. Cierra y vuelve a abrir la peli para reintentar.";
        elementos.aviso.hidden = false;
    }

    else if (!detalles.encontrada) {

        elementos.aviso.textContent = "No encontramos más información de esta peli en Wikidata.";
        elementos.aviso.hidden = false;
    }
}
