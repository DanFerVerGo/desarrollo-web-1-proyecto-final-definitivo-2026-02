//busca informacion extra de una peli (sinopsis, estudio, reparto)
//en Wikidata y Wikipedia. Son APIs publicas y no necesitan llave.
const URL_BUSQUEDA = "https://www.wikidata.org/w/api.php";
const URL_SPARQL = "https://query.wikidata.org/sparql";
const URL_WIKIPEDIA = "https://es.wikipedia.org/api/rest_v1/page/summary/";

//tipos de Wikidata: pelicula, pelicula animada, serie de TV
const TIPOS = ["Q11424", "Q202866", "Q5398426"];
const SERIE = "Q5398426";

const MAX_REPARTO = 10;

//para no repetir peticiones si abren la misma peli dos veces
const cache = new Map();


export function obtenerDetalles(pelicula) {

    if (!cache.has(pelicula.id)) {

        const promesa = buscarDetalles(pelicula);

        //si falla se borra para poder reintentar despues
        promesa.catch(() => cache.delete(pelicula.id));

        cache.set(pelicula.id, promesa);
    }

    return cache.get(pelicula.id);
}


async function buscarDetalles(pelicula) {

    const peli = await encontrarEnWikidata(pelicula.title, pelicula.year);

    if (!peli) {

        return { encontrada: false, sinopsis: "", estudios: [], reparto: [] };
    }

    const [personas, sinopsis] = await Promise.all([
        obtenerEstudiosYReparto(peli.id),
        obtenerSinopsis(peli.articulo)
    ]);

    return {
        encontrada: true,
        sinopsis,
        estudios: personas.estudios,
        reparto: personas.reparto
    };
}


//busca candidatos por titulo y se queda con el que coincide en año
async function encontrarEnWikidata(titulo, anio) {

    //"Merlina - Temporada 2" se busca como "Merlina"
    const limpio = titulo.replace(/\s*-\s*temporada\s*\d+\s*$/i, "").trim();

    //primero con el año (las descripciones de Wikidata suelen tenerlo)
    let ids = await buscarIds(limpio + " " + anio);
    let peli = ids.length ? await elegirCandidato(ids, anio) : null;

    if (!peli) {

        ids = await buscarIds(limpio);
        peli = ids.length ? await elegirCandidato(ids, anio) : null;
    }

    return peli;
}


async function buscarIds(texto) {

    const filtro = TIPOS.map((t) => "P31=" + t).join("|");

    const parametros = new URLSearchParams({
        action: "query",
        list: "search",
        srsearch: texto + " haswbstatement:" + filtro,
        srlimit: "10",
        format: "json",
        origin: "*"
    });

    const datos = await pedirJSON(URL_BUSQUEDA + "?" + parametros);

    return (datos.query?.search || []).map((r) => r.title);
}


async function elegirCandidato(ids, anio) {

    const consulta = `
        SELECT ?f ?enlaces ?articulo (MIN(?fecha) AS ?estreno) (SAMPLE(?serie) AS ?esSerie) WHERE {
            VALUES ?f { ${ids.map((id) => "wd:" + id).join(" ")} }
            ?f wikibase:sitelinks ?enlaces.
            { ?f wdt:P577 ?fecha } UNION { ?f wdt:P580 ?fecha }
            OPTIONAL { ?f wdt:P31 ?serie FILTER(?serie = wd:${SERIE}) }
            OPTIONAL { ?articulo schema:about ?f; schema:isPartOf <https://es.wikipedia.org/> }
        }
        GROUP BY ?f ?enlaces ?articulo`;

    const filas = await consultarSparql(consulta);

    const candidatos = filas.map((fila) => ({
        id: fila.f.value.split("/").pop(),
        anio: parseInt(fila.estreno.value.slice(0, 4), 10),
        enlaces: parseInt(fila.enlaces.value, 10),
        esSerie: Boolean(fila.esSerie),
        articulo: fila.articulo ? fila.articulo.value : null
    }));

    //la mas conocida (mas articulos en Wikipedia) gana
    const porFama = (a, b) => b.enlaces - a.enlaces;

    //peliculas: el año de la API puede variar en 1 con el de Wikidata
    const peliculas = candidatos
        .filter((c) => !c.esSerie && Math.abs(c.anio - anio) <= 1)
        .sort(porFama);

    if (peliculas.length) {
        return peliculas[0];
    }

    //series: la API trae el año de la temporada, Wikidata el del estreno
    const series = candidatos
        .filter((c) => c.esSerie && c.anio <= anio)
        .sort(porFama);

    return series[0] || null;
}


async function obtenerEstudiosYReparto(id) {

    //P272 = productora, P161 = reparto, P725 = actores de voz
    //P1545 = orden en los creditos, cuando existe
    const consulta = `
        SELECT ?tipo ?nombreLabel ?orden ?enlaces WHERE {
            { BIND("estudio" AS ?tipo) wd:${id} wdt:P272 ?nombre }
            UNION { BIND("actor" AS ?tipo) wd:${id} p:P161 ?st. ?st ps:P161 ?nombre. OPTIONAL { ?st pq:P1545 ?orden } }
            UNION { BIND("actor" AS ?tipo) wd:${id} p:P725 ?st. ?st ps:P725 ?nombre. OPTIONAL { ?st pq:P1545 ?orden } }
            OPTIONAL { ?nombre wikibase:sitelinks ?enlaces }
            SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
        }`;

    const filas = await consultarSparql(consulta);

    const estudios = sinRepetidos(
        filas.filter((f) => f.tipo.value === "estudio").map((f) => f.nombreLabel.value)
    ).filter(tieneNombre);

    //primero los que tienen orden en los creditos, despues los mas conocidos
    const actores = filas
        .filter((f) => f.tipo.value === "actor")
        .map((f) => ({
            nombre: f.nombreLabel.value,
            orden: f.orden ? parseInt(f.orden.value, 10) : Infinity,
            enlaces: f.enlaces ? parseInt(f.enlaces.value, 10) : 0
        }))
        .sort((a, b) => (a.orden - b.orden) || (b.enlaces - a.enlaces));

    const reparto = sinRepetidos(actores.map((a) => a.nombre))
        .filter(tieneNombre)
        .slice(0, MAX_REPARTO);

    return { estudios, reparto };
}


//resumen del articulo de Wikipedia en español
async function obtenerSinopsis(urlArticulo) {

    if (!urlArticulo) {
        return "";
    }

    const titulo = urlArticulo.split("/wiki/").pop();

    try {

        const datos = await pedirJSON(URL_WIKIPEDIA + titulo);
        return datos.extract || "";

    }

    catch (error) {

        //sin sinopsis igual se muestra lo demas
        console.warn("No se pudo obtener la sinopsis:", error);
        return "";
    }
}


function consultarSparql(consulta) {

    const parametros = new URLSearchParams({ query: consulta, format: "json" });

    return pedirJSON(URL_SPARQL + "?" + parametros).then((datos) => datos.results.bindings);
}


async function pedirJSON(url) {

    const respuesta = await fetch(url, {

        method: "GET",

        headers: { Accept: "application/json" },

        signal: AbortSignal.timeout(15000)
    });

    if (!respuesta.ok) {

        throw new Error("La API respondio con el estado " + respuesta.status);
    }

    return respuesta.json();
}


//si Wikidata no tiene nombre para algo devuelve el codigo (Q123), se descarta
function tieneNombre(nombre) {

    return !/^Q\d+$/.test(nombre);
}


function sinRepetidos(lista) {

    return [...new Set(lista)];
}
