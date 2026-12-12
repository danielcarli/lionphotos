<div align="center">

<img src="../src/workbench/browser/media/logo.svg" width="96" height="96" alt="Logotipo de LionPhotos">

# LionPhotos

### Todas las fotos que has hecho, encontradas en segundos.

LionPhotos abre las carpetas donde ya están tus fotos y vídeos (tu disco, un disco externo, una carpeta en la nube) y te deja encontrarlas, seleccionarlas, describirlas y entregarlas. No se importa nada, nada sale de tu ordenador, y es gratis.

<sub>por el <b>LionPhotos Team</b> · creado e ideado por <b>Daniel Michelon De Carli</b> · hermano de <a href="https://github.com/danielcarli/lionorganizer">LionOrganizer</a></sub>

[English](../README.md) · [Português (Brasil)](README.pt-BR.md) · [Português (Portugal)](README.pt-PT.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

<p>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe"><img src="https://img.shields.io/badge/Windows-Descargar%20.exe-0194b2?style=for-the-badge&labelColor=161214" alt="Windows .exe"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg"><img src="https://img.shields.io/badge/macOS-Descargar%20.dmg-0194b2?style=for-the-badge&labelColor=161214" alt="macOS .dmg"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb"><img src="https://img.shields.io/badge/Linux-Descargar%20.deb-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .deb"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm"><img src="https://img.shields.io/badge/Linux-Descargar%20.rpm-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .rpm"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage"><img src="https://img.shields.io/badge/Linux-Descargar%20AppImage-0194b2?style=for-the-badge&labelColor=161214" alt="Linux AppImage"></a>
</p>

<a href="https://github.com/danielcarli/lionphotos/releases/latest"><img src="https://img.shields.io/github/v/release/danielcarli/lionphotos?label=versi%C3%B3n%20m%C3%A1s%20reciente&color=e5307a&labelColor=161214" alt="versión más reciente"></a>

<sub><a href="https://github.com/danielcarli/lionphotos/releases">Todas las versiones</a> · <a href="#descargar">Cómo instalar</a></sub>

<img src="screenshots/photos-grid.webp" alt="LionPhotos: la cuadrícula de fotos con el árbol de carpetas y el panel de información" width="900">

**Sin importar nada** · **Nada sale de tu ordenador** · **100 000 fotos se desplazan como 100** · **Gratuito y de código abierto**

![Versión 2.3.1](https://img.shields.io/badge/version-2.3.1-161214)
![Estado: prueba beta](https://img.shields.io/badge/status-beta%20test-e5307a)
![Licencia: MIT](https://img.shields.io/badge/license-MIT-0194b2)
![Plataformas: Windows, macOS, Linux](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-161214)
![Electron](https://img.shields.io/badge/Electron-45-eecd25)
![Idiomas: 10](https://img.shields.io/badge/UI%20languages-10-e5307a)

</div>

> **Prueba beta.** LionPhotos ya sirve para el uso diario y se prueba con una colección real de unas 15 000 fotos y vídeos, pero todavía está en beta: puede haber detalles por pulir, y conviene tener una copia de seguridad de la colección antes de reorganizarla por primera vez. [Qué significa beta aquí](#prueba-beta).

## LionPhotos en un minuto

**Un organizador y un catálogo para quien hace muchas fotos.** Reúne lo esencial de una biblioteca de fotos (marcas, álbumes, descripciones IPTC, RAW + JPEG, ajustes que nunca tocan el archivo) y lo que se espera de una galería moderna (personas, mascotas, lugares, búsqueda por lo que muestra la foto, pilas de fotos parecidas).

**Hecho a partir del uso real.** Sus funciones nacieron de problemas reales: una carpeta en la nube lenta, pares RAW + JPEG, la misma foto en tres sitios, comparar dos tomas antes de descartar una.

**Probado en una colección grande.** Más de 70 000 fotos en un disco duro externo USB 3.1 se siguen recorriendo con fluidez; solo las primeras miniaturas de toda la colección llevan tiempo.

## Qué haces con él

Las colecciones crecen más rápido de lo que nadie puede ordenar. Estas son las tareas para las que está hecho LionPhotos.

### Abrir tus carpetas tal como están

Sin importar y sin copiar: LionPhotos lee las carpetas tal como están, hace cada miniatura una vez y solo la rehace cuando el archivo cambia. 100 000 elementos se desplazan como 100. Lo que haces con las fotos (álbumes, personas, marcas, descripciones, ajustes, recortes) también se guarda en una carpeta oculta dentro de la colección, así que el mismo disco externo se abre con todo en otro ordenador. Cada carpeta puede tener un apodo (*Poner un apodo…*, en su menú arriba de la barra lateral), que se muestra donde aparece en lugar del final de la ruta — útil cuando varios discos tienen una carpeta llamada *Fotos*. Se lee todo el árbol de la carpeta; *Detener* (`Esc`) deja lo ya leído, y *Reanudar* sigue por las carpetas que faltan — también después de cerrar el programa.

<p align="center"><img src="screenshots/photos-timeline.webp" alt="Fotos" width="860"><br><sub><b>Fotos</b>: cuadrícula por mes, con los años a mano en el lateral</sub></p>

<p align="center"><img src="screenshots/photos-list.webp" alt="Lista" width="49%"> <img src="screenshots/photos-menu.webp" alt="El menú Más" width="49%"><br><sub><b>Lista</b>: carpeta, tipo, tamaño, fecha · <b>Más</b>: un solo menú, el mismo del clic derecho</sub></p>

### Encontrar cualquier foto

Busca por nombre, carpeta, cámara, autor, descripción, álbum, etiqueta, proyecto, persona, mascota o lugar, o por lo que muestra la foto: escribe *playa*, *perro* o *cumpleaños*. Las caras, las mascotas y las escenas se reconocen en tu ordenador.

<p align="center"><img src="screenshots/search.webp" alt="Búsqueda" width="860"><br><sub><b>Búsqueda</b>: en la barra de título, en toda la colección</sub></p>

### Seleccionar una sesión en minutos

Marca mientras recorres: `1` excelente, `2` OK, `3` al Limbo. *Apilar fotos* (en la barra superior, junto al menú de categorías, con *Fotos parecidas*) reúne las tomas que en la práctica son la misma imagen y muestra la mejor de cada pila; *Comparar* pone dos o más lado a lado. Lo que descartas espera en el Limbo, y solo el Limbo envía archivos a la Papelera. La **Selección** (`T`, o el botón sobre las fotos) muestra la selección, o las fotos a la vista, una a una y en grande: una marca lleva a la siguiente, `Espacio` salta, las ya marcadas se pasan por alto, y al final se ve qué fue a dónde. Las marcas son lo que lee Lightroom: excelente = ★★★★★, OK = ★★★, Limbo = rechazada, como dicen los botones de marca; las estrellas puestas en Lightroom que ya significan la misma marca se quedan como están.

<p align="center"><img src="screenshots/highlights.webp" alt="Destacados" width="860"><br><sub><b>Destacados</b>: solo las fotos marcadas como excelentes u OK, como un portafolio</sub></p>

### Organizar sin mover un archivo

Los álbumes, tus propias etiquetas, las personas, las mascotas, los lugares y los proyectos viven en el catálogo: una foto puede estar en varios, y los archivos siguen donde están. *Sugerir álbumes* agrupa las fotos tal como se hicieron y les pone nombre por lo que muestran; los lugares se rellenan con el GPS y aparecen en un mapamundi dibujado en tu ordenador.

*Fotos* también contiene las colecciones: los botones de arriba llevan a *Todas las fotos* · *Colecciones* · *Álbumes* · *Personas y mascotas* · *Etiquetas* · *Lugares* y la barra lateral tiene las carpetas y luego las colecciones en un solo árbol. *Colecciones* reúne álbumes, personas y mascotas, etiquetas y lugares: *Todo* muestra una fila de cada uno, con una búsqueda para los tres y *Nueva colección* para crear cualquiera; los botones de arriba llevan a un solo tipo, y la barra lateral los lista todos en un árbol. *Herramientas* es un solo icono: Resumen, Archivos repetidos, Organizar, Historial de la Papelera y Configuración son pestañas arriba. *Ordenar etiquetas* encuentra etiquetas que son la misma palabra dos veces, una dentro de otra o en las mismas fotos, y las une; una etiqueta de una o dos fotos puede unirse a otra, convertirse en álbum o quitarse. *Revisar en lote*, en Personas, recorre las caras sugeridas persona por persona, empezando por las que tienen más fotos: `Enter` las confirma todas y sigue.

<p align="center"><img src="screenshots/collections.webp" alt="Colecciones" width="860"><br><sub><b>Colecciones</b>: álbumes, personas y mascotas, etiquetas y lugares en una pestaña</sub></p>

<p align="center"><img src="screenshots/albums.webp" alt="Álbumes" width="49%"> <img src="screenshots/album.webp" alt="Dentro de un álbum" width="49%"><br><sub><b>Álbumes</b>: mosaico por año · <b>Dentro de un álbum</b>: mosaico, cuadrícula uniforme, lista o destacados</sub></p>

<p align="center"><img src="screenshots/places-map.webp" alt="Lugares" width="860"><br><sub><b>Lugares</b>: en un mapamundi dibujado en este ordenador</sub></p>

### Un panel, cuatro tareas

Junto a las fotos, un panel con cuatro pestañas en una regleta estrecha: **Organización** (marca, categoría, etiquetas, álbumes, personas, lugares), **Ajustar**, **Describir** e **Info** (el archivo y la cámara). Las teclas `O`, `E`, `D` e `I` abren cada una, y `H` pliega el panel.

### Editar rápido, sin tocar el original

Exposición, color, blanco y negro, recorte, enderezado, correcciones de lente y de perspectiva y revelado de RAW, en vivo, en la tarjeta gráfica. Todo queda en el catálogo: el archivo nunca cambia, y `\` muestra el original en cualquier momento. En un archivo RAW, el interruptor **Revelar el RAW (16 bits)** pasa los ajustes del JPG de 8 bits de la cámara a los datos del sensor.

<p align="center"><img src="screenshots/viewer.webp" alt="Visor" width="49%"> <img src="screenshots/lens.webp" alt="Corrección de lente" width="49%"><br><sub><b>Visor</b>: con el panel de edición · <b>Corrección de lente</b>: perspectiva enderezada a mano</sub></p>

### Describir y entregar

Título, descripción, audiodescripción, autor, lugar y palabras clave para una foto o para cien, guardados mientras escribes y legibles por otros programas (IPTC y XMP). Solo se escriben en los archivos cuando lo pides, después de ver lo que se va a escribir. Los recortes vienen en los formatos de cada red social, y las exportaciones tienen nombres coherentes, tamaños y los metadatos que elijas.

<p align="center"><img src="screenshots/metadata.webp" alt="Descripción" width="860"><br><sub><b>Descripción</b>: metadatos IPTC, guardados mientras escribes</sub></p>

<p align="center"><img src="screenshots/crop.webp" alt="Recorte" width="49%"> <img src="screenshots/export.webp" alt="Exportar fotos" width="49%"><br><sub><b>Recorte</b>: para Instagram, Stories, YouTube… · <b>Exportar fotos</b>: nombres coherentes, tamaños para cada red</sub></p>

### Liberar espacio y ordenar el disco, con deshacer

Los archivos repetidos se encuentran por su contenido, y las copias de más van al Limbo. *Reorganizar la colección* propone una estructura de carpetas clara (`2025/2025-12-24-Navidad`) para revisarla antes de que nada se mueva. Cada cambio en los archivos muestra su plan, pide un código de 3 caracteres escrito a mano y se puede deshacer.

<p align="center"><img src="screenshots/duplicates.webp" alt="Archivos repetidos" width="860"><br><sub><b>Archivos repetidos</b>: encontrados por su contenido</sub></p>

<p align="center"><img src="screenshots/reorganize.webp" alt="Reorganizar la colección: la propuesta, carpeta por carpeta, antes de que nada se mueva" width="860"></p>

### Mantén una copia al día, en otro disco

*Sinc. y copia*, pestaña propia justo después del Limbo, compara dos carpetas por su contenido: las fotos que faltan en el destino se copian en las mismas subcarpetas, cada copia verificada, nada reemplazado ni borrado. Álbumes, personas, marcas y descripciones van con ellas, una simulación lo muestra todo antes y un informe guarda lo que hizo cada sincronización. Los archivos que LionPhotos borró en el origen y que el destino aún tiene se encuentran por su contenido, y al final se te pregunta si quieres enviarlos también al Limbo del destino. Cada par de carpetas sincronizado queda arriba de la página con cómo estaba la última vez — al día, o con tantas fotos por copiar — y *Comprobar de nuevo* rehace el análisis con un clic; la pestaña muestra cuántas copias van atrasadas.

<p align="center"><img src="screenshots/sync.webp" alt="Sincronización y copia" width="49%"> <img src="screenshots/sync-report.webp" alt="Informe de la sincronización" width="49%"><br><sub><b>Sincronización y copia</b>: el análisis, de una tarjeta SD a la colección · <b>Informe de la sincronización</b>: lo que llegó, en círculos, meses y años</sub></p>

**¿Listo para reencontrar tus fotos?** [Descarga LionPhotos](#descargar) para Windows, macOS o Linux: gratis, sin cuenta, en 10 idiomas.

## Por qué LionPhotos

- **Tus carpetas, tal como están.** Sin importar y sin biblioteca cerrada: las fotos se quedan donde las pusiste, y tus otros programas siguen funcionando con ellas.
- **Local y privado.** Sin cuenta y sin telemetría; solo va a internet cuando le pides que busque una versión nueva. Las caras, las mascotas y las escenas se reconocen en tu ordenador. El complemento Claude es el único camino por el que salen fotos: solo después de activar su integración local, y solo cuando se lo pides a Claude — la app Claude recibe copias reducidas de LionPhotos y las envía a Anthropic con tu cuenta; LionPhotos en sí sigue sin ir a ninguna parte.
- **Rápido con cualquier tamaño.** La cuadrícula dibuja solo lo que está en pantalla, y cada miniatura se hace una vez. Las colecciones grandes en discos externos siguen fluidas.
- **Todos los formatos.** JPEG, HEIC/HEIF, TIFF, PSD/PSB, RAW de las principales marcas (CR3, CR2, NEF, ARW, RAF, DNG…) y vídeos (MP4, MOV, MTS, AVI…).
- **Seguro por diseño.** Cada cambio en los archivos muestra antes su plan, pide un código de 3 caracteres escrito a mano y se puede deshacer. Eliminar pasa por el Limbo y luego por la Papelera, nunca de forma definitiva.
- **El catálogo viaja con las fotos,** en un formato JSON abierto y documentado que otros programas pueden leer.
- **Organiza de verdad.** Álbumes, etiquetas, proyectos, personas, mascotas y lugares en el catálogo y, cuando quieras, carpetas y nombres de archivo en el disco, con el RAW, el JPEG y los archivos auxiliares de una toma siempre juntos.
- **Gratis y de código abierto** (MIT), para Windows, macOS y Linux, en 10 idiomas.

## Para quién es

- **Fotógrafos, profesionales y aficionados,** que guardan su trabajo en carpetas y discos externos, disparan en RAW + JPEG y quieren seleccionar, encontrar y entregar sin importar todo a un catálogo.
- **Equipos de comunicación y estudios** que comparten una colección entre ordenadores y personas, necesitan nombres coherentes, autoría y descripciones accesibles, y organizan el trabajo por proyecto y cliente.
- **Familias y cualquiera con años de fotos del móvil** repartidas por carpetas, que quiere reencontrar personas, lugares y momentos y liberar espacio con seguridad.
- **Quien cuida su privacidad:** no se sube nada, no hay cuenta y nada pasa por la red.

## Qué es, y qué no es

LionPhotos es un **organizador y un catálogo**. Su trabajo principal es poner todo en orden: encontrar una foto, seleccionar una sesión, montar álbumes y proyectos y entregar el resultado.

También **edita y corrige**, para el trabajo rápido y ligero que necesitan la mayoría de las fotos: exposición, color, blanco y negro, recorte y enderezado, correcciones de lente, revelado de RAW.

**No pretende sustituir a Lightroom, Photoshop u otros editores dedicados al revelado de fotos.** Las capas, el retoque local y la composición se quedan en esos programas; LionPhotos abre la foto en ellos (*Abrir con*) y trae el resultado de vuelta al catálogo.

## Descargar

Descargue el instalador de su sistema. Los enlaces apuntan siempre a la **última versión**, y cada archivo se verifica (SHA-256 y procedencia de compilación firmada).

- **Windows 10/11** (x64, ARM): un instalador con la aplicación completa dentro (unos 150 MB): no se descarga nada durante la instalación, que tarda segundos. → [`LionPhotos-Setup.exe`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe) · [ARM](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup-arm64.exe) · [`.zip` portátil, sin instalar](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-win-x64.zip)
- **macOS 11+** (Apple Silicon, Intel): abra el `.dmg` y arrastre LionPhotos a Aplicaciones. → [`LionPhotos-mac-universal.dmg`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg)
- **Linux** (x64): `.deb` para Ubuntu, Debian, Mint…, `.rpm` para Fedora, RHEL, openSUSE…, o el AppImage para cualquier distribución, sin instalación. → [`.deb`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb) · [`.rpm`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm) · [AppImage](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage)

> Los instaladores aún no están firmados con un certificado de pago. La primera vez, Windows puede mostrar "Windows protegió su PC" (**Más información › Ejecutar de todas formas**) y macOS pide permitir la aplicación en **Ajustes del Sistema › Privacidad y seguridad › Abrir igualmente**.

**¿Prefiere la terminal?** macOS y Linux:

```bash
curl -fsSL https://github.com/danielcarli/lionphotos/releases/latest/download/install.sh | bash
```

[Todas las versiones](https://github.com/danielcarli/lionphotos/releases) · [Guía de instalación](INSTALL.md) (en inglés): detalles, cómo se mantiene segura, actualizar y desinstalar.

## Prueba beta

LionPhotos está en **beta**. Eso significa:

- Se usa a diario con una colección real, y cada versión supera más de 100 comprobaciones automáticas de extremo a extremo, pero todavía no se ha usado en muchos ordenadores y colecciones distintos.
- **Probado con una colección grande en un disco común:** más de 70 000 archivos en un disco duro externo USB 3.1 — un disco común, no un SSD. En esta prueba, el rendimiento ha resultado satisfactorio.
- Antes de organizar, renombrar o reorganizar una colección por primera vez, **tenga una copia de seguridad** («Sinc. y copia», la pestaña justo después del Limbo, puede copiarla a otro disco). Toda operación se puede deshacer y nada se borra para siempre, pero la copia de seguridad es la red más segura.
- Los instaladores todavía no están firmados con un certificado de pago (vea [Descargar](#descargar)).
- Un archivo RAW se edita, por defecto, sobre el JPG que la cámara guardó dentro (8 bits), que se abre al instante. El interruptor **Revelar el RAW (16 bits)**, en Ajustes, edita los datos del sensor, revelados en este ordenador con LibRaw, con más margen en altas luces y sombras. Es nuevo y aún está en ajuste (sus colores no son los de la cámara ni los de Lightroom) y necesita tarjeta gráfica con WebGL 2. El **?** junto al interruptor explica las dos formas ahí mismo.
- ¿Encontró un problema o tiene una sugerencia? Abra un [issue](https://github.com/danielcarli/lionphotos/issues) con la versión (en la barra de estado) y lo que hizo. LionPhotos nunca envía nada por su cuenta.

## Funciones

| | |
|---|---|
| **Fotos** | Cuadrícula por mes o lista con carpeta, tipo, dimensiones, tamaño, fecha y detalles; selección con clic, Ctrl y Mayús; zoom; filtros por tipo, año, marca, categoría y subcarpetas, mostrados como etiquetas que se quitan con un clic. El árbol de carpetas (o los años) a la izquierda y el panel de información a la derecha — ambos se pueden ocultar, o todo con el modo enfoque (`\`). **La búsqueda en la barra de título** (Ctrl+K o Ctrl+F) busca en toda la colección mientras escribe — fotos, álbumes, proyectos, personas, lugares, fotógrafos, cámaras, palabras clave, carpetas — y, cuando los filtros lo ocultan todo, la página dice cuáles, con un botón para quitar cada uno. Dentro de un álbum, persona, mascota, lugar o proyecto: mosaico, cuadrícula uniforme, lista o destacados. Cuadrícula o lista, tamaño y orden están en **Vista**; con fotos seleccionadas, una franja ofrece Marcar, Álbum, Comparar, Exportar, **Más** (el mismo menú del clic derecho, con *Archivo* ▸ para lo que cambia el disco) y el Limbo al final. |
| **Visor** | Tamaño completo al instante (primero la miniatura), archivos RAW a tamaño completo mediante el JPEG que guardó la cámara, ← → para avanzar, `I` para información, zoom al tamaño real; los vídeos se reproducen con controles. El control de zoom va del tamaño de la pantalla al 400 %; la rueda acerca donde está el puntero, arrastrar mueve la foto, `Z` alterna entre ajustar y tamaño real. *Editar* (o `H`) muestra u oculta el mismo panel de edición del panel de información — categoría, álbumes, ajustes, descripción, autor y lugar; una foto llevada a una categoría fuera del filtro sigue a la vista, en gris, con un aviso que dice dónde está ahora. HEIC, HEIF e HIF también se abren a tamaño real; las fotos HDR (PQ, HLG) se convierten para una pantalla común, en el visor y en las miniaturas. Doble clic: zoom al 100 % en el punto, y vuelta. Supr envía la foto al Limbo con una confirmación simple. El panel muestra una tarea a la vez —Ajustar, Describir, Info— y, en una ventana de 1680 px o más, Describir e Info a la izquierda y Ajustar a la derecha; arrastre el borde de un panel para ensancharlo. |
| **Ajustes** | Exposición, contraste, sombras y saturación en el panel de información, para una foto o varias, con histograma y vista previa al instante (en la tarjeta gráfica, o en el procesador si no hay); cópielos y péguelos en otras fotos. El archivo nunca cambia: los ajustes están en el catálogo (se deshacen con Ctrl+Z), las miniaturas y el visor los muestran (mantenga `\` para ver el original) y *Guardar copia editada* escribe un JPEG nuevo junto al original, con sus metadatos. *Exportar fotos* (Ctrl+E) crea archivos nuevos de las fotos editadas en cualquier carpeta — JPEG, PNG o TIFF, al tamaño de una red social o de una impresión, con nitidez de salida, nombres como `2026-07-24-Graduacion-Ana-Souza-001.jpg`, con todos los metadatos o sin la ubicación y una firma opcional — con el perfil sRGB; los originales nunca cambian. |
| **Edición** | Iluminaciones, blancos, negros, balance de blancos (temperatura, matiz y cuentagotas), intensidad, blanco y negro con mezcla por color, viñeta y — en la tarjeta gráfica — nitidez, textura y claridad; *Automático*, ajustes preestablecidos y antes y después en el visor (`Y`). **Recortar y enderezar** (`C`): libre o con una proporción — las comunes y las de redes sociales (Instagram 4:5 y 3:4, Stories/Reels/TikTok 9:16, YouTube 16:9, enlace 1,91:1, Pinterest, cabeceras de X y LinkedIn) —, giros de 90° y enderezar trazando una línea sobre el horizonte. Todo queda en el catálogo; el archivo nunca cambia. |
| **Corrección del objetivo** | Distorsión, esquinas oscuras y franjas de color del objetivo deshechas con su perfil — toda la base de [Lensfun](https://lensfun.github.io), unos 1600 objetivos, hallada por el nombre que escribió la cámara o elegida en una lista con búsqueda — y a mano: distorsión, perspectiva vertical y horizontal (edificios que caen hacia atrás), escala, esquinas y franjas. En la tarjeta gráfica; el archivo nunca cambia. |
| **Historial de la Papelera** | Herramientas › *Historial de la papelera* (`Ctrl+5`) lista cada archivo que LionPhotos envió a la Papelera — cuándo, cuál, su tamaño y de dónde vino (Limbo, Archivos repetidos, selección) — y muestra el espacio que liberó el Limbo: en total, este mes y mes a mes. |
| **Panel de información** | Todos los metadatos de la selección, la categoría, los álbumes, personas, mascotas, lugares y proyectos en los que está, que se añaden o quitan allí mismo. |
| **Descripción y metadatos** | Titular, descripción, audiodescripción, autor y cargo, lugar (sublugar, ciudad, estado, país), palabras clave e instrucciones, para una foto o varias a la vez — solo cambia el catálogo. Lo que ya dice el archivo (EXIF, IPTC, XMP, el `.xmp` de un RAW) aparece como pista y lo usan las exportaciones. *Guardar en los archivos* (con el código escrito) lo graba dentro del propio JPEG, con la versión anterior a la Papelera, o en un `.xmp` junto a cualquier otro archivo. El JPEG también recibe el mismo `.xmp` al lado: los datos viajan con la foto al enviarla y quedan legibles junto a ella. Todo cambio se puede deshacer (Ctrl+Z) y rehacer (Ctrl+Shift+Z); la escritura en los archivos se deshace desde el aviso o las operaciones recientes, y los archivos vuelven byte a byte. **Sincronizado con los archivos `.xmp`** (página Copia de seguridad, activado con el código escrito): lo que se escribe en LionPhotos — descripción, lugar, palabras clave, la marca como estrellas — va solo al `.xmp` junto a cada foto, y lo que Lightroom, digiKam o darktable escriben allí vuelve; un campo cambiado en los dos lados espera a que elijas. Solo se cambian en un sidecar los campos que LionPhotos conoce, y las fotos en sí nunca se tocan. |
| **Álbumes** | Portada, descripción y período; *Añadir a un álbum…* en cualquier selección, *Quitar del álbum*, *Usar como portada*; **álbumes a partir de las carpetas** (el primer nivel, las carpetas con fotos o las que elija), ligados a toda la carpeta; presentación a pantalla completa. **Sugerir álbumes**: las fotos agrupadas como se tomaron y nombradas por lo que son — la carpeta, lo que muestran las fotos (leído en este equipo a partir de las miniaturas: playa, montaña, una tarta, un vestido de novia, comida…), las fiestas por su fecha, el lugar, la persona — y álbumes de un tema a lo largo de los años, para revisar antes de crearlos. **Unir dos álbumes** en uno (las fotos de ambos, con el nombre que elija; solo cambia el catálogo, y se puede deshacer). Se ven en mosaico, cuadrícula uniforme (todas las portadas del mismo tamaño), lista o destacados. |
| **Proyectos, personas, mascotas, lugares** | Cada uno en su pestaña, en cuadrícula o lista agrupada por año. Al abrir uno se ven sus fotos, en su pestaña; una foto se puede quitar con un clic. La etiqueta de una carpeta vale para todo lo que contiene. Un proyecto agrupa álbumes y tiene una ficha (estado, para quién, lugar, equipo, plazo) y un panel con el avance: clasificadas, editadas, elegidas en álbumes, audiodescripciones. Los lugares se completan solos a partir de las fotos (la posición GPS o el lugar escrito en ellas) y aparecen en un **mapamundi** dibujado en el propio ordenador. |
| **Por editar** | El lápiz en la portada de un álbum o proyecto lo pone en la pestaña **Por editar** (Ctrl+Shift+E), una lista en el orden en que hay que hacer las cosas: arrastre las filas, o use las flechas o Alt+↑ ↓, para poner primero lo que va primero. Su puesto en la lista se ve en la portada, un proyecto muestra su fecha de entrega (en rojo si va atrasado) y *Listo* quita el lápiz. Solo cambia el catálogo, y la lista va con la colección. |
| **Nombre y logotipo** | *Configuración › Nombre y logotipo* pone su propio nombre y logotipo (de una agencia, un estudio, un curso) en la barra de título, en la página de inicio y en el título de la ventana, con vista previa. Un nombre propio siempre muestra **Powered by LionPhotos** al lado; Acerca de conserva los créditos. El logotipo (PNG, JPG, WebP, SVG) queda entero en un cuadrado; *Volver a LionPhotos* lo deshace. Se guarda en este equipo. Un plugin también puede definirlos mientras esté activado (`brand` en su `plugin.json`); los tuyos van primero. |
| **Caras y mascotas** | face-api (TensorFlow.js) para caras, COCO-SSD y MobileNet para animales, en la tarjeta gráfica (WebGL). Grupos de caras parecidas, sugerencias que usted confirma o rechaza, "no es" recordado. Desactivado por defecto; *Indexar ahora* o tras cada análisis. Personas y mascotas comparten pestaña (con un selector entre ambas) y un solo reconocimiento: cada foto se decodifica una vez y sus rostros y animales se encuentran en la misma pasada. Cada persona y cada mascota se muestra como un álbum, con el reconocimiento en la esquina (lo que falta analizar o revisar, y *Analizar de nuevo* para comparar otra vez los rostros sin confirmar). La barra lateral lista las personas y las mascotas, con un campo de búsqueda. |
| **Marcas y Limbo** | Excelente, bien, candidata a borrar: en la miniatura, la lista, el visor y el panel de información; teclas `1` `2` `3` `0`. El Limbo muestra todas las candidatas y cuánto espacio ocupan, y las envía a la Papelera de una vez. **Destacados**: álbumes, personas, mascotas y proyectos solo con sus fotos marcadas con estrella u OK, uno por fila — el nombre grande, una foto elegida en grande — como una página de portafolio. También los lugares; y dentro de cada uno, sus fotos elegidas en grande, una por fila. |
| **Abrir con** | Los programas de fotos y vídeo del equipo para los archivos seleccionados (Photoshop, Lightroom Classic, Bridge, Premiere Pro, Capture One, DxO PhotoLab, Affinity, darktable, GIMP, VLC…), primero los últimos usados; en Windows, también todos los programas registrados para el tipo de archivo. |
| **Complementos** | Instale paquetes `.lionplugin` que exportan álbumes y proyectos como una página (HTML, CSS y JavaScript), con los nombres de archivo, las descripciones y las audiodescripciones; nada de ellos se ejecuta dentro de LionPhotos. Consulte [PLUGINS.md](PLUGINS.md) (en inglés). Cada complemento activo tiene su pestaña después de Por editar, con su página: elija los álbumes y proyectos y exporte. LionPhotos también trae el complemento **Claude** (su pestaña va después de Por editar) para organizar colecciones grandes con Claude: activa la *integración local con el cliente Claude*, añade LionPhotos a la app Claude una vez y pídeselo allí. Claude mira las fotos sesión por sesión (copias reducidas y hojas de contactos) y propone titulares, descripciones con audiodescripción, palabras clave, álbumes, lugares, etiquetas y las mejores fotos; todo espera en la pestaña Claude y no se guarda nada antes de que confirmes. Cada foto que Claude analiza recibe en sus metadatos que se analizó con Claude, cuándo y con qué versión de LionPhotos (va al archivo con el resto); lo que vio Claude se guarda en un índice local en tu ordenador, una foto no se vuelve a analizar si no lo pides, y las preguntas posteriores se responden con ese índice: las fotos encontradas aparecen en tu pantalla y sus miniaturas nunca se envían. La pestaña Claude también puede pedírselo a Claude allí mismo, mediante el Claude Code instalado en tu ordenador (con tu cuenta y solo con las herramientas de LionPhotos): elige las fotos (toda la colección, una fecha o un intervalo, uno o más álbumes, una etiqueta, la selección; solo las Excelentes, si quieres), marca qué rellena Claude (titular, descripción, audiodescripción, palabras clave, lugar, etiquetas, mejores fotos, álbumes nuevos) y sigue sus pasos allí; el análisis siempre es completo. Sin un Claude Code propio, LionPhotos también encuentra el que viene con la app de Claude o con la extensión Claude Code de un editor, avisa con claridad cuando no hay ninguno (con cómo instalarlo) y puede copiar la petición para pegarla en la app de Claude. Una sugerencia abierta en grande muestra lo que dice junto a la foto (Confirmar o Rechazar pasa a la siguiente), con Excelente · OK · Limbo, personal · profesional · sin categoría, etiquetas, álbumes y personas; las tarjetas también admiten álbumes y etiquetas. Las palabras clave que propone Claude se convierten en etiquetas al confirmar (y siguen grabadas en los archivos como palabras clave); en la vista ampliada, Anterior y Saltar recorren las sugerencias sin responder. |
| **Resumen** | Elementos, fotos, vídeos, tamaño y período; archivos por tipo, por año, formatos, cámaras, códecs; la caché de miniaturas. |
| **Organizar** | Carpetas por fecha (`2024/2024-07`, `2024-07`, `2024`, `2024/2024-07-14` o `2024-07-14-tema`), carpetas por álbum (`2024/2024-07-14-álbum`), con `Raw/` e `Img/` dentro si se desea; *Mover a carpeta* con subcarpetas por tipo; los archivos de la misma toma van juntos; operaciones recientes con deshacer. Los archivos se mueven de verdad en el disco y también se pueden **renombrar** (`{data}-{álbum}-{fotógrafo}-{nº}` por defecto, numerados por fecha; el RAW, el JPEG y el `.xmp` de una toma quedan con el mismo nombre), o solo renombrar donde están. **Reorganizar la colección** lee las carpetas como están y propone una estructura única en el disco — `2025/2025-12-24-Navidad`, temas largos en `Temas/`, lo pendiente en `_Entrada/`, pruebas de cámara en `_Equipo/` — para revisar (renombrar o dejar fuera cualquier carpeta, ver el árbol final) antes de mover carpetas enteras, con deshacer. **Archivos relacionados sueltos** (un `.xmp` o `.dop` que quedó solo después de mover su foto) vuelven junto a su foto, con su nombre. **Duplicar** (Ctrl+D): una copia junto a la foto, con sus ajustes, recorte, marcas y álbumes, con código escrito y deshacer. Carpetas por fecha y *Mover* actúan solo sobre las fotos seleccionadas; toda la colección tiene un camino, **Reorganizar**, revisado antes de que algo cambie de lugar. Cuando carpetas por fecha vaciarían carpetas de evento en carpetas de mes, LionPhotos pregunta antes y ofrece Reorganizar. |
| **Archivos repetidos** | SHA-256 en tres etapas (tamaño → primeros/últimos 64 KB → archivo entero), lado a lado con sus miniaturas. Cada copia muestra la carpeta donde está guardada, se abre en LionPhotos o en el programa del ordenador, se muestra en su carpeta o copia su ruta; *Comparar lado a lado* pone la copia que se mantiene junto a otra (los vídeos se abren en el programa del ordenador). Elegir otra copia mueve la marca, no las copias. Las carpetas que se repiten se muestran completas, con *Mantener aquí* para todos sus archivos. Seleccione archivos repetidos (uno a uno, un conjunto de carpetas o todos) y envíe sus copias de más al Limbo, desde la barra de arriba o el botón del final. |
| **Fotos parecidas** | En cualquier día, las tomas que en la práctica son la misma imagen (una ráfaga, la misma pose varias veces) se agrupan a partir de las miniaturas, en el propio equipo, con la más nítida y mejor expuesta sugerida para quedarse. Un clic conserva o deja ir cada foto; las demás van juntas al Limbo, el RAW y su JPG como una sola. Tres niveles: casi iguales, parecidas, misma escena. También desde la barra de Fotos, junto a *Solo fotos sin álbum*: las fotos mostradas — una carpeta, un año, un álbum — entre varios días. |
| **Búsqueda por lo que muestra la foto** | Escribe *playa*, *perro*, *cumpleaños* o *puesta de sol* y encuentra las fotos que lo muestran, se llamen como se llamen. Un modelo pequeño (TinyCLIP, MIT) lee cada miniatura en el ordenador, con el procesador, mientras se analiza «lo que muestran las fotos», y la compara con 605 tipos de escenas, eventos, objetos y lugares, con nombres en los diez idiomas de la app. El panel de información muestra lo que enseña la foto; cada nombre lo busca. Nada se descarga ni se envía. |
| **Sincronización y copia de seguridad** | *Sinc. y copia*, pestaña propia justo después del Limbo (`Ctrl+Shift+M`): elige la carpeta maestra y otra carpeta. Las fotos que faltan en la maestra (comparadas por contenido) se copian a ella, en las mismas carpetas y subcarpetas en que están, cada copia comprobada y sin reemplazar ni borrar ningún archivo. Lo que se hizo con ellas en LionPhotos —álbumes, personas, etiquetas, marcas, descripciones, ajustes— se suma al catálogo de la maestra. Una foto editada de forma distinta en los dos lados es un **conflicto de edición**: se guardan las dos ediciones, la más reciente en uso; un triángulo de aviso en la miniatura las abre lado a lado, solo con lo que cambia, para usar la otra o quedarse con una. |
| **Convertir** | HEIC/HEIF → JPG o PNG a resolución completa, conservando el EXIF y el perfil de color, junto al original. |
| **Formatos** | Fotos: JPEG, PNG, GIF, WebP, AVIF, BMP, HEIC/HEIF, TIFF, PSD/PSB, RAW de cámara (CR3, CR2, NEF, NRW, ARW, SR2, ORF, RW2, RAF, SRW, PEF, DNG, 3FR, IIQ, ERF, RWL). Vídeos: MP4, MOV, M4V, 3GP, WebM, MKV, MTS/M2TS, AVI. |
| **10 idiomas** | English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, 简体中文, 日本語, 한국어: detectado del sistema y cambiable en la barra de estado. |
| **Temas** | Sandía (el turquesa del logotipo, rosa y blanco ), Azul ciudad (cobalto, coral y blanco, como un plano urbano — el predeterminado), claro, oscuro y automático. |

## La seguridad primero

Las mismas reglas que LionOrganizer:

- **Código de confirmación escrito.** Cada cambio en archivos (Papelera, organizar, mover, renombrar, convertir, deshacer, vaciar la caché) muestra un código de 3 caracteres que hay que **escribir** (pegar está desactivado). El proceso principal genera y comprueba el código; cinco intentos fallidos cancelan.
- **Papelera, no borrado definitivo.**
- **Alcance limitado.** La interfaz llega a los archivos solo por los identificadores de la biblioteca de la carpeta abierta, nunca por la ruta.
- **Solo lectura por defecto.** Explorar, los metadatos, las miniaturas, las previsualizaciones, la búsqueda de repetidos y "Abrir con" nunca modifican sus archivos. Los álbumes, etiquetas, marcas y caras solo cambian el catálogo propio de LionPhotos. La única excepción: lo que hace con las fotos también se escribe, en JSON, en una carpeta oculta `.lionphotos` dentro de la colección (solo cuando ya hizo algo; se puede apagar en Copia de seguridad).

## Atajos de teclado

| Atajo | Acción |
|---|---|
| `Ctrl+O` | Abrir una carpeta |
| `F5` | Buscar archivos nuevos y modificados |
| `Ctrl+K` · `Ctrl+F` | Buscar en toda la colección (barra de título) |
| `Ctrl+1` · `Ctrl+Shift+C` · `Ctrl+Shift+A` | Fotos · Colecciones · Álbumes |
| `Ctrl+Shift+E` | Por editar |
| `Ctrl+6` … `Ctrl+9` | Proyectos · Personas · Mascotas · Lugares |
| `Ctrl+L` | Limbo |
| `Ctrl+2` · `Ctrl+3` · `Ctrl+4` · `Ctrl+,` | Resumen · Archivos repetidos · Organizar · Configuración |
| `Alt+←` · `Alt+Home` | Volver de un álbum, proyecto o persona · toda la colección, sin filtros |
| `Ctrl+B` · `\` | Mostrar/ocultar la barra lateral · modo enfoque (solo las fotos) |
| `1` `2` `3` · `0` | Marcar la selección como excelente · bien · candidata a borrar · quitar |
| `T` | Selección: la selección (o las fotos a la vista) una a una, una marca y a la siguiente |
| `Ctrl+A` · `Enter` · `H` · `Supr` · `F2` · `Esc` | Seleccionar todo · abrir · panel de información · Papelera · renombrar · quitar la selección |
| `O` · `E` · `D` · `I` | Panel lateral en Organización · Ajustar · Describir · Info (la misma tecla otra vez lo pliega) |
| `Ctrl+G` · `Ctrl+Shift+G` | Apilar · desapilar la selección |
| `V` · `?` | Comparar lado a lado · Atajos de teclado |
| `Ctrl+E` | Exportar fotos (la selección, o las fotos mostradas) |
| `←` `→` · `Espacio` · `Esc` | Visor: anterior/siguiente · reproducir/pausar · cerrar |
| `↑` `↓` · `B` | Visor: las fotos de una pila (la tira de abajo): siguiente/anterior · definir como la mejor |
| `P` · `F` · `A` | Visor: presentación · pantalla completa · añadir a un álbum |

## Idiomas

| Idioma | Código | | Idioma | Código |
|---|---|---|---|---|
| English | `en` | | Deutsch | `de` |
| Português (Brasil) | `pt-BR` | | Italiano | `it` |
| Português (Portugal) | `pt-PT` | | 简体中文 | `zh-CN` |
| Español | `es` | | 日本語 | `ja` |
| Français | `fr` | | 한국어 | `ko` |

El idioma sigue al del sistema y se puede cambiar en la barra de estado. Los números y las fechas siguen el idioma elegido. Los catálogos de textos se generan desde `tools/nls/*.py` en `src/nls/*.json`.

## Privacidad

LionPhotos solo se conecta a la red cuando usted lo pide: al hacer clic en la versión, en la esquina inferior derecha, busca una nueva versión en GitHub, y al actualizar descarga el instalador de su sistema, verificado (SHA-256) antes de usarlo. Sin cuenta, sin telemetría, no se envía nada sobre usted ni sus fotos. El reconocimiento de caras y mascotas se ejecuta en este equipo, con modelos incluidos en la aplicación.

El catálogo y las miniaturas están en un único archivo en su equipo:

```
%APPDATA%\LionPhotos\library.sqlite
```

*Resumen › Vaciar caché* borra las miniaturas. Sus fotos nunca se tocan.

## Primeros pasos

### Ejecutar desde el código fuente (Windows)

1. Instale [Node.js LTS](https://nodejs.org).
2. Descargue o clone este repositorio.
3. Haga doble clic en **`start.bat`**: la primera ejecución instala las dependencias.

O desde una terminal:

```powershell
npm install
npm start
```

### Crear un instalador

Haga doble clic en **`build-installer.bat`** (o ejecute `npm run dist`). Los instaladores se crean en `dist/`. Las versiones publicadas las crea GitHub Actions cuando se envía una etiqueta `vX.Y.Z`.

## Cómo las miniaturas siguen siendo rápidas

1. **Análisis**: solo la carpeta elegida y sus subcarpetas, solo `readdir` + `stat`; nunca se abre el contenido de un archivo para listarlo. 20 000 archivos tardan alrededor de un segundo.
2. **Validez**: la miniatura se guarda con el tamaño y la fecha de modificación de su archivo; mientras coincidan, se reutiliza. Un archivo movido o renombrado fuera de la aplicación conserva su miniatura.
3. **Orden**: lo que está en pantalla primero, después el resto, del más reciente al más antiguo; las previsualizaciones solo después de todas las miniaturas.
4. **Motor**: una página oculta con menor prioridad lo decodifica todo con código propio de LionPhotos: imágenes en Web Workers, archivos RAW desde su vista previa JPEG incrustada, TIFF y PSD leyendo solo una de cada n filas, HEIC con libheif en WebAssembly, vídeos con WebCodecs. Nunca se llama al generador de miniaturas del sistema.
5. **Almacenamiento**: miniaturas WebP de 320 px (8–25 KB) en un único archivo SQLite, sin archivos huérfanos.

## Arquitectura

Las mismas capas que [LionOrganizer](https://github.com/danielcarli/lionorganizer) y [Visual Studio Code](https://github.com/microsoft/vscode): `base` no conoce nada por encima, `platform` ofrece los servicios del proceso principal y `workbench` construye la interfaz; la interfaz aislada (sandbox) solo habla con el proceso principal a través del puente `preload`.

```
src/
  base/            eventos, formato, i18n, utilidades DOM, iconos, gráficos
  platform/
    library/       catálogo SQLite, análisis de carpetas, lectores de metadatos (EXIF: JPEG, raw, HEIC, AVIF; PNG, MP4/MOV, Matroska)
    thumbs/        motor de miniaturas y previsualizaciones + la página oculta (workers, muxer WebM)
    media/         lionthumb:// y lionmedia:// (por id de biblioteca, con rangos de bytes)
    faces/         reconocimiento de caras y mascotas (página oculta en la tarjeta gráfica, quién-es-quién en el principal)
    labels/        álbumes, proyectos, personas, mascotas, lugares, personal/profesional
    operations/    operaciones con código escrito: Papelera, organizar, mover, renombrar, deshacer, vaciar caché
    openWith/      los programas de fotos y vídeo del equipo
    duplicates/    búsqueda por SHA-256 (compartida con LionOrganizer)
  code/            punto de entrada electron-main, puente preload
  nls/             en.json … ko.json (generados desde tools/nls)
  workbench/       partes del diseño, servicios y vistas
```

Seguridad: `contextIsolation` y `sandbox` activados, sin `nodeIntegration`, una Content Security Policy estricta, y toda petición que modifica archivos se valida en el proceso principal.

## Desarrollo

| Comando | Qué hace |
|---|---|
| `npm start` | Ejecuta la aplicación |
| `npm run dist` | Crea los instaladores |
| `npm run test:e2e` | Prueba de extremo a extremo en una carpeta **desechable** (`npm run fixtures` crea una) |
| `npm run test:i18n` | Cada clave usada existe, cada idioma está completo, los marcadores coinciden |
| `npm run test:faces` | Quién-es-quién con caras sintéticas |
| `npm run test:openwith` | "Abrir con": registro de Windows, archivos `.desktop`, ejecución |
| `npm run test:plugins` | Plugins |
| `npm run nls` | Genera `src/nls/*.json` desde `tools/nls/*.py` |
| `npm run release:assets` | Crea en `dist-release/` los archivos de versión que usan los instaladores |

```powershell
# la prueba de extremo a extremo modifica archivos: apunte siempre a una copia desechable
$env:LIONPHOTOS_FOLDER="C:\temp\copia-fotos"; npm run test:e2e
```

## Historial de cambios

Consulte [CHANGELOG.md](../CHANGELOG.md) (en inglés). Versión actual: **2.3.1**.

## Créditos

LionPhotos fue **creado e ideado por Daniel Michelon De Carli**, estudiante de arquitectura y urbanismo, y lo mantiene el **LionPhotos Team** junto con sus colaboradores y traductores.

## Licencia

Copyright © 2026 LionPhotos Team.

LionPhotos es de código abierto bajo la **[Licencia MIT](../LICENSE)**: úselo, cópielo, modifíquelo y distribúyalo libremente, conservando el aviso de copyright. Se ofrece **"tal cual", sin garantía** de ningún tipo.

Los componentes de terceros incluidos conservan sus propias licencias:

| Componente | Licencia | Dónde |
|---|---|---|
| [libheif](https://github.com/strukturag/libheif) con libde265 (compilación WebAssembly de [libheif-js](https://github.com/catdad-experiments/libheif-js)) | GNU LGPL v3, sin modificar | `src/platform/thumbs/electron-sandbox/vendor/libheif` |
| [face-api](https://github.com/vladmandic/face-api) con TensorFlow.js y sus modelos de caras | MIT | `src/platform/faces/electron-sandbox/vendor/face-api` |
| Modelos [COCO-SSD y MobileNet](https://github.com/tensorflow/tfjs-models) | Apache 2.0 | `src/platform/faces/electron-sandbox/vendor/pets` |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22 and the [TinyCLIP ViT-61M/32](https://huggingface.co/wkcn/TinyCLIP-ViT-61M-32-Text-29M-LAION400M) model (Microsoft; built by `tools/models/build.py`) | MIT · MIT | `src/platform/faces/electron-sandbox/vendor/onnxruntime-web` · `models/tinyclip` |
| Fronteras y nombres de países de [Natural Earth](https://www.naturalearthdata.com) (1:50m) | Dominio público | `src/platform/geo` |
| [GeoNames](https://www.geonames.org) — cities15000 | CC BY 4.0 | `src/platform/geo/node/cities.json` |
| [LibRaw](https://www.libraw.org) 0.22 (raw development), in WebAssembly via [libraw-wasm](https://github.com/colorhythm/libraw-wasm) and [typed-cstruct](https://github.com/ssssota/typed-cstruct) | LGPL-2.1 or CDDL-1.0 · MIT · MIT | `src/platform/raw/electron-sandbox/vendor` |
| [Lensfun](https://lensfun.github.io) lens database (lens correction profiles), converted by `tools/lensfun/build.py` | CC BY-SA 3.0 (data only; none of Lensfun’s code) | `src/workbench/services/adjust/common/lensfun.json` |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | SIL Open Font License 1.1 | fuentes |

## Fotos de las capturas

Las fotos de las capturas vienen del [WordPress Photo Directory](https://wordpress.org/photos/) y son de dominio público ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)): no requieren atribución y se acreditan aquí con agradecimiento. Las descripciones, cámaras y fechas son de los propios fotógrafos; los lugares del mapa se añadieron para la demostración.

- **Roma:** [Isabel Gutierrez](https://wordpress.org/photos/photo/53469e1c45/), [salsel](https://wordpress.org/photos/photo/2456557419/), [Jupa](https://wordpress.org/photos/photo/3816aaf093/), Bigul Malayi ([1](https://wordpress.org/photos/photo/17168efb07/), [2](https://wordpress.org/photos/photo/616857a90c/), [3](https://wordpress.org/photos/photo/33768dc862/), [4](https://wordpress.org/photos/photo/42268dc85f/)), [karolishostinger](https://wordpress.org/photos/photo/35766e9c63/)
- **Lisboa:** [Isabel Gutierrez](https://wordpress.org/photos/photo/35669e1d6f/), [MelissaH](https://wordpress.org/photos/photo/31968ae275/), KafleG ([1](https://wordpress.org/photos/photo/687685d279/), [2](https://wordpress.org/photos/photo/852685d283/), [3](https://wordpress.org/photos/photo/468685d28f/), [4](https://wordpress.org/photos/photo/667685d2c4/), [5](https://wordpress.org/photos/photo/501685d2ca/)), [Jeff Golenski](https://wordpress.org/photos/photo/3016a7fb59/)
- **Costa Rica:** [Harlyn Luna Brenes](https://wordpress.org/photos/photo/626af3dce8/), [Francisco Herrera](https://wordpress.org/photos/photo/18764e77d3/), wenmirandav ([1](https://wordpress.org/photos/photo/2786aefef5/), [2](https://wordpress.org/photos/photo/2776aefeba/), [3](https://wordpress.org/photos/photo/2016aeffe6/)), [alexandrachacaltana2303](https://wordpress.org/photos/photo/3846aeeac8/), [dmoreno2003](https://wordpress.org/photos/photo/4466af376b/), [dangrijal](https://wordpress.org/photos/photo/3516af7648/), [xbullscm](https://wordpress.org/photos/photo/7066af7fae/)
- **Lago de Garda:** xbullscm ([1](https://wordpress.org/photos/photo/836af4b8d6/), [2](https://wordpress.org/photos/photo/716af4b7c7/), [3](https://wordpress.org/photos/photo/1046af4b83/), [4](https://wordpress.org/photos/photo/8286af4b88/), [5](https://wordpress.org/photos/photo/3966af4b78/))
- **Arquitectura:** Joel Peralta ([1](https://wordpress.org/photos/photo/9656a6d336/), [2](https://wordpress.org/photos/photo/1866a70aeb/), [3](https://wordpress.org/photos/photo/8766a7044c/), [4](https://wordpress.org/photos/photo/9866a6d32f/), [5](https://wordpress.org/photos/photo/766a2f39b8/)), [Silvia Fernanda Marin Giraldo](https://wordpress.org/photos/photo/1656a972f2/), [dumanag](https://wordpress.org/photos/photo/7806a66cad/), [Manjil Aryal](https://wordpress.org/photos/photo/416a282c7f/), [Anup Kankale](https://wordpress.org/photos/photo/966a390efb/)
- **Cielo nocturno:** [shirishpoudel07](https://wordpress.org/photos/photo/8606a28c17/), Jeff Golenski ([1](https://wordpress.org/photos/photo/544620fdb6/), [2](https://wordpress.org/photos/photo/92361d465c/)), [vanessartavia](https://wordpress.org/photos/photo/3036ae9774/), [Natcha Boonroj](https://wordpress.org/photos/photo/512693d15a/), [Faisal Ahammad](https://wordpress.org/photos/photo/816ae8da24/)
- **Kioto:** [Maruti Mohanty](https://wordpress.org/photos/photo/4746570441/), [Timi Wahalahti](https://wordpress.org/photos/photo/14766bbb55/), Wajari Velasquez ([1](https://wordpress.org/photos/photo/506a214832/), [2](https://wordpress.org/photos/photo/5236a216f0/), [3](https://wordpress.org/photos/photo/8366a216e4/), [4](https://wordpress.org/photos/photo/8976a21449/), [5](https://wordpress.org/photos/photo/296a2182a4/))
