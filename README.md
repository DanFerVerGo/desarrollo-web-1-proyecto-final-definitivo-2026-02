# Pelis XD

Catálogo de películas hecho con JavaScript Vanilla para el proyecto final de Desarrollo Web 1 (2026-02). Las películas se piden a una API REST pública y se muestran en tarjetas con paginación. Al hacer clic en una tarjeta se abre una ventana con la sinopsis, el año de lanzamiento, el estudio y el reparto.

Integrantes:

- Daniel Fernando Verdecia Goyeneche: 1006456802
- Juan Diego Cardenas Acevedo: 1018231065

## APIs utilizadas

### Lista de películas: DevsApiHub

[DevsApiHub, API de películas](https://devsapihub.com/docs/api-movies)

La lista sale de un solo endpoint, con una petición GET:

```
GET https://devsapihub.com/api-movies
```

Devuelve un arreglo de películas (al hacer el proyecto eran 30). De cada una se usan `title`, `year`, `image_url` y `stars` (calificación de 0 a 5) en la tarjeta. En la ventana de detalles también se usan `genre` y `description`.

Esta API no trae paginación propia, así que la lista se pide una sola vez y se divide en páginas de 12 tarjetas en el navegador. El tamaño de página se cambia en la constante `POR_PAGINA` de `js/views/home.js`.

### Detalles de cada película: Wikidata y Wikipedia

La API de películas no trae estudio ni reparto, así que esos datos se buscan cuando el usuario abre una tarjeta. Ninguna de estas APIs necesita llave:

1. [Búsqueda de Wikidata](https://www.wikidata.org/w/api.php) (`action=query&list=search`): busca la película por título, solo entre películas y series.
2. [Consultas SPARQL de Wikidata](https://query.wikidata.org/): de los resultados se elige el que coincide con el año. Después se piden la productora (`P272`) y el reparto (`P161`, y `P725` para las voces de las animadas).
3. [API de resúmenes de Wikipedia en español](https://es.wikipedia.org/api/rest_v1/): se usa el resumen del artículo como sinopsis. Si no hay artículo en español, se muestra la `description` de la API de películas.

Las respuestas se guardan en memoria, así que abrir otra vez la misma película no repite las peticiones. Si no se encuentra la película, la ventana muestra igual los datos básicos y un aviso.

## Estructura del proyecto

```
movies-app/
├── index.html
├── package.json
├── README.md
├── css/
│   └── styles.css
├── img/
│   └── logo.jpg
└── js/
    ├── main.js
    ├── components/
    │   ├── card.js
    │   ├── modal.js
    │   ├── pagination.js
    │   └── snow.js
    ├── services/
    │   ├── api.js
    │   └── detalles.js
    └── views/
        └── home.js
```

- `index.html`: estructura de la página y de la ventana de detalles (`<dialog>`). Las tarjetas no están escritas aquí, se crean con JavaScript.
- `css/styles.css`: estilos de la página, las tarjetas, la ventana de detalles, la paginación y la nieve.
- `img/logo.jpg`: ícono de la pestaña del navegador.
- `js/main.js`: punto de entrada. Pide las películas al servicio y se las pasa a la vista.
- `js/services/api.js`: `obtenerPeliculas()`, que hace el `fetch` con `async` y `await`.
- `js/services/detalles.js`: `obtenerDetalles()`, busca la sinopsis, el estudio y el reparto en Wikidata y Wikipedia.
- `js/components/card.js`: `crearTarjeta()`, devuelve la tarjeta de una película con póster, título, año y calificación. Al hacer clic, o con Enter o espacio, abre la ventana de detalles.
- `js/components/modal.js`: `abrirModal()`, muestra la ventana de detalles con los datos de la película y lo que devuelve `obtenerDetalles()`. Se cierra con la X, con Esc o haciendo clic afuera.
- `js/components/pagination.js`: `crearPaginacion()`, devuelve la barra con los botones de página.
- `js/components/snow.js`: `iniciarNieve()`, efecto de nieve decorativo. Crea los copos con JavaScript y los anima con CSS.
- `js/views/home.js`: vista principal. Divide la lista en páginas, dibuja las tarjetas y muestra los mensajes de carga y de error.

## Cómo ejecutarlo

El proyecto usa módulos de JavaScript (`import` y `export`), por eso no funciona abriendo `index.html` con doble clic. Hay que servirlo desde un servidor local. Algunas opciones:


Con la extensión Live Server de VS Code: clic derecho sobre `index.html` y "Open with Live Server".

Con npm (hay que tener Node.js instalado):

```
npm start
```

Se abre solo en http://localhost:5500.



Con Python:

```
python -m http.server 5500
```

y luego entrar a http://localhost:5500.

Se necesita conexión a internet porque los datos, los pósters y los detalles vienen de APIs externas.
