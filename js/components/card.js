//recibe una peli de la API y devuelve la tarjeta lista para insertar.
//alHacerClick se llama cuando eligen la tarjeta (clic, Enter o espacio)
export function crearTarjeta(pelicula, alHacerClick) {


    
    const tarjeta = document.createElement("article");
    tarjeta.classList.add("card");

    const poster = document.createElement("div");
    poster.classList.add("poster");

    const imagen = document.createElement("img");


    imagen.alt = "Póster de " + pelicula.title;
    imagen.loading = "lazy";


    //si la imagen no carga dejamos un cuadro gris con texto
    imagen.addEventListener("error", () => {

        poster.classList.add("sin-imagen");

    });


    if (pelicula.image_url) {

        imagen.src = pelicula.image_url;

    } 
    
    else {

        poster.classList.add("sin-imagen");
    }

    poster.appendChild(imagen);

    const info = document.createElement("div");
    info.classList.add("info");

    //no se mete HTML que venga de la API
    const titulo = document.createElement("h3");
    titulo.classList.add("titulo");

    titulo.textContent = pelicula.title;



    
    titulo.title = pelicula.title;

    const anio = document.createElement("p");
    anio.classList.add("anio");


    anio.textContent = pelicula.year || "Año desconocido";

    info.append(titulo, anio);


    //calificacion solo se muestra si viene en la respuesta
    const estrellas = parseFloat(pelicula.stars);



    if (!isNaN(estrellas)) {


        const puntaje = document.createElement("p");
        puntaje.classList.add("puntaje");
        puntaje.textContent = estrellas.toFixed(1);

        puntaje.title = "Calificación: " + estrellas.toFixed(1) + " de 5";
        info.appendChild(puntaje);
    }




    tarjeta.append(poster, info);


    //se puede abrir con el teclado igual que un boton
    tarjeta.tabIndex = 0;
    tarjeta.setAttribute("role", "button");
    tarjeta.setAttribute("aria-label", "Ver detalles de " + pelicula.title);

    tarjeta.addEventListener("click", () => alHacerClick(pelicula));

    tarjeta.addEventListener("keydown", (evento) => {

        if (evento.key === "Enter" || evento.key === " ") {

            evento.preventDefault();
            alHacerClick(pelicula);
        }
    });

    return tarjeta;
}
