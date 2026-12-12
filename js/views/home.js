import { crearTarjeta } from "../components/card.js";
import { crearPaginacion } from "../components/pagination.js";
import { abrirModal } from "../components/modal.js";



const POR_PAGINA = 12;


const grilla = document.getElementById("grilla");
const contenedorPaginacion = document.getElementById("paginacion");
const resumen = document.getElementById("resumen");
const cargando = document.getElementById("cargando");
const cajaError = document.getElementById("error");
const mensajeError = document.getElementById("mensaje-error");




let peliculas = [];
let paginaActual = 1;
let totalPaginas = 1;



export function mostrarCargando() {

    cargando.hidden = false;
    cajaError.hidden = true;

    grilla.innerHTML = "";

    contenedorPaginacion.innerHTML = "";
    resumen.textContent = "";
}



export function mostrarError(mensaje) {


    cargando.hidden = true;
    mensajeError.textContent = mensaje;
    cajaError.hidden = false;
}



export function mostrarPeliculas(lista) {


    cargando.hidden = true;
    cajaError.hidden = true;


    if (lista.length === 0) {

        mostrarError("La API no devolvio ninguna peli.");
        return;

    }


    peliculas = lista;
    totalPaginas = Math.ceil(peliculas.length / POR_PAGINA);

    paginaActual = 1;

    dibujarPagina();
}


//mostrar las tarjetas de la pagina actual
function dibujarPagina() {

    const desde = (paginaActual - 1) * POR_PAGINA;

    const hasta = Math.min(desde + POR_PAGINA, peliculas.length);


    grilla.innerHTML = "";
    peliculas.slice(desde, hasta).forEach((pelicula) => {

        grilla.appendChild(crearTarjeta(pelicula, abrirModal));


    });


    resumen.textContent = `Mostrando ${desde + 1} - ${hasta} de ${peliculas.length}`;


    contenedorPaginacion.innerHTML = "";
    if (totalPaginas > 1) {

        contenedorPaginacion.appendChild(
            crearPaginacion(paginaActual, totalPaginas, cambiarPagina)

        );

    }
}

function cambiarPagina(numero) {

    if (numero < 1 || numero > totalPaginas 
        || numero === paginaActual) {
        return;
    }


    paginaActual = numero;

    dibujarPagina();

    window.scrollTo({ top: 0, behavior: "smooth" });


    
}
