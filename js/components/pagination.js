//barra de paginacion: boton anterior.
export function crearPaginacion(paginaActual, totalPaginas, alCambiar) {

    const nav = document.createElement("nav");


    nav.classList.add("paginacion");


    nav.setAttribute("aria-label", "Paginación");

    const anterior = crearBoton("‹", 
        () => alCambiar(paginaActual - 1));

    anterior.setAttribute("aria-label", "Página anterior");
    anterior.disabled = paginaActual === 1;

    nav.appendChild(anterior);

  

    let inicio = Math.max(1, paginaActual - 2);


    const fin = Math.min(totalPaginas, inicio + 4);


    inicio = Math.max(1, fin - 4);


    for (let i = inicio; i <= fin; i++) {


        const boton = crearBoton(i, () => alCambiar(i));


        if (i === paginaActual) {


            boton.classList.add("activa");


            boton.setAttribute("aria-current", "page");
        }



        nav.appendChild(boton);

    }



    const siguiente = crearBoton("›", () => alCambiar(paginaActual + 1));

    siguiente.setAttribute("aria-label", "Página siguiente");

    siguiente.disabled = paginaActual === totalPaginas;

    nav.appendChild(siguiente);

    return nav;
}

function crearBoton(texto, alHacerClick) {


    
    const boton = document.createElement("button");

    boton.type = "button";

    boton.textContent = texto;

    boton.addEventListener("click", alHacerClick);



    return boton;
}
