//comunica con la API de pelis
const URL_API = "https://devsapihub.com/api-movies";



export async function obtenerPeliculas() {


    //si la API tarda mas de 10 segundos cancelamos la peticion
    const respuesta = await fetch(URL_API, {

        
        method: "GET",

        signal: AbortSignal.timeout(10000)

    });

    if (!respuesta.ok) {

        throw new Error("La API respondio con el estado " + respuesta.status);
    }

    const peliculas = await respuesta.json();


    if (!Array.isArray(peliculas)) {

        throw new Error("La API no devolvio una lista de películas");

        
    }

    return peliculas;
}
