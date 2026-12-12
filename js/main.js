import { obtenerPeliculas } from "./services/api.js";
import { iniciarNieve } from "./components/snow.js";

import { mostrarCargando, mostrarPeliculas, mostrarError } from "./views/home.js";

async function iniciarAplicacion() {

    mostrarCargando();

    try {

        const peliculas = await obtenerPeliculas();
        mostrarPeliculas(peliculas);


    } 
    
    catch (error) {

        console.error("No se pudieron cargar las pelis:", error);

        mostrarError("No se pudieron cargar las pelis. pana revisa tu internet e intenta de nuevo.");

    }
}



document.getElementById("reintentar").
addEventListener("click", iniciarAplicacion);

iniciarNieve();
iniciarAplicacion();
