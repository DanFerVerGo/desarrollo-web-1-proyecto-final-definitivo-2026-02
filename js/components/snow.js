// nieve navidad xd


const particulasPorMilPixeles = 0.1;

const velocidadCaida = 1.25;
const pausarSiNoEstaActiva = true;
const maxCopos = 200;



export function iniciarNieve() {


    const contenedor = document.querySelector(".nieve");

    if (!contenedor) {
        return;
    }

    const copos = [];

    let intervalo;
    let esperaResize;
    let pestanaActiva = true;



    // tamaño, posicion y velocidad 
    function reiniciarCopo(copo) {

        const tamano = Math.random() * 5 + 1;

        const anchoDisponible = window.innerWidth - tamano;


        const duracion = (Math.random() * 3 + 2) / velocidadCaida;

        copo.style.width = `${tamano}px`;

        copo.style.height = `${tamano}px`;

        copo.style.left = `${Math.random() * anchoDisponible}px`;

        copo.style.top = `-${tamano}px`;


        copo.style.animationName = "none";

        void copo.offsetWidth;

        copo.style.animationName = Math.random() < 0.5 ? "caer" : "caer-diagonal";
        copo.style.animationDuration = `${duracion}s`;
        copo.style.animationTimingFunction = "linear";


    }



    function crearCopo() {


        if (copos.length >= maxCopos) {


            return;
        }


        const copo = document.createElement("div");

        copo.classList.add("copo");

       
        copo.addEventListener("animationend", () => reiniciarCopo(copo));

        copos.push(copo);

        contenedor.appendChild(copo);

        reiniciarCopo(copo);
    }



    
    function generarCopos() {

        const cantidad =

            Math.ceil((window.innerWidth * window.innerHeight) / 1000) *

            particulasPorMilPixeles;
        const cadaCuanto = 5000 / cantidad;


        clearInterval(intervalo);
        intervalo = setInterval(() => {

            if (pestanaActiva && copos.length < maxCopos) {

                requestAnimationFrame(crearCopo);
            }
        }, cadaCuanto);
    }


    function cambioDeVisibilidad() {

        if (!pausarSiNoEstaActiva) {

            return;

        }


        pestanaActiva = !document.hidden;

        if (pestanaActiva) {

            generarCopos();

        } 
        
        else {

            clearInterval(intervalo);

        }
    }


    generarCopos();

    window.addEventListener("resize", () => {

        clearInterval(intervalo);

        clearTimeout(esperaResize);


        esperaResize = setTimeout(generarCopos, 1000);
    });


    
    document.addEventListener("visibilitychange", cambioDeVisibilidad);
}
