# Nodo · Bitácora de mantenimiento

**Mantenimiento de Computadores y Desarrollo de Aplicaciones Web · 193207**

**Estudiante:** William Peñaranda

En una sala de informática, dos reportes sobre un monitor pueden referirse a equipos distintos. Nodo vincula cada falla con el código de la etiqueta de inventario, el correo de contacto y un número de solicitud. La persona que atiende la sala puede distinguir lo pendiente, lo que está revisando y lo que ya resolvió.

## Ejecución y uso

Extrae la carpeta completa y abre `index.html` en una versión reciente de Chrome, Edge, Firefox o Safari. Todos los recursos están incluidos. También puedes situarte en la carpeta del proyecto, ejecutar `python -m http.server 8000` y abrir [el tablero local](http://localhost:8000/).

1. En **Tablero**, alterna **Escritorio** y **Portátil** para ubicar la etiqueta de inventario. El código empieza por PC o PT, seguido de guion y dos o tres dígitos.
2. En **Nueva solicitud**, escribe el código, un correo de contacto y un asunto de 8 a 100 caracteres. El detalle es opcional. Al guardar, verás el número asignado y el estado **Abierta**.
3. En **Solicitudes**, combina un estado con una búsqueda por número, equipo o asunto. Despliega la fila para consultar el detalle, el contacto y la fecha.
4. Elige **Iniciar revisión** cuando alguien se haga cargo. Tras confirmar que se solucionó la falla, elige **Marcar resuelta**. Los contadores incluyen todas las solicitudes, incluso con un filtro activo.

La primera visita presenta cuatro registros ficticios. Los cambios se conservan en el almacenamiento local del navegador que ejecutó el sitio. Cada navegador y dirección del sitio tienen su propio tablero. Usa correos de ejemplo durante la práctica. Si el navegador bloquea el almacenamiento, aparece un aviso y los cambios solo duran esa sesión.

## Estructura y tecnologías

| Ruta | Función |
| --- | --- |
| `index.html` | Estructura semántica, navegación por anclas, formulario con etiquetas y plantilla de cada solicitud. |
| `css/styles.css` | Modelo de cajas, colores, tipografías, cuadrículas, alineación con Flexbox y consultas de medios. |
| `js/script.js` | JavaScript vanilla. Valida entradas, gestiona estados, filtra registros y actualiza el DOM. |
| `assets/` | Ilustraciones originales de escritorio y portátil con su etiqueta de inventario e ícono de Nodo. |
| `README.md` | Caso de estudio, ejecución, responsabilidades y recorrido de sustentación. |

El evento `submit` se captura con `addEventListener`. `preventDefault()` permite validar antes de guardar. `mensajeDeError()` comprueba el código, el correo y la longitud del asunto. `renderizar()` recorre los registros, cuenta los estados y añade al DOM las filas que pasan ambos filtros. Los textos del formulario se insertan con `textContent`. Al recargar, `cargarSolicitudes()` recupera los datos guardados en formato JSON.

## Roles y responsabilidades de la pareja

| Integrante | Rol | Responsabilidad en la sustentación |
| --- | --- | --- |
| William Peñaranda | Interfaz y accesibilidad | Presentar el caso de la sala, ubicar la etiqueta en ambos equipos y explicar HTML semántico, etiquetas del formulario, cuadrícula y adaptación móvil. Verificar navegación con teclado. |
| Segundo integrante | Lógica y control de versiones | Demostrar la validación, el registro, los filtros, los cambios de estado y la persistencia. Explicar el recorrido del evento al DOM y mostrar el historial Git. |
| Ambos | Verificación funcional | Ejecutar el mismo caso de principio a fin y contrastar lo que aparece en la lista con los tres indicadores. |

## Sustentación presencial de seis minutos

| Tiempo | Responsable | Qué mostrar y explicar |
| --- | --- | --- |
| 0:00–0:45 | William Peñaranda | Identificar el problema de recibir reportes sin código de equipo. Alternar las dos ilustraciones y señalar dónde está la etiqueta. |
| 0:45–1:45 | William Peñaranda | Abrir `index.html`. Ubicar `nav`, `main`, los `section` y el `label` que enlaza con `equipo`. Usar Tab para llegar al formulario y Escape para cerrarlo. |
| 1:45–3:00 | William Peñaranda | Abrir `css/styles.css`. Mostrar las dos columnas de `.portada` y la media query de 650 px. Reducir el ancho de la ventana y comprobar cómo se apilan la presentación y la ilustración. |
| 3:00–4:10 | Segundo integrante | Intentar guardar con un correo incompleto. Corregirlo con `aula@example.com`, usar `PC-09` y el asunto «El teclado repite letras». Registrar y señalar el ID asignado. |
| 4:10–5:15 | Segundo integrante | Buscar `PC-09`, abrir la fila y pasarla a revisión. Filtrar por **En revisión**, marcarla resuelta y consultar **Resueltas**. Recargar y comprobar el estado. |
| 5:15–6:00 | Segundo integrante y cierre conjunto | Mostrar el historial con `git log --oneline --reverse`. En `js/script.js`, seguir `submit`, `validarCampo()` y `renderizar()`. Explicar por qué abrir el sitio desde otro navegador da un tablero independiente. |

## Git y publicación

Esta entrega usa la alternativa de ZIP y video de la guía. GitHub solicitó autenticación en el entorno de entrega. El repositorio público y la dirección de Pages quedan pendientes de publicación desde la cuenta del equipo.

La carpeta incluye la rama `main` y su historial real. Para publicarla conservando los commits, extrae el ZIP, abre una terminal dentro de `nodo-taller` y ejecuta, con Git y GitHub CLI instalados:

```sh
gh auth login
gh repo create nodo-taller --public --source=. --remote=origin --push
```

En la configuración del repositorio, abre **Settings → Pages**. Selecciona **Deploy from a branch**, la rama **main** y la carpeta **/(root)**. Guarda y espera la dirección que muestre **Visit site**. Comprueba que abre el tablero y añade esa dirección al README antes de copiar ambos enlaces en UVirtual. [Configuración de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
