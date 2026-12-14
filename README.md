# rastros

Sitio web de la tesis **Rastros**: memoriales urbanos de Buenos Aires.

Es una página estática (HTML, CSS y JavaScript, sin compilar).

## Publicarlo con GitHub Pages
1. Subí todo el contenido de esta carpeta a la raíz del repositorio (`index.html` tiene que quedar arriba de todo).
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. Esperá un minuto y abrí la dirección que te muestra GitHub.

## Verlo en tu computadora
Las piezas 3D se cargan como módulo, así que no funcionan abriendo el archivo con doble clic.
Desde esta carpeta, en la terminal: `python3 -m http.server` y abrí http://localhost:8000

## Tipografías
Seismic y Calling Code vienen del kit de Adobe Fonts `pcq1izl`, con respaldo local en `assets/fonts`.
Para que el kit cargue en GitHub Pages, agregá el dominio (por ejemplo `usuario.github.io`) al proyecto web en Adobe Fonts.
