# Astrocosmia

Web educativa del sistema solar en 3D, en francés, inglés y español.
Por ahora muestra el Sol, Mercurio, Venus, la Tierra, la Luna, Marte y sus dos lunas (Fobos y Deimos), Júpiter y sus cuatro grandes lunas (Ío, Europa, Ganímedes y Calisto), Saturno y siete de sus lunas (Mimas, Encélado, Tetis, Dione, Rea, Titán y Jápeto), Urano y sus cinco grandes lunas (Miranda, Ariel, Umbriel, Titania y Oberón), Neptuno y su luna Tritón, y Plutón y su luna Caronte con imágenes o mapas de satélite, su corte interior y una ficha con las fuentes de cada dato. Algunas cifras del interior son cálculos propios y la web lo indica.

Hecha con Astro, TypeScript, Three.js y Vitest. Es una web estática: no necesita servidor propio ni base de datos.

## Uso

Requiere Node.js 22.23.4 o posterior.

`PUBLIC_SITE_URL` es la dirección completa donde se publica, con su carpeta: `https://luminando9.github.io/astrocosmia-web/`. De ella salen `site` y `base` en `astro.config.mjs`, las direcciones absolutas de los metadatos y `sitemap.xml`. Sin ella, la web funciona en la raíz y no hay mapa del sitio. Todo enlace o archivo propio que empiece por `/` pasa por `siteUrl`, en `src/url.ts`.

```sh
npm install
npm run dev      # abre http://localhost:4321
npm test         # tests
npm run build    # comprueba los tipos y genera dist/
npm run preview  # muestra la versión compilada
```

## Publicación

`.github/workflows/deploy.yml` prueba, compila y publica en GitHub Pages con cada cambio en `main`, o a mano. En GitHub, *Settings → Pages → Source* debe ser «GitHub Actions». La vista realista y su clave de Cesium son solo para desarrollo: no se publican.

## Créditos

La página `/credits/` reúne autores, licencias y aviso legal. Toma los textos y enlaces de `src/data/sources.ts`, `src/surface/places` y `src/descent/planets`; la licencia de cada fuente está en `src/credits/licences.ts`, y las bibliotecas, en `src/credits/libraries.ts`. `credits.test.ts` falla si a una fuente le falta su licencia. `/licenses.txt` contiene los textos completos de las licencias de las bibliotecas.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/scene` | Código 3D |
| `src/assets` | Imágenes de los astros |
| `src/data` | Un JSON por astro |
| `src/schema` | Tipos y validación de los datos |
| `src/i18n` | Textos y formato de cifras por idioma |
| `src/navigation` | Árbol de astros |
| `src/surface` | Exploración de superficies |
| `src/descent` | Descensos a las atmósferas |
| `src/journey` | Viaje por el interior de un astro hasta su centro |
| `src/credits` | Licencias y fuentes de la página de créditos |
| `src/components`, `src/pages` | Interfaz |

El español está en `/`, el francés en `/fr/` y el inglés en `/en/`. Los demás astros añaden su nombre: `/moon/`, `/fr/mars/`...

El menú es un árbol: el Sol, sus planetas y los satélites de cada uno. Sale de las listas de `src/data/index.ts` y su código está en `src/navigation`.

- Es una fila bajo el título, con los satélites en vertical por encima de la escena. Si no cabe, se desplaza a los lados. Por debajo de 768 px de ancho es un árbol vertical que se abre con el botón de menú.
- La flecha despliega y el nombre abre la página. Solo hay una rama abierta a la vez.
- Con el teclado: flechas, Inicio y Fin para moverse y desplegar, Intro para abrir y Escape para cerrar.

Para añadir un astro: su JSON y su entrada en `src/data`, su aspecto en `src/scene/looks.ts` y sus textos en `src/i18n`. TypeScript señala lo que falte.

## Imágenes

Las versiones ligeras de `src/assets` se generan con `node scripts/prepare-textures.mjs <sun|mercury|venus|earth|moon|mars|phobos|deimos|jupiter|io|europa|ganymede|callisto|saturn|mimas|enceladus|tethys|dione|rhea|titan|iapetus|uranus|miranda|ariel|umbriel|titania|oberon|neptune|triton|pluto|charon> <carpeta>`, donde la carpeta contiene los originales con estos nombres. El relieve, las nubes y las atmósferas están exagerados.

**Sol.** El mapa se monta con 28 fotos del instrumento HMI del observatorio SDO ("Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams"), que no tienen derechos de autor. De cada una se usa la franja central, según la orientación que da JPL Horizons para cada día. Los originales llevan un naranja artificial y aquí se usan tonos casi blancos.

- `20240501.jpg` a `20240528.jpg`: archivos `AAAAMMDD_000000_4096_HMIIF.jpg` de `https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/DD/`, 4096x4096 (132 MB en total). El día 4 falta el de las 0:00 y se usa el de las 0:30

**Mercurio.** Son mapas de la misión MESSENGER, publicados por el USGS sin restricciones de acceso y con la petición de citar a sus autores. El original es muy oscuro y se ha aclarado.

- `nw.png`, `ne.png`, `sw.png` y `se.png`: cuatro cuartos del [mosaico global](https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_global_basemap_bdr_166m), capa `MESSENGER` del servicio WMS `planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/mercury/mercury_simp_cyl.map`, 4096x2048 cada uno. `nw` va de -180 a 0 y de 0 a 90; el resto, igual
- `elevation.tif`: [modelo global de altitudes](https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m), 23040x11520 (530 MB)

**Venus.** Son mapas de radar de la misión Magellan, publicados por el USGS como dominio público; el de altitudes pide citar a sus autores. Donde faltan altitudes (un 8 % del mapa, sobre todo en los polos), el relieve se deja llano.

- `surface.tif`: [mosaico con color artificial](https://astrogeology.usgs.gov/search/map/venus_magellan_global_c3_mdir_synthetic_color_mosaic_4641m), archivo `Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif`, 8192x4096
- `elevation.tif`: [altitudes](https://astrogeology.usgs.gov/search/map/venus_magellan_global_topography_4641m), archivo `Venus_Magellan_Topography_Global_4641m_v02.tif`, 8192x4096

**Tierra.** Son mapas de NASA Earth Observatory, que [permite su uso educativo](https://www.nasa.gov/nasa-brand-center/images-and-media/) si se cita la fuente. La web muestra los créditos al final de la ficha.

- `surface.jpg`: [Blue Marble, agosto de 2004](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/), archivo `world.topo.bathy.200408.3x21600x10800.jpg`, 21600x10800
- `elevation.jpg`: [topografía, con datos de GEBCO](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/topography-bathymetry-maps/), 5400x2700
- `clouds.jpg`: [nubes de Blue Marble, 2002](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/), 2048x1024. No se ha encontrado una versión mayor

**Luna.** Son del [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) de la NASA. El color es la versión de 2025.

- `surface.tif`: `lroc_color_16bit_srgb_8k.tif`, 8192x4096 (243 MB)
- `elevation.tif`: `ldem_16_uint.tif`, 5760x2880

**Marte.** El mosaico es de dominio público y sus colores son artificiales.

- `nw.png`, `ne.png`, `sw.png` y `se.png`: cuatro cuartos del [mosaico Viking coloreado](https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m), capa `MDIM21_color` del servicio WMS `planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/mars/mars_simp_cyl.map`, 4096x2048 cada uno. `nw` va de -180 a 0 y de 0 a 90; el resto, igual
- `elevation.img`: [altitudes de MOLA](https://pds-geosciences.wustl.edu/missions/mgs/megdr.html), archivo `meg016/megt90n000eb.img`, 5760x2880

**Lunas de Marte.** Son mosaicos en blanco y negro hechos sobre todo con fotos de las sondas Viking. Los tonos son ilustrativos. El mapa de Deimos empieza en el meridiano 0. Se ha comprobado comparándolo con el modelo de su forma y con el mapa de JPL: las crestas y los cráteres coinciden al girarlo media vuelta.

- Fobos, `surface.tif`: [mosaico de Phil Stooke](https://astrogeology.usgs.gov/search/map/phobos_viking_global_mosaic_5m), de dominio público; pide citar a sus autores. Archivo `Phobos_Viking_Mosaic_40ppd_DLRcontrol.tif`, 14400x7200
- Fobos, `shape.obj`: [modelo de Robert Gaskell](https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/) con fotos de las Viking, archivo `PHOBOS_M003_GAS_V01.OBJ` (198 MB), publicado por el Planetary Data System de la NASA. NAIF lo sacó del conjunto `VO1-SA-VISA/VISB-5-PHOBOSSHAPE-V1.0`, de [dominio público en Estados Unidos](https://data.nasa.gov/dataset/gaskell-phobos-shape-model-v1-0-9a887). `shape.json` guarda la distancia media al centro cada 3°, en radios de la esfera del mismo volumen (11,12 km). El hueco del cráter Stickney coincide con el del mapa. En la misma carpeta hay un modelo más reciente, hecho con imágenes de la ESA, que no se usa porque no indica su licencia
- Deimos, `surface.png`: mapa de Philip Stooke, con Chris Jongkind y Megan Arntz (2001), capa `VIKING` del servicio WMS `planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/mars/deimos_simp_cyl.map`, de -180 a 180, 4096x2048. Es de [dominio público](https://sbnarchive.psi.edu/pds3/multi_mission/MULTI_SA_MULTI_6_STOOKEMAPS_V3_0/document/00_map_guide.html) y pide esta cita: Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015. La zona sin fotos es la que deja en blanco el [mapa de JPL](https://space.jpl.nasa.gov/tmaps/mars.html)
- Deimos, `shape.obj`: [modelo de Peter Thomas](https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/), archivo `DEIMOS_K005_THO_V02.OBJ`, con un punto cada 5°. De él sale `shape.json`, la distancia al centro en radios de la esfera del mismo volumen (6,24 km). Sale del conjunto `EAR-A-5-DDR-SHAPE-MODELS-V2.1`, de [dominio público en Estados Unidos](https://data.nasa.gov/dataset/small-body-shape-models-v2-1-6b98a)

**Júpiter.** Es un mapa de NASA/JPL/Space Science Institute, con imágenes de la sonda Cassini de diciembre de 2000. No tiene relieve, porque lo que se ve son nubes.

- `surface.tif`: [PIA07782](https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/), 3601x1801

**Lunas de Júpiter.** Son mosaicos de las sondas Galileo y Voyager, publicados por el USGS como dominio público. Son los archivos completos de sus páginas; los de Europa, Ganímedes y Calisto empiezan en el meridiano 0 y el script los gira. El de Ío es en color. Los otros son en blanco y negro: se les dan tonos cercanos a los de las fotos en color de Galileo ([Europa](https://science.nasa.gov/photojournal/pj-europa-global-views-in-natural-and-enhanced-colors/), [Ganímedes](https://photojournal.jpl.nasa.gov/catalog/PIA00716) y [Calisto](https://photojournal.jpl.nasa.gov/catalog/PIA01299)), se aclaran y se rellenan las zonas sin fotos junto a los polos. No tienen relieve.

- Ío, `surface.tif`: [mosaico en color](https://astrogeology.usgs.gov/search/map/io_galileo_ssi_voyager_color_merged_global_mosaic_1km), el archivo completo de su página, 11445x5723. Los polos están rellenados en el original. Su detalle va de 1 a 10 km por píxel según la zona
- Europa, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m) de Tammy Becker, 19631x9816
- Ganímedes, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/ganymede_voyager_galileo_ssi_global_mosaic_1km), 16539x8270
- Calisto, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/callisto_galileo_voyager_global_mosaic_1km), 15138x7569

**Saturno.** Las nubes son un mapa del programa OPAL del telescopio Hubble (agosto de 2025, [doi:10.17909/T9G593](https://doi.org/10.17909/T9G593)). Se rellenan la franja del ecuador que tapan los anillos y los polos, se igualan los tonos entre fotos y se suaviza el color. Los anillos son una foto de Cassini de NASA/JPL/Space Science Institute; se colocan a escala con los radios de la [ficha de anillos de NSSDCA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html) y su brillo sirve de opacidad aproximada.

- `surface.tif`: [mapa a color de la rotación A](https://archive.stsci.edu/hlsp/opal/opal-saturn-cycle-32), archivo `hlsp_opal_hst_wfc3-uvis_saturn-2025a_f395n-f502n-f631n_v1_globalmap.tif`, 1800x900
- `rings.jpg`: [PIA11142](https://science.nasa.gov/photojournal/a-full-sweep-of-saturns-rings/), la versión de 1280x151 de su página

**Lunas de Saturno.** Son mosaicos en blanco y negro de las sondas Cassini y Voyager. Son los archivos completos de sus páginas, salvo el de Titán. Los del USGS no tienen restricciones de acceso y piden citar a sus autores. Los tonos son ilustrativos. El mapa de Titán es de luz infrarroja (938 nm), que atraviesa su niebla. No tienen relieve.

- Mimas, `surface.tif`: [PIA17214](https://science.nasa.gov/photojournal/mimas-global-map-june-2017/), 5760x2880
- Encélado, `surface.tif`: [mosaico de Schenk (2024)](https://astrogeology.usgs.gov/search/map/enceladus-cassini-global-mosaic-100m-schenk), 16098x8049 (518 MB). Guarda el brillo en decimales y empieza en el meridiano 0
- Tetis, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/tethys_cassini_global_mosaic_293m) de Roatsch, Kersten, Hoffmeister y Wählisch, el archivo completo de su página, 11520x5760
- Dione, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/dione_cassini_voyager_global_mosaic_154m), 23040x11520
- Rea, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/rhea_cassini_voyager_global_mosaic_417m) de Roatsch, Kersten, Hoffmeister y Wählisch, 11520x5760
- Titán, `surface.jpg`: [mapa de 2015](https://science.nasa.gov/photojournal/titan-global-map-june-2015/), capa `CASSINI` del servicio WMS `planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/saturn/titan_simp_cyl.map`, 4096x2048. No se ha encontrado uno mejor
- Jápeto, `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/iapetus_cassini_voyager_global_mosaic_803m), 5760x2880. Hay un [mapa en color](https://science.nasa.gov/photojournal/color-maps-of-iapetus-2014/) de 11741 píxeles, pero guarda el lado oscuro con tan pocos tonos que se ven bloques

**Urano.** Las nubes son un mapa del programa OPAL (diciembre de 2021), con tonos cercanos a los que reconstruyen [Irwin et al. (2024)](https://doi.org/10.1093/mnras/stad3761). El sur no se ve y se rellena. Los anillos se dibujan sin foto, con los radios y las profundidades ópticas de la [ficha de NSSDCA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranringfact.html), ensanchados y aclarados para que se vean.

- `surface.tif`: [mapa a color de la rotación A](https://archive.stsci.edu/hlsp/opal/opal-uranus-cycle-29), archivo `hlsp_opal_hst_wfc3-uvis_uranus-2021a_f467m-f547m-f657n_v1_globalmap.tif`, 721x361

**Lunas de Urano.** Son [mapas de JPL](https://space.jpl.nasa.gov/tmaps/uranus.html) con fotos de la Voyager 2, procesadas por el USGS, con las mismas condiciones que el de Deimos. Casi solo cubren el sur: el resto se rellena con un tono liso. Los tonos son ilustrativos. El meridiano 0 está en el centro del mapa: se ha comprobado con las coordenadas de siete cráteres, coronas y grietas.

- `surface.tif`, 1440x720: `ura5vuu2.tif` (Miranda), `ura1vuu2.tif` (Ariel), `ura2vuu2.tif` (Umbriel), `ura3vuu2.tif` (Titania) y `ura4vuu2.tif` (Oberón)

**Neptuno.** Las nubes son un mapa del programa OPAL (septiembre de 2019), elegido porque cubre toda la vuelta y muestra nubes blancas y una mancha oscura. Los tonos se acercan a los que reconstruyen [Irwin et al. (2024)](https://doi.org/10.1093/mnras/stad3761). Por encima de unos 36° N no se ve y se rellena. Los anillos se dibujan sin foto, con los radios de la [ficha de NSSDCA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/nepringfact.html) y opacidades ilustrativas, mucho mayores que las reales. Faltan los arcos del anillo Adams y un anillo sin nombre.

- `surface.tif`: [mapa a color de la rotación A](https://archive.stsci.edu/hlsp/opal/opal-neptune-cycle-26), archivo `hlsp_opal_hst_wfc3-uvis_neptune-2019a_f467m-f547m-f657n_v1_globalmap.tif`, 721x361

**Tritón.** Es un mapa de la sonda Voyager 2, de dominio público; pide citar a sus autores. El color está realzado: se conserva una parte y se acerca al de [PIA00317](https://science.nasa.gov/photojournal/global-color-mosaic-of-triton/). Al norte no hay fotos (en el original está en negro) y se rellena con un tono liso. No tiene relieve.

- `surface.tif`: [mosaico en color](https://astrogeology.usgs.gov/search/map/triton_voyager_2_global_color_mosaic_600m), 14138x7069 (300 MB)

**Plutón.** Son mapas de la sonda New Horizons (NASA/JHUAPL/SwRI); el USGS pide citar a sus autores. El color original está realzado y se acerca al de la foto [True Colors of Pluto](https://science.nasa.gov/resource/true-colors-of-pluto/). Al sur de unos 35° S no hay fotos y se rellena con un tono liso. Donde faltan altitudes, el relieve se deja llano.

- `surface.jpg`: [PIA11707](https://science.nasa.gov/photojournal/pluto-color-map/), 5926x2963. Pone los tonos
- `mosaic.tif`: [mosaico en grises](https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m), archivo `Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif`, 24888x12444 (310 MB). Pone el detalle fino
- `elevation.tif`: [altitudes](https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_dem_300m), 24888x12444 (620 MB)

**Caronte.** Son mapas de la sonda New Horizons; el USGS pide citar a sus autores. El de la superficie es en blanco y negro y se le dan tonos ilustrativos, a partir de la descripción de la NASA (gris, con el polo norte oscuro y rojizo). El sur se rellena como en Plutón.

- `surface.tif`: [mosaico global](https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_mosaic_300m), archivo de 8 bits, 12693x6347
- `elevation.tif`: [altitudes](https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_dem_300m), 12693x6347 (161 MB)

## Corte interior

Las capas se dibujan a escala a partir de los espesores de la ficha. Como están redondeados y no suman exactamente el radio medio (en la Tierra, un 1,4 % más), cada capa ocupa su proporción de la suma. En la Tierra, la corteza usa el espesor medio en los continentes. Los colores están en `src/scene/layers.ts` y son ilustrativos. Los datos de cada capa van en `layers`, dentro del JSON del astro.

### Corte detallado

Todos los astros tienen además `interior` en cada capa: material, si fluye, estado, composición, temperatura y presión en sus límites y tipo de paso desde la capa de fuera. Las aclaraciones van en `interiorNotes`. Un astro nuevo sin esos datos en todas sus capas se dibuja con colores lisos.

- **Materiales:** plasma, metal líquido, metal sólido, roca, hielo, gas, hidrógeno metálico, fluido, roca con hielo, fragmentos sueltos y roca fracturada. Son funciones de `src/scene/relief-shader.ts`, sin imágenes; `src/scene/layer-shader.ts` las reúne. Dependen de los datos de la capa, no del astro. El fluido es para los océanos y para el agua y los compuestos de carbono de Urano y Neptuno, que están demasiado calientes para ser hielo. La roca con hielo es para las lunas en las que no se han separado.
- **Relieve de los materiales:** tienen grano, fragmentos, grietas y vetas, un dibujo propio de cada astro (`refined.seed` en `src/scene/looks.ts`) y un relieve calculado en cada píxel. Lo que mediría menos de un par de píxeles se apaga, para que no parpadee. Deimos usa `rubble`, fragmentos con huecos, por la porosidad del estudio que cita su ficha; el tamaño de los fragmentos es ilustrativo. Fobos usa `fracturedRock`, una roca de una pieza con grietas abiertas, porque su estudio le atribuye menos huecos. En `icyRock`, la proporción de roca y hielo es ilustrativa. El gas y el hidrógeno metálico de los planetas gigantes llevan bandas suaves, sin grietas ni fragmentos; su dibujo también es ilustrativo. El plasma del Sol tiene células claras con bordes oscuros donde hay convección y un resplandor casi liso donde no la hay. El tamaño de las células es ilustrativo.
- **Movimiento:** solo en las capas con `flows`. El esquema rechaza un sólido que fluya. No se mueven la zona radiativa ni el núcleo del Sol, donde no hay convección, ni la transición al núcleo de Júpiter, que es estable según el modelo. Tampoco el núcleo diluido de Saturno ni la capa de carbono de Urano y Neptuno, por lo mismo, ni los núcleos de Venus, Marte y la Luna, que no generan un campo magnético global, ni los de Ío y Europa, de los que no se sabe. Los océanos sí se mueven. Se detiene si el sistema pide menos movimiento.
- **Brillo:** sigue el logaritmo de la temperatura, porque va de cientos a millones de grados. Si falta un dato, se dibuja con el de la capa vecina o con uno intermedio entre los conocidos, y la ficha lo muestra como pendiente.
- **Pasos graduales:** si la fuente no da su anchura, se dibuja una ilustrativa (`UNKNOWN_EDGE` en `src/scene/layers.ts`).
- **Vista ampliada:** aparece si una capa ocupa menos del 1,5 % del radio, como la corteza terrestre. El corte no cambia de proporciones.
- **Profundidad:** se calcula a la misma escala que el dibujo, así que hereda el redondeo de los espesores. En la Tierra difiere menos de un 1 % de las cifras habituales.
- **Calidad:** la baja usa menos detalle y menos resolución. También limita la superficie a 2048 píxeles; la alta carga la grande (8192 si el original llega) después de la pequeña, y solo la del astro de la página. Al abrir el corte se mide la fluidez y, si es poca, se elige sola. La elección manual se recuerda en el navegador.

## Explorar superficies

Cada astro con superficie explorable tiene una página `/<astro>/surface/` (también en `/fr/` y `/en/`) y un botón en su ficha. Por ahora, los planetas rocosos, Plutón y todas las lunas del sitio. El código común está en `src/surface`, y los textos comunes, en `src/i18n/surface.ts`.

«Elegir lugar» abre el mapa global desde la ficha o la pausa. Se puede compartir la dirección, por ejemplo `/mars/surface/?lat=12&lon=-30`. La latitud va de −90 a 90 grados y la longitud de −180 a 360 grados, positiva hacia el este. Sin coordenadas se conserva la visita original.

Dentro de la zona transitable original se reutilizan el terreno y las paradas. En el resto de los astros, fuera de esa zona, `src/surface/destination.ts` genera una zona de 640 × 640 metros para explorar a pie o en vuelo lento. La misma elección reproduce el mismo terreno. El mapa global aporta una muestra de color. La luz y la altura del suelo son ilustrativas y se omiten edificios, vegetación, masas de agua, fotos de misiones y astros del cielo local. La altitud se refiere al punto de partida. Para explorar otro lugar se vuelve a abrir el mapa en pausa.

**Tierra fuera de Meteor Crater.** Los destinos de 640 × 640 m usan [OpenFreeMap](https://openfreemap.org/) con datos de [OpenStreetMap](https://www.openstreetmap.org/copyright) y el modelo de elevación [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). La URL de la tesela identifica la zona solicitada a estos servicios. Hay recortes locales de Mar Chiquita y La Para, Argentina, en `public/earth-data` con sus créditos. Los demás lugares requieren conexión. El mapa puede omitir calles y edificios. Se aproximan las fachadas, las anchuras de vía, la vegetación y las alturas que faltan. El agua se pinta sobre el suelo. No se simulan interiores, tráfico ni personas. Si falta el relieve se usa una referencia plana. Fuera de la cobertura Mercator no se solicitan teselas.

- **Edificios:** `earth-shapes.ts` y `earth-buildings.ts`. Se usan la altura y las partes de OpenStreetMap. OpenMapTiles pone 5 m cuando no sabe la altura, así que ese valor se trata como desconocido y se estima. A menos de 5,3 km del centro de París, las fachadas son de piedra clara y los tejados, de cinc. Las patas de la torre Eiffel se dibujan con las medidas publicadas, porque el mapa las da como bloques verticales
- **Vegetación:** `earth-plants.ts`. Árboles con instancias y tres niveles de detalle, y hierba baja alrededor de la cámara que toma el color del suelo. Sin datos del mapa, solo hay prado donde el mapa global es verdoso
- **Horizonte:** el relieve llega a 8 km con teselas de menor detalle. `removeSpikes` quita los puntos sueltos que no encajan con sus 24 vecinos; las cumbres y crestas no cambian, y hay un test
- **Luz:** Sol hacia el ecuador, nubes y bruma ilustrativas, con unos 40 km de alcance visual
- **Nombres:** en el idioma de la página si OpenStreetMap los traduce; si no, en alfabeto latino

**Elegir un lugar de la Tierra.** Al pulsar el globo se abre un mapa con zoom ([MapLibre GL JS](https://maplibre.org/), licencia BSD de 3 cláusulas) con las teselas y el estilo Bright de OpenFreeMap. La biblioteca solo se descarga en ese momento. Si el mapa no carga, se sigue eligiendo en el globo o escribiendo las coordenadas. La lista de ciudades, `public/earth-data/cities.json`, sale de [Natural Earth](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/) (dominio público) con `node scripts/prepare-earth-cities.mjs`. Sus nombres en inglés no se usan porque algunos son de otra ciudad. Se avisa de que una zona es rural cuando no hay edificios en las mismas teselas que usa la visita.

**Añadir un lugar** es escribir un archivo en `src/surface/places`, como `mars.ts` o `moon.ts`, y nombrarlo en `load.ts`. Define terreno, texturas, gravedad (de `src/data`), cielo, luz, astros visibles, piedras, fuentes, licencias, fidelidad y textos. El tipo `Place`, en `place.ts`, explica cada campo. Sus datos van en su propia carpeta de `src/assets`, pesan menos de 10 MB y solo se cargan al entrar en su página. `places.test.ts` comprueba todos los lugares.

- **Fidelidad:** «Medido», «Parcial» o «Recreado», siempre a la vista
- **Suelo:** la foto desde arriba da el tono de cada punto, y tres texturas (`fine`, `coarse` y `rock`), el detalle cercano. `pattern` decide cómo se reparten. Si la foto es en color, `photo.colour` hace que se use tal cual; si no, se tiñe con `tones`
- **Cielo:** `null` sin atmósfera. Con ella, `sky` da los colores y la distancia de la bruma; `overcast` oculta el Sol tras las nubes
- **Astros en el cielo:** `bodies` da posición, tamaño y textura. `latitude` inclina el planeta como se ve desde esa latitud
- **Gravedad:** decide la altura y la duración del salto, y lo que cuesta arrancar y frenar (`src/surface/motion.ts`). El impulso del salto (2,2 m/s) y el agarre son elegidos e iguales en todos los astros
- **Vuelo lento:** con `movement: 'fly'`, como en Fobos y Deimos, no se camina. Se sube con Espacio, se baja con C y, sin pulsar nada, se cae con la gravedad real. Las velocidades, los propulsores y el techo de 150 m son elegidos (`fly` en `src/surface/motion.ts`)
- **Piedras:** `src/surface/stone-shape.ts` define seis modelos irregulares, con cuatro niveles de detalle. Todo el contorno de su base queda bajo el suelo, así que ninguna flota, tampoco en cuesta ni donde el terreno se dibuja con menos puntos; hay un test que lo comprueba con las mallas y los relieves reales. Cada una lleva una sombra de contacto, y más allá de las sombras calculadas (32 m), o en calidad baja, también una mancha con la dirección del sol
- **Paradas:** `stops` sitúa fotos de las misiones donde se tomaron. Cada una indica qué parte del horizonte ocupa, en grados, y se abre alrededor de quien mira con su orientación real (`src/surface/panorama.ts`). Lo que falta no se rellena
- **Pantallas táctiles:** palanca para caminar, botón para saltar y arrastrar para mirar
- **Dónde se está:** cada lugar declara en `location` sus nombres oficiales, el margen de su posición y desde dónde se cuentan sus alturas. Ver [Panel de posición](#panel-de-posición)

### Panel de posición

Dice dónde se está: nombre, latitud y longitud, altitud, rumbo y distancia al inicio, con un globo y un mapa de la zona. Se pliega con M y las coordenadas se copian con K. En un móvil empieza plegado y no lleva globo ni brújula. Al entrar, el globo del astro se acerca al lugar unos segundos; se salta con el botón o con Escape.

El cálculo está en `src/surface/location.ts`; el panel, en `position-panel.ts` y `src/components/PositionPanel.astro`; la llegada, en `arrival.ts` y `Arrival.astro`, y los textos, en `src/i18n/position.ts`.

- **Ejes:** en todos los lugares +x es el este y −z el norte. `terrain.centre` es el centro de la zona transitable, que en Mercurio, la Tierra, la Luna y Marte no es el origen de la escena
- **De metros a grados:** como en una esfera, con tres excepciones. En Marte el mapa estira el este-oeste. En la Tierra se usa el elipsoide GRS80 con la escala de UTM. En Fobos y Deimos el suelo está medido desde un plano inclinado, y se calcula en tres dimensiones. En Marte, la parada de Curiosity cae a menos de un metro de donde la sitúa la NASA
- **Longitud:** de 0 a 360 hacia el este, como la da la UAI; en la Tierra, de 0 a 180 hacia cada lado
- **Decimales:** el último cambia más o menos lo mismo que el margen. Por eso en muchas lunas las coordenadas no cambian al caminar; la distancia al inicio y el mapa, sí
- **«Posición orientativa»:** en los lugares recreados y donde el margen es mayor que la zona
- **Nombres:** del [Gazetteer of Planetary Nomenclature](https://planetarynames.wr.usgs.gov/) de la UAI y el USGS, consultado el 29 de diciembre de 2026. «Cerca de» indica que el sitio no está dentro. «Murray Buttes» y «Vulcan Planitia» no son oficiales, y el panel lo dice

| Margen | Lugares | De dónde sale |
| --- | --- | --- |
| 1 y 2 m | Tierra y Luna | Estimado: un punto del relieve |
| 100 m | Marte | El de MOLA, al que está ajustado el [relieve](https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_dem_1m) |
| 250 m | Europa | Ajuste de las fotos de [Bland y otros (2021)](https://pubs.usgs.gov/publication/70230971) |
| 200, 300 y 500 m | Encélado, Caronte, Mimas y Deimos | Estimado: un punto del relieve o de la forma medida |
| 400 m | Fobos | Estimado: lo que hubo que mover el mapa para que encajara con la forma |
| 665 m | Mercurio | Estimado: un píxel del mapa global. El error de la foto está pendiente de verificar |
| 280 m a 6 km | Miranda, Ariel, Titania, Umbriel y Oberón | Estimado: un píxel de la foto |
| 5,8 km | Tetis, Dione, Rea y Jápeto | Estimado: lo que estaba movida la foto de Mimas, colocada igual |
| 13,5 km | Titán | 0,3°, lo que cambió la latitud al [corregir el polo](https://meetingorganizer.copernicus.org/EGU2015/EGU2015-162-2.pdf) |
| 27 km | Plutón | Estimado: lo que estaba movida la foto de Caronte, colocada igual |
| 47 km | Tritón | Estimado: dos grados |
| 100 km | Ío, Ganímedes y Calisto | Estimado: en Europa, algunas fotos de Galileo estaban a [más de 100 km](https://pubs.usgs.gov/publication/70230971) de su sitio |
| 150 km | Venus | [Ghail y otros (2017)](https://arxiv.org/abs/1703.09010) |

Las alturas se cuentan desde el mar en la Tierra (NAVD88 en Meteor Crater; en los demás lugares, Mapzen no documenta la referencia), el nivel de MOLA en Marte, una esfera en la Luna (1737,4 km), Mercurio (2439,4) y Venus (6051), y el elipsoide de su mapa en Encélado. En los demás no hay referencia global y se cuentan desde el inicio.

En los descensos, el panel da la latitud del perfil. La longitud solo se conoce en Júpiter: 0,9° O en el sistema III, donde acaba la entrada de Galileo según `upperatm.tab`. En los otros tres está pendiente de verificar.

### Marte: Murray Buttes

Cráter Gale, por donde pasó Curiosity. Datos en `src/assets/gale` (9,2 MB, de los que 2,7 son la panorámica, que solo se descarga al abrirla).

Para rehacer los datos:

```sh
node scripts/download-mars-surface.mjs   # unos 113 MB, en data-originals/gale (git la ignora)
node scripts/prepare-mars-surface.mjs    # relieve y foto orbital; unos 3 minutos
node scripts/download-mars-distance.mjs  # relieve lejano, unos 43 MB más en data-originals/gale
node scripts/prepare-mars-surroundings.mjs  # relieve lejano y brillo que reparte las piedras
node scripts/download-curiosity.mjs      # dos fotos, en data-originals/curiosity (git la ignora)
node scripts/prepare-mars-ground.mjs     # texturas del suelo cercano; unos 3 minutos
```

Las descargas piden al servidor solo las filas y teselas de la zona: los dos mosaicos completos ocupan 28 GB. El recorrido de Curiosity (`MSL_waypoints.json`) solo se usó para elegir la zona, el punto de partida y el sitio de la parada.

- **Relieve:** [MSL Gale Merged DEM 1m](https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_dem_1m), de Parker y Calef (2016)
- **Foto:** [MSL Gale Merged Orthophoto Mosaic 25cm](https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_orthophoto_mosaic_25cm), de Calef y Parker (2016). Los dos, sin restricciones de uso; piden citar a sus autores
- **Suelo cercano:** [autorretrato de Curiosity en Murray Buttes](https://science.nasa.gov/photojournal/curiosity-self-portrait-at-murray-buttes/) (PIA20844) para las texturas y [panorámica](https://science.nasa.gov/photojournal/rovers-panorama-taken-amid-murray-buttes-on-mars/) (PIA20840) para los tonos. Crédito: NASA/JPL-Caltech/MSSS. Se pueden usar citando su origen, según [JPL](https://www.jpl.nasa.gov/jpl-image-use-policy/); el uso comercial necesita permiso escrito de [MSSS](https://www.msss.com/policies/index.html)
- **Recorrido:** [NASA/JPL-Caltech](https://mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json)
- **Sistema de referencia:** equirectangular con centro en 0°, 0°, latitud planetocéntrica, este positivo y esfera de 3 396 190 m. A esta latitud, esa proyección alarga el este-oeste un 0,3 %, que no se corrige. Las alturas son las del original, respecto a su referencia
- **Zona:** 480 x 480 m con centro en 4,693° S, 137,350° E, dentro de un recorte de 1024 x 1024 m
- **Resolución real:** ambos mosaicos rellenan con datos peores donde falta HiRISE. Aquí no: el análisis de frecuencias da detalle hasta unos 4 m en el relieve y menos de 1 m en la foto. Las alturas del recorrido de Curiosity difieren de las del relieve 1 cm de mediana
- **Costura:** al este de la zona se unen dos pares de fotos, con un escalón de casi 1 m. Se dejó fuera de lo transitable, pero se ve a lo lejos
- **Parada:** la panorámica PIA20840 (4 de septiembre de 2016, sol 1451, ojo izquierdo de la Mastcam) se abre en 360° desde el poste. Está donde acabó el trayecto del sol 1448 según el [recorrido de la NASA](https://mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json): 137,3531285° E, 4,69417326° S. El perfil de las colinas de la foto encaja ahí con el relieve medido, con el norte en los bordes. `node scripts/prepare-mars-panorama.mjs` solo cambia su tamaño; lo que la cámara no fotografió queda en negro
- **Cambios en los datos:** en la foto orbital se corrigen unas motas blancas en las sombras negras, y se guarda en gris. El color se le da al dibujarla, con los tonos de la panorámica, que la NASA ajustó a la luz de la Tierra. El relieve no se toca
- **Qué está recreado:** las texturas de arena, grava y roca se hacen recosiendo trozos del autorretrato, y su relieve se estima con el brillo. `src/surface/ground-material.ts` elige una u otra según la pendiente y el brillo de la foto orbital. La forma de las placas de roca y sus grietas es inventada
- **Texturas:** KTX2 (ETC1S), creadas con `ktx2-encoder`, que solo se usa en los guiones. El navegador las lee con el descompresor que trae Three.js. Primero se cargan el relieve y la foto entera a 0,5 m por píxel; después, el suelo cercano y, en calidad alta, su relieve y la foto a 0,25 m por píxel de los alrededores de la zona transitable
- **Escena:** bloques de 64 m con puntos cada 1, 2 o 4 m según la distancia. No se sube a pendientes de más de 35°. El sol viene del mismo lado que en la foto, estimado con el brillo de las laderas; su altura es ilustrativa
- **Relieve lejano:** filas sueltas del mismo mosaico, con un punto cada 16 m hasta 1,5 km, cada 64 m hasta 6 km y cada 192 m en el resto (hasta 33 km). Baja según la curvatura de Marte y tiene un solo color. Donde el mosaico no tiene datos no se dibuja nada
- **Cielo y bruma:** colores medidos en la panorámica, que llega a unos 25° de altura; por encima se recrean. `src/surface/atmosphere.ts` usa el mismo color para los dos, así que lo lejano se funde con el cielo
- **Piedras:** `src/surface/stones.ts` las reparte siempre igual, con más donde la foto orbital es clara y al pie de las laderas. Las de más de 50 cm cierran el paso
- **Calidad:** la alta añade el relieve de las texturas, la foto detallada y las sombras de las piedras. Si al caminar baja de unas 30 imágenes por segundo, reduce la resolución por pasos hasta un 60 % y, si no basta, pasa a la baja. La elección manual manda sobre ese último cambio

### Luna: Hadley

Borde de la grieta Hadley, junto al cráter Elbow, por donde pasó el Apolo 15. Datos en `src/assets/hadley` (5,2 MB).

```sh
node scripts/download-moon.mjs           # unos 254 MB, en data-originals/hadley (git la ignora)
node scripts/prepare-moon-surface.mjs    # relieve, fotos orbitales y mapa de rocas
node scripts/prepare-moon-ground.mjs     # texturas del polvo, los terrones y las piedras
```

- **Relieve cercano:** [NAC_DTM_APOLLO15](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO15), un punto cada 2 m, interpolado a 1 m. Error respecto al altímetro LOLA: 1,74 m (RMS)
- **Foto orbital:** M111571816, 0,5 m por píxel en 1 km y 2,5 m en los alrededores. [Dominio público](https://lroc.im-ldi.com/about/terms) por venir del archivo PDS. Crédito: NASA/GSFC/Intuitive Machines
- **Relieve lejano:** SLDEM2015, 59 m por punto, [dominio público según el USGS](https://astrogeology.usgs.gov/search/map/moon_lro_lola_selene_kaguya_tc_dem_merge_60n60s_59m). Entre él y el de LROC hay 2,6 m de mediana; se pasa de uno a otro poco a poco
- **Texturas:** fotos [AS11-40-5878](https://images.nasa.gov/details/as11-40-5878) (polvo), [AS15-88-11894](https://images.nasa.gov/details/as15-88-11894) (terrones) y [AS17-137-20910](https://images.nasa.gov/details/as17-137-20910) (piedras). [Normas de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/)
- **Luz:** la del momento de la foto orbital, según su [ficha](https://data.lroc.im-ldi.com/lroc/view_lroc/LRO-L-LROC-3-CDR-V1.0/M111571816RC). La Tierra está en su posición media, con la fase que da ese Sol
- **Qué está recreado:** el reparto de polvo y terrones, los cráteres de menos de unos metros (solo cambian la luz, no el relieve) y las piedras. Hay más piedras donde la foto orbital muestra rocas

### Mercurio: hondonadas de Sholem Aleichem

Borde de una de las hondonadas de la cuenca Sholem Aleichem, en 51,98° N, 271,93° E. Datos en `src/assets/sholem-aleichem` (4,2 MB).

```sh
node scripts/download-mercury.mjs        # unos 67 MB, en data-originals/sholem-aleichem (git la ignora)
node scripts/prepare-mercury-surface.mjs # relieve, foto orbital y mapa de piedras; un par de minutos
node scripts/prepare-mercury-ground.mjs  # texturas del suelo cercano
```

- **Relieve cercano (parcial):** [Tenthoff, Wohlfarth y Wöhler (2020)](https://www.mdpi.com/2072-4292/12/23/3989), CC BY 4.0. No está medido: se calculó a partir del brillo y las sombras de una sola foto, con un punto cada 3,3 m. Se interpola a 1 m
- **Foto y luz:** imagen EN1051631967M de MESSENGER, del [archivo PDS](https://ode.rsl.wustl.edu/mercury/). El Sol está donde indica su etiqueta, con su tamaño a esa distancia
- **Relieve lejano:** [mapa global de 665 m](https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m), de Becker y otros (2016); pide citar a sus autores. El relieve cercano se sube 2,1 m para que encaje
- **Qué está recreado:** las texturas, inventadas sin fotos porque nadie ha fotografiado ese suelo de cerca; los cráteres pequeños; las piedras, y el tono pardo

### Venus: región de Venera 14

Llanura en 13,25° S, 310° E. La posición de la sonda solo se conoce con un margen de unos 150 km ([Ghail y otros, 2017](https://arxiv.org/abs/1703.09010)). Datos en `src/assets/venera` (4,3 MB).

```sh
node scripts/download-venus.mjs          # unos 67 MB, en data-originals/venera (git la ignora)
node scripts/prepare-venus-surface.mjs   # pendiente medida, con ondulaciones y tonos inventados
node scripts/prepare-venus-ground.mjs    # texturas del suelo cercano
```

- **Lo medido:** solo la altura general, con un punto cada 4,6 km ([altimetría de Magellan](https://astrogeology.usgs.gov/search/map/venus_magellan_global_topography_4641m), de dominio público). El paseo entero cabe entre dos puntos
- **Qué está recreado:** todo lo demás. La roca en láminas con suelo suelto sigue lo que Ghail y otros (2017) dicen de las fotos de Venera 10, 13 y 14
- **Color:** se basa en el de las [vistas de Venus de la NASA](https://science.nasa.gov/photojournal/venus-3-d-perspective-view-of-maat-mons-2/), que sigue las imágenes de Venera 13 y 14. Los tonos exactos, la luz y la distancia de la bruma son elegidos
- **Fotos de Venera:** no se usan. La [NASA](https://nssdc.gsfc.nasa.gov/photo_gallery/photogallery-venus.html) avisa de que no son necesariamente de dominio público; solo se enlaza su página

### Tierra: Meteor Crater

Borde sur del cráter, en 35,02° N, 111,02° O. Datos en `src/assets/meteor-crater` (6,8 MB).

```sh
node scripts/download-earth.mjs          # unos 225 MB, en data-originals/meteor-crater (git la ignora)
node scripts/prepare-earth-surface.mjs   # relieve, fotos aéreas y mapa de piedras; casi 5 minutos
node scripts/prepare-earth-ground.mjs    # texturas del suelo cercano
```

- **Relieve cercano:** USGS 3DEP, proyecto [AZ_NorthEast_D23](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/AZ_NorthEast_D23/metadata/USGS_1M_12_x49y388_AZ_NorthEast_D23.xml), medido con láser desde un avión en 2023. Un punto cada metro; no se cambia
- **Relieve lejano:** USGS, 1 segundo de arco, reducido a un punto cada 8, 32, 200 y 600 m. Llega a 77 km para incluir las montañas San Francisco
- **Foto aérea:** [NAIP](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer), 27 de junio de 2023, 30 cm por píxel. Se usa a 37 cm cerca, 1 m en el kilómetro central y 2,5 m hasta los 4 km. Es de dominio público, como el relieve; se pide citar al USGS y al USDA
- **Texturas:** [Dry Ground Rocks](https://polyhaven.com/a/dry_ground_rocks), [Rocky Trail](https://polyhaven.com/a/rocky_trail) y [Rock Boulder Dry](https://polyhaven.com/a/rock_boulder_dry), de Poly Haven (CC0). Son fotos de otros lugares
- **Luz:** el Sol está al oeste, como indican las sombras de la foto. La hora no consta, así que su altura (unos 46°) es una estimación
- **Bruma:** con el alcance visual medio de [Petrified Forest](https://www.nps.gov/articles/airprofiles-pefo.htm), 120 millas. El cielo es recreado
- **Qué falta:** los arbustos y árboles solo aparecen en la foto

### Lunas de Júpiter y Saturno

Ío, Europa, Ganímedes, Calisto, Encélado y Titán comparten los mismos guiones. Sin nombres, preparan las seis:

```sh
node scripts/download-outer-moons.mjs [io europa ...]         # unos 172 MB, en data-originals (git la ignora)
node scripts/prepare-outer-moons-surface.mjs [io europa ...]  # relieve, fotos y mapa de piedras
node scripts/prepare-outer-moons-ground.mjs [io|all]          # texturas del suelo cercano
```

| Luna | Lugar | Datos en `src/assets` | Relieve cercano | Foto |
| --- | --- | --- | --- | --- |
| Ío | 31,84° N, 167,47° E | `io-plain` | Inventado | Galileo C0539931900R, 10 x 14 m por píxel |
| Europa | 16,77° S, 162,96° E | `yelland` | Medido por el USGS, un punto cada 62 m | Mosaicos de Galileo, 12 y 25 m por píxel |
| Ganímedes | 15,64° S, 50,22° E | `harpagia` | Calculado aquí con una foto | Galileo C0552443500R, 16 m por píxel |
| Calisto | 14,33° N, 220,31° E | `asgard` | Calculado aquí con una foto | Galileo C0605145365R, unos 10 m por píxel |
| Encélado | 52,93° S, 325,45° E | `south-valley` | Medido cada 200 m y completado con una foto | Cassini N1637463361, 12 m por píxel |
| Titán | [10,573° S, 167,665° E](https://meetingorganizer.copernicus.org/EGU2015/EGU2015-162-2.pdf), donde aterrizó Huygens | `huygens` | Inventado | Ninguna |

- **Relieve a partir de una foto:** `scripts/photo-relief.mjs` busca las alturas cuyo brillo, con el Sol donde estaba, se parece más al de la foto. Supone que todo el suelo refleja igual, así que falla donde cambia el material. Nadie ha publicado ni revisado estos relieves. En Calisto, una sombra da unos 110 m para una colina; la [NASA](https://science.nasa.gov/photojournal/callisto-close-up-with-jagged-hills/) habla de 80 a 100 m
- **Posición de las fotos:** `scripts/spacecraft-photo.mjs` la calcula con la etiqueta de cada imagen, del [archivo PDS](https://opus.pds-rings.seti.org/opus/). La de Cassini se encajó con el relieve medido (correlación de 0,56) y se movió 1 060 m
- **Relieve de Europa:** [modelos del USGS](https://stac.astrogeology.usgs.gov/api/collections/galileo_usgs_photogrammetrically_controlled_dtms), CC0. Llega a entre 3 y 9 km; más allá es inventado
- **Relieve de Encélado:** [mapa global de 200 m](https://astrogeology.usgs.gov/search/map/enceladus-cassini-global-dem-200m-schenk), de Schenk y McKinnon (2024). El sitio está en las fracturas del sur, no en una «raya de tigre»: las fotos de esa zona no encajaban con el relieve
- **Ío y Titán:** el relieve se inventó siguiendo lo publicado: [ficha de la NASA](https://science.nasa.gov/photojournal/very-high-resolution-view-of-ios-surface/) en Ío y [Soderblom y otros (2007)](https://pubs.usgs.gov/publication/70031552) en Titán. El relieve medido de la zona de Huygens está en el archivo de la ESA, que pide una cuenta, y no se usó. Su foto del suelo tampoco: no está claro que se pueda reutilizar
- **Suelo cercano:** `scripts/invented-ground.mjs` dibuja las texturas sin fotos. Son inventadas en las seis lunas, igual que las piedras. En las lunas heladas, `pattern: 'ice'` pone la capa `rock` (hielo limpio) donde la foto es clara o hay pendiente
- **Colores:** ilustrativos. Las fotos son en blanco y negro, y la luz es mucho más fuerte que la real

### Lunas de Marte, lunas medianas, Tritón, Plutón y Caronte

Quince lugares con los mismos guiones. Sin nombres, los preparan todos. Cada relieve tarda de uno a tres minutos, y cada juego de texturas, casi uno:

```sh
node scripts/download-small-worlds.mjs [phobos ...]         # unos 482 MB, en data-originals (git la ignora)
node scripts/prepare-small-worlds-surface.mjs [phobos ...]  # relieve, fotos y mapa de piedras
node scripts/prepare-small-worlds-ground.mjs [phobos|all]   # texturas del suelo cercano
```

Los datos quedan en `src/assets/<astro>-ground`. Coordenadas de latitud y longitud este:

| Astro | Lugar | Relieve | Foto o mapa |
| --- | --- | --- | --- |
| Fobos | 3° N, 287,5° E, borde de Stickney | [Forma medida](https://sbn.psi.edu/pds/resource/phobosshape.html), un punto cada 30 m | [Mosaico de Viking](https://astrogeology.usgs.gov/search/map/phobos_viking_global_mosaic_5m), 5 m por píxel |
| Deimos | 8° N, 318° E | [Forma medida](https://naif.jpl.nasa.gov/pub/naif/MEX/kernels/dsk/) cada 5° (500 m); los cráteres son inventados | El mapa de su ficha |
| Mimas | 21,471° S, 278,845° E | [Forma medida](https://sbn.psi.edu/pds/resource/mimasshape.html) cada 500 m, completada con la foto | Cassini [N1644777693](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1644777693), 94 m |
| Tetis | 49,473° N, 327,062° E | Calculado aquí con la foto | Cassini [N1825947970](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1825947970), 54 m |
| Dione | 10,447° S, 120,361° E | Calculado aquí con la foto | Cassini [N1507745522](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1507745522), 29 m |
| Rea | 3,574° N, 303,238° E | Calculado aquí con la foto | Cassini [N1567129584](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1567129584), 43 m |
| Jápeto | 0,312° N, 192,222° E | Calculado aquí con la foto | Cassini [N1568127025](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=co-iss-n1568127025), 14 m |
| Miranda | 42,4° S, 322,8° E, Argier Rupes | Calculado aquí con la foto | Voyager 2 [C2684629](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684629), 280 m |
| Ariel | 27,6° S, 347,5° E, Korrigan Chasma | Inventado | Voyager 2 [C2684539](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684539), 1,2 km |
| Umbriel | 7,9° S, 273,6° E, Wunda | Inventado | Voyager 2 [C2684004](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684004), 5 km |
| Titania | 33,3° S, 335° E, Messina Chasmata | Inventado | Voyager 2 [C2684315](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2684315), 3,4 km |
| Oberón | 46,1° S, 44,4° E, Hamlet | Inventado | Voyager 2 [C2683629](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-u-c2683629), 6 km |
| Tritón | 12,85° N, 0,98° E | Calculado aquí con la foto, con ondulaciones inventadas de hasta unos 3 km | Voyager 2 [C1139623](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=vg-iss-2-n-c1139623), 430 m |
| Plutón | 9,24° N, 182,685° E, Sputnik Planitia | Calculado aquí con la foto | New Horizons [lor_0299179724](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=nh-lorri-lor_0299179724), 83 m |
| Caronte | 3,553° N, 1,541° E, Vulcan Planitia | [Medido por el USGS](https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_dem_300m) cada 300 m, completado con la foto | New Horizons [lor_0299180418](https://opus.pds-rings.seti.org/opus/#/view=detail&detail=nh-lorri-lor_0299180418), 157 m |

- **Fidelidad:** «Parcial» en Fobos, Deimos, Tetis, Dione, Rea y Jápeto. En los demás es «Recreado»: lo que se tiene cerca es todo inventado
- **Fobos y Deimos:** son tan pequeños que el suelo se mide desde un plano apoyado en el sitio (`scripts/shape-model.mjs`), y la vertical es la del suelo, no la de una esfera (`up` en `terrain.json`). La gravedad es la media de su ficha
- **Posición de las fotos:** OPUS no da el giro de la cámara. En las de Cassini se halló con los límites de latitud, longitud y luz de cada foto, y se eligió el que pone la luz del lado correcto de los cráteres. En las de Voyager se ajustó el disco de la luna, y se comprobó con los [nombres de la UAI](https://planetarynames.wr.usgs.gov/). Las dos fotos de Miranda coinciden entre sí con una correlación de 0,97. En Tritón es aproximada: uno o dos grados
- **Fotos movidas:** se buscó dónde encajaban las sombras con el relieve medido. La de Mimas se movió 5,8 km (correlación de 0,44) y la de Caronte, 26,6 km (0,28; el segundo mejor sitio da 0,10)
- **Plutón:** el relieve del USGS solo da ruido en esa llanura, así que no se usa
- **Descargado y sin usar:** las fotos de Deimos de las Viking, otras de Tetis, Rea, Jápeto y Tritón, y el relieve de Plutón. La segunda de Miranda solo sirvió para orientar la primera
- **Aire de Tritón y Plutón:** muy tenue y con [algo de bruma](https://arxiv.org/abs/2411.12031). No se dibuja: cuánto se vería desde el suelo está pendiente de verificar
- **Colores:** ilustrativos, como en las demás lunas
- **Cielo:** Júpiter solo se ve desde Ganímedes, como un borde fino, y Saturno, desde Encélado. Los otros sitios de las lunas de Júpiter están en la cara opuesta. Los anillos de Saturno no se dibujan: desde Encélado se ven de canto

## Descender a las atmósferas

Júpiter, Saturno, Urano y Neptuno no tienen suelo. En lugar de superficie tienen una página `/<planeta>/descent/` (también en `/fr/` y `/en/`) y un botón en su ficha. El Sol tiene un viaje al centro desde la fotosfera en `/sun/centre/`. El código está en `src/descent`, y los textos comunes, en `src/i18n/descent.ts`.

**Añadir un planeta** es escribir un archivo en `src/descent/planets`, como `jupiter.ts`, y nombrarlo en `load.ts`. El tipo `Planet`, en `planet.ts`, explica cada campo; `deep` es el viaje al centro. `descent.test.ts` comprueba todos.

```sh
node scripts/download-descents.mjs  # menos de 6 MB, en data-originals (git la ignora)
node scripts/prepare-descents.mjs   # un profile.json por planeta, en src/assets/<planeta>-descent
```

- **Modo Exploración:** se sube, se baja y se para, entre 50 m/s y 10 km/s. Las velocidades son elegidas
- **Modo Realista:** una sonda como la de Galileo cae con la gravedad del sitio y la resistencia del aire (`src/descent/motion.ts`). Su masa entre superficie de frenado, 21,5 kg/m², es la mediana de lo que sale de las velocidades y densidades que midió Galileo. Con ella, la bajada de 1 a 21,9 bar tarda lo que tardó la sonda, con menos de un 5 % de diferencia; hay un test. El tiempo se puede acelerar 10 o 60 veces
- **Fidelidad:** «Parcial» en los cuatro. El panel dice en cada momento si las cifras son «Medido», «Modelo científico» o «Hipótesis», con su fuente, y la regla de alturas raya lo modelado
- **Nubes:** las alturas siguen modelos publicados; el aspecto, el grosor, los colores y la luz son inventados. Se dibujan sin imágenes, con un patrón que crea el navegador (`cloud-noise.ts` y `sky.ts`)

| Planeta | Medido | Nubes, en bar |
| --- | --- | --- |
| Júpiter | [Sonda Galileo](https://pds-atmospheres.nmsu.edu/PDS/data/gp_0001/), 6° N, hasta 22 bar. Es una curva ajustada a las lecturas | [Atreya (2003)](https://public.websites.umich.edu/~atreya/Proceds/2003_Composition_Clouds.pdf): 0,45–0,84, 1,5–2,6 y 4–7,2 |
| Saturno | Cassini, [atmósfera de referencia de Fletcher y otros (2023)](https://doi.org/10.5281/zenodo.10103328), CC BY 4.0. Media entre 30° S y 30° N, y de todas las latitudes por encima de 0,05 bar. Hasta 0,8 bar | Atreya (2003) y [Fletcher y otros (2015)](https://arxiv.org/abs/1510.05690): 1–1,8, 3,8–5,7 y 12–20 |
| Urano | [Voyager 2](https://atmos.nmsu.edu/planetary_datasets/uranus_temppres.html), 2–6° S, hasta 2,3 bar | [Irwin y otros (2022)](https://arxiv.org/abs/2201.04516): 1–2 y 4–7 |
| Neptuno | [Voyager 2](https://atmos.nmsu.edu/planetary_datasets/neptune_temppres.html), 60° N, hasta 6,3 bar | Irwin y otros (2022): 0,16–0,25, 1–2 y 4–7 |

- **De ahí a 20 bar:** cálculo propio, sin revisar por nadie. La temperatura sube con la presión al ritmo que midió Galileo en Júpiter a esa temperatura, y la altitud sale del peso del gas. Supone que la composición no cambia
- **Gravedad:** en Saturno (8,91 m/s²) y Urano (8,62) sale de las altitudes de la tabla. En Neptuno la tabla no trae altitudes, y se calculan con la gravedad de la ficha
- **Cambios en los datos:** en la tabla de Galileo, la fila de 0,514 bar trae la densidad a cero, y se usa el punto medio de sus vecinas. Entre 0,35 y 0,47 bar no hay datos y se unen los dos tramos
- **Lo que encontró Galileo:** cayó en una zona seca y solo vio [velos muy finos](https://ntrs.nasa.gov/citations/19980019300). Las nubes dibujadas son las que se esperan en otros sitios
- **Licencia:** las tablas de Galileo son de dominio público en Estados Unidos, según las fichas de la NASA ([atmósfera](https://data.nasa.gov/dataset/galileo-probe-asi-raw-data-set) y [viento](https://data.nasa.gov/dataset/galileo-probe-doppler-wind-experiment-data-v1-0)). La atmósfera de Saturno es CC BY 4.0. Las tablas de la Voyager 2 de Urano y Neptuno no indican ninguna; se cita a los autores
- **Descargado y sin usar en la web:** el perfil de Júpiter de las Voyager, las tablas del nefelómetro de Galileo y las fotos PIA24298, PIA21617 y PIA00058, que solo sirvieron para orientar formas y colores
- **No se dibuja:** los anillos, ni el movimiento de las nubes con el viento

### Hasta el centro

El modo Exploración sigue hasta el centro, con las capas de la ficha. El Realista termina donde acaba el perfil de la atmósfera y ofrece seguir. Los planetas rocosos, Plutón y los satélites empiezan en la superficie. La ruta es `/<astro>/centre/`, por ejemplo `/pluto/centre/`.

En los demás cuerpos sólidos aparte de la Tierra, `src/descent/planets/rocky.ts` usa las capas y fuentes de cada ficha. La última capa llega hasta el radio medio. La presión se interpola linealmente entre los límites con datos, sin extrapolar. La densidad es la media de la capa y la temperatura se indica en sus límites cuando se conoce. El distintivo «Hipótesis» señala espesores de confianza baja o estados de la materia desconocidos. Las notas de cada astro explican qué alternativas quedan fuera del dibujo.

El viaje solar recorre la zona convectiva, la zona radiativa y el núcleo de fusión. Usa el [modelo solar B23 / SF-III](https://doi.org/10.5281/zenodo.10822316) de Herrera y Serenelli (2023), CC BY 4.0, con la composición MB22p, la más reciente de las seis que ofrece. Para regenerarla, descarga `SolarModels_ICE2023_v1.2.zip`, guarda `SolarModels/struct+nu_SF3_MB22p.dat` en `data-originals/sun-centre` y ejecuta `node scripts/prepare-sun.mjs`. Se guardan todos los puntos del 4 % exterior del radio, uno de cada cinco más abajo y el centro. El primer paso de la tabla es de 348 km: en ese tramo los valores se interpolan. Los límites de la ficha son aproximados. La animación de las células convectivas se atenúa en la transición a la zona radiativa.

Las tablas del interior de la Tierra y de los gigantes salen de `prepare-descents.mjs` y están en `interior.json`:

| Astro | Presión y densidad | Temperatura | Límites de las capas |
| --- | --- | --- | --- |
| Júpiter | Modelo de referencia de [Militzer y Hubbard (2024)](https://doi.org/10.5281/zenodo.10471389), CC BY 4.0 | De la misma tabla | Espesores de la ficha |
| Saturno | Valor central de 800 perfiles de [Movshovitz y otros (2020)](https://doi.org/10.7291/D1P07G), CC BY 4.0 | Límites de cada capa, de la ficha | Espesores de la ficha |
| Urano y Neptuno | [Militzer (2024)](https://doi.org/10.5281/zenodo.13937364), CC BY 4.0 | Límites de cada capa, de la ficha | Saltos de densidad de la tabla |
| Tierra | PREM, tabla A-1 de [Anderson (1989)](https://resolver.caltech.edu/CaltechBOOK:1989.001), copiada a mano en `scripts/prem.mjs` | Límites de cada capa, de la ficha | PREM, salvo la corteza, de la ficha |

- **Comprobaciones:** el script para si el cálculo de Saturno no reproduce el ejemplo de sus autores, o si la presión del PREM no sale del peso de lo que hay encima
- **Unión con la atmósfera:** la profundidad se corrige unos kilómetros (Júpiter 5, Saturno 28, Urano 15, Neptuno 3). Ahí, la densidad del modelo y la del perfil difieren en menos de un 1, 1, 8 y 3 %
- **Centro:** las tablas de los gigantes acaban en una esfera uniforme, y se repiten sus últimos valores: 3408 km en Júpiter, 57 en Saturno y unos 200 en Urano y Neptuno
- **Lo que falta:** donde la tabla no da un valor es `null`. El panel escribe lo que se sabe de la capa entera, o «Pendiente de verificar»
- **Desacuerdo:** en el borde del núcleo de Saturno, la ficha da 100 GPa y esta tabla, 170. El panel lo cuenta
- **Certeza:** «Medido» hasta donde llegan las sondas. «Hipótesis» en nuestro cálculo hasta 20 bar, en las capas de las que prescinden algunos modelos y dentro de `disputedCore`. «Modelo científico» en lo demás
- **Aviso:** al pasar de donde acaba el perfil o, en la Tierra, de los 12 262 m del [pozo de Kola](https://skb.se/publikation/21179/R-04-09.pdf) (`reached`)
- **Aceleración:** hasta ×1000 sobre la velocidad elegida, y hasta ×100 en la Tierra (`accelerationsFor`). El factor crece al alejarse del comienzo y baja al acercarse a él o al centro (`factorAt`)
- **Aspecto:** inventado. Usa los colores y los materiales del corte de la ficha (`inside.ts` y `cutaway.ts`). La roca y el metal sólido son la pared de un pozo. La anchura de los pasos graduales es ilustrativa

**Añadir otro astro rocoso** es escribir un archivo en `src/descent/planets` como `earth.ts`, con su tabla, y nombrarlo en `ROCKY_FILES`, en `load.ts`. La página y el botón de la ficha salen solos. Si usa un material nuevo, hay que añadirlo a `MATERIAL_CODE`, en `inside.ts`. `journey.test.ts` comprueba todos. Las dos páginas comparten `src/components/DescentPage.astro`.

## Inclinación del eje

Cada astro se dibuja con la inclinación `axialTilt` de su ficha, medida desde la perpendicular a su órbita (en el Sol, a la de la Tierra). Si pasa de 90°, como en Venus, Urano y Plutón, gira al revés. En Venus y Urano, el norte de los mapas es el polo opuesto al de giro; en Plutón, como en todos los planetas enanos, es el propio polo de giro, así que apunta hacia abajo (`northIsSpinPole` en `src/scene/looks.ts`). El lado hacia el que se inclina es una elección: en la realidad depende del momento de la órbita. La velocidad de giro es ilustrativa. Si la inclinación está pendiente de verificar, el eje se dibuja recto y la web lo indica.

Tritón da vueltas a Neptuno al revés que las demás lunas grandes. El norte de sus mapas es el polo opuesto al de giro, así que visto desde ahí gira al revés (`retrogradeOrbit`).

Las lunas de Urano giran tumbadas con él y su polo de giro es el sur de los mapas (`southIsSpinPole`). En su página, el sur está arriba; junto al planeta, el norte de sus mapas está del mismo lado que el de Urano.

## Satélites junto a su planeta

El interruptor «Mostrar satélites» los coloca donde están ese día respecto al eje y a la órbita de su planeta. Desde ahí avanzan acelerados: el más rápido de cada planeta da una vuelta en 20 segundos y los demás van en proporción. La aceleración es distinta en cada planeta. Si el sistema pide menos movimiento, empiezan en pausa. La dirección de la luz y el giro del planeta son ilustrativos: no sirven para saber la fase de la Luna.

Las dos escalas se calculan en `src/scene/scales.ts`:

- **Visual:** comprime las distancias con un logaritmo, a partir del borde del planeta o de sus anillos, y agranda los satélites. Conserva el orden de distancia y de tamaño.
- **Real:** radios y distancias en la misma proporción que el planeta. Si un satélite mide menos de 1,5 píxeles de radio, lo señala un punto de tamaño fijo.

`node scripts/fit-orbits.mjs [satélites...]` genera `src/scene/moon-orbits.json` en un par de minutos, o menos si se indican solo algunos. Ajusta una elipse que gira despacio a las posiciones de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) entre 2025 y 2044, con los polos de los planetas de [NAIF](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc). En esos años, el error máximo de dirección es de 9,2° en Mimas (su resonancia con Tetis no cabe en una elipse), 2,4° en la Luna, 1,8° en Miranda y menos de 0,7° en los demás. Fuera de ese intervalo no se ha comprobado.

Para añadir un satélite: sus datos en `src/data`, su lugar en `MOONS` de `src/data/index.ts`, su aspecto, sus textos y su entrada en ese script, que hay que volver a ejecutar. Si le falta un dato verificado, no se dibuja.

## Datos

No se escriben cifras de memoria. Un valor sin comprobar es `null` y la web muestra "Pendiente de verificar".

| Campo | Contenido |
| --- | --- |
| `value` | Número, o `null` si está pendiente |
| `unit` | Unidad; siempre obligatoria. `1` si la magnitud no tiene, como la excentricidad |
| `uncertainty` | Margen de error (±) en la misma unidad; `null` si la fuente no lo indica |
| `source`, `url` | Nombre y enlace de la fuente |
| `date` | Día en que se comprobó el valor en la fuente (`AAAA-MM-DD`) |
| `confidence` | `high`: tabla técnica oficial. `medium`: cifra redondeada de una página divulgativa o estimación de un estudio científico. `low`: estimación o fuentes que no coinciden |
| `calculated` | Opcional. `true` si la cifra se ha calculado con datos de la fuente; la web lo indica |

Si hay valor, la fuente, la URL, la fecha y la confianza son obligatorias. Si el valor es `null`, todos los campos salvo `unit` también deben serlo. Un dato incorrecto detiene la compilación.

Los satélites tienen además `orbit`, con la excentricidad y la inclinación de los [elementos medios de JPL](https://ssd.jpl.nasa.gov/sats/elem/). La tabla los da redondeados: una excentricidad de 0 significa menos de 0,0005. `referencePlane` indica desde qué plano se mide la inclinación, que no es el mismo en todos.

### Cifras calculadas

Los cálculos están en `src/data/calculated.test.ts`, que comprueba las cifras de los JSON.

**Sol.** El radio del núcleo es el que da NASA Science; otras fuentes llegan a un cuarto del radio solar. La base de la zona convectiva (0,7133 radios solares) es de [Basu y Antia (2004)](https://doi.org/10.1086/421110). Las densidades salen de la masa de cada capa en el [modelo solar B23](https://doi.org/10.5281/zenodo.10822316) (Herrera y Serenelli, 2023), con dos cifras significativas. La distancia al centro de la galaxia son los 8275 pársecs de la [colaboración GRAVITY (2021)](https://doi.org/10.1051/0004-6361/202040208) pasados a kilómetros.

**Tierra.** La densidad media del manto y de los núcleos es masa ÷ volumen, con las masas y los radios de JPL Horizons.

- Se redondean a la centena: las masas de las capas publicadas suman un 0,5 % más que la masa total.
- Para el manto se descuenta el volumen de la corteza, estimado con sus espesores medios (41,1 km en los continentes, según el USGS, y 5 km bajo el océano, según la NASA). Apenas influye.
- La de la corteza no se calcula, porque depende casi por completo de ese espesor aproximado. Se usa la media de la corteza continental que publica el USGS.

**Corte detallado.** Consultado el 2026-12-29.

- Sol: temperatura, presión y composición del [modelo solar B23](https://doi.org/10.5281/zenodo.10822316), con tres cifras, en los límites de las capas. La anchura del paso a la zona radiativa es la de la tacoclina, 0,039 ± 0,013 radios solares ([Charbonneau et al., 1999](https://doi.org/10.1086/308050)); otros estudios dan menos.
- Júpiter: el mismo perfil de Militzer y Hubbard (2024) que los espesores.
- Tierra: presiones del modelo PREM, tomadas de la tabla de [Rodríguez-Mozos y Moya (2022)](https://arxiv.org/abs/2203.01065); la de la base de la corteza es su peso (espesor × densidad × gravedad). Las temperaturas del manto son de [Katsura (2022)](https://doi.org/10.1029/2021JB023562), a 50 y 2800 km, y las del núcleo, los puntos medios de [Fischer (2016)](https://doi.org/10.1002/9781118992487.ch1). La del centro es la que da la NASA, 5400 °C, pasada a kelvin. La de la base de la corteza queda pendiente: solo se han encontrado estimaciones de algunas regiones.
- Mercurio: presiones del modelo de [Margot et al. (2018)](https://arxiv.org/abs/1806.02024); la de la base de la corteza es su peso, con la densidad media de ese estudio (2903 kg/m³). La temperatura de la base del manto es el punto medio de los 1600–1900 K que cita. La presión en la superficie es un máximo.
- Venus: puntos medios de los intervalos que citan [Shah et al. (2022)](https://arxiv.org/abs/2112.03225) (manto, 1600–1800 K; centro, 3290–5710 K y 271–299 GPa) y [Del Genio et al. (2020)](https://arxiv.org/abs/1807.04776) (límite del núcleo, 103–127 GPa). No se sabe si el núcleo es líquido.
- Marte: límite del núcleo, puntos medios de 18–19 GPa y 1900–2000 K, citados por [Huang et al. (2022)](https://doi.org/10.1073/pnas.2204474119). La presión del centro se calcula suponiendo un núcleo de densidad uniforme.
- Saturno: la presión del límite es el inicio de la zona de transición de [Mankovich y Fuller (2021)](https://arxiv.org/abs/2104.13385), «P ≈ 1 a 10 Mbar», y la temperatura, la que da [Fortney et al. (2023)](https://arxiv.org/abs/2304.09215) para 1–2 Mbar. Son aproximadas. Las del centro quedan pendientes.
- Urano y Neptuno: presiones y temperaturas de la figura 5 de [Militzer (2024)](https://doi.org/10.1073/pnas.2403981121), leídas en la [versión del autor](https://militzer.berkeley.edu/papers/manuscript_33.pdf). Es el mismo modelo que los espesores. Los porcentajes se calculan con sus proporciones de átomos. [Otro trabajo suyo de 2025](https://arxiv.org/abs/2508.16754) da interiores entre un 15 y un 30 % más fríos.
- Lunas y Plutón: las presiones son el peso de las capas de encima, con los espesores y densidades de la ficha y dos cifras. Donde la fuente no da la densidad se usa la de la tabla 2 de [Bagheri et al. (2022)](https://arxiv.org/abs/2109.13206): 920 kg/m³ para el hielo y 1000 para el agua. En Encélado y Dione son 925 y 1020, de [Beuthe et al. (2016)](https://arxiv.org/abs/1610.00548). La del hielo de alta presión de Ganímedes y Titán y la del núcleo de Tritón son las que faltan para llegar a la masa total. Arriba se toma 0 si casi no hay atmósfera.
  - Comprobación: el cálculo da 84 MPa bajo el hielo de Tritón y 44 en Ariel; los estudios, 85 y unos 45. Las presiones centrales de las lunas de Urano de [Castillo-Rogez et al. (2023)](https://doi.org/10.1029/2022JE007432) son la mitad (111 y 238 MPa) porque equivalen a una esfera sin capas.
  - Luna: la presión (4,5 ± 0,5 GPa) y la temperatura (unos 1700 K) del núcleo son las que cita [Takeshita et al. (2026)](https://arxiv.org/abs/2604.12222).
  - Ío: la temperatura bajo la litosfera es la del origen de las lavas, unos 1300 °C, según [un resumen de la AGU](https://ui.adsabs.harvard.edu/abs/2008AGUFM.P43A1388K/abstract).
  - Europa, Ganímedes y Titán: temperatura bajo el hielo del mismo modelo de [Vance et al. (2018)](https://arxiv.org/abs/1705.03999) que los espesores. La de Encélado es el punto medio de los ocho modelos de ese estudio. La superficie de Europa es la media de [Ashkenazy (2019)](https://arxiv.org/abs/1608.07372).
  - Titán: superficie medida por la sonda Huygens ([Fulchignoni et al., 2005](https://doi.org/10.1038/nature04314)).
  - Plutón y Caronte: la temperatura del centro es la que calcula Bagheri tras 4500 millones de años.
  - Las demás superficies son de la NASA o del estudio de las capas. Si dan un intervalo, se usa el punto medio. Quedan pendientes las de Deimos, Ío, Mimas y Jápeto.
- Superficies de los planetas y nivel de 1 bar: [fichas de la NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).

**Marte.** Los estudios de InSight dan intervalos: se usa el punto medio, con la mitad del ancho como margen. El espesor del manto es el radio medio menos la corteza y el núcleo. No hay consenso sobre el núcleo: [otro estudio](https://doi.org/10.1038/s41586-023-06586-4) da 1675 ± 30 km, y [uno de 2025](https://doi.org/10.1038/s41586-025-09361-9) detecta un núcleo interno sólido de 613 ± 67 km.

**Luna.** La corteza es el punto medio del intervalo de la misión GRAIL (34–43 km). El espesor del manto es el radio medio menos la corteza y el núcleo.

**Mercurio.** El espesor del manto es el radio medio menos la corteza y el núcleo. La densidad del manto es la que publica el estudio para el manto y la corteza juntos. NASA Science da un radio del núcleo algo mayor, unos 2074 km.

**Venus.** La corteza es el punto medio del intervalo publicado (8–25 km). El espesor del manto es el radio medio menos la corteza y el núcleo. El radio del núcleo y la densidad del manto salen de un modelo de dos capas que da por supuesta la densidad del núcleo, así que su confianza es baja. La NASA publica el periodo de rotación en negativo (−5832,6 h) porque Venus gira al revés; la ficha lo da en positivo y lo explica en el nombre.

**Júpiter.** Los espesores y las densidades de las capas se calculan con el [perfil numérico](https://doi.org/10.5281/zenodo.10471389) del modelo de referencia de Militzer y Hubbard (2024), y se redondean a 100 km y 10 kg/m³. Los límites son las presiones de su tabla 1, donde cambia la composición; las etiquetas de su figura 1 difieren un poco. Su confianza es baja porque otros modelos también encajan con los datos. La gravedad es la media de NSSDCA (25,92 m/s²); JPL da 24,79 m/s² porque usa el radio ecuatorial.

**Lunas de Júpiter.** La gravedad es GM ÷ radio², con los datos de JPL. Como giran una vez por órbita, el periodo de rotación es el orbital de NSSDCA pasado a horas. La inclinación del eje no se ha medido: es el punto medio de los intervalos teóricos de [Baland et al. (2012)](https://arxiv.org/abs/1205.3628); en Ganímedes y Calisto son los del caso sin océano. Todas las capas tienen confianza baja, porque salen de modelos:

- Ío: [Paris et al. (2026)](https://arxiv.org/abs/2603.19095). El manto es lo que queda entre la litosfera y el núcleo.
- Europa y Ganímedes: [Vance et al. (2018)](https://doi.org/10.1002/2017JE005341), tablas 6 y 5, con agua pura y la capa de hielo más gruesa. El hielo de alta presión de Ganímedes suma los hielos V y VI, y la densidad de su núcleo sale de la fórmula de la tabla 4. El estudio no publica la densidad media del hielo ni la del océano: quedan pendientes.
- Calisto: puntos medios de los intervalos de [Kuskov y Kronrod (2005)](https://doi.org/10.1016/j.icarus.2005.04.014). Las tablas de Vance et al. no se usan porque suman más masa que la de Calisto. No se dibuja el posible núcleo de roca y hierro, del que solo se da un tamaño máximo.

**Lunas de Marte y de Urano.** El periodo orbital se calcula con las posiciones de JPL Horizons, porque la tabla de JPL no siempre da el periodo respecto a las estrellas. En Urano coincide con ella. El periodo de rotación es el orbital pasado a horas. La masa es el GM de JPL ÷ G (constante CODATA), y la gravedad, GM ÷ radio². No se usan las masas de NSSDCA, que difieren hasta un 7 % (Oberón) de las de JPL, de donde salen también el radio y la densidad.

La inclinación del eje no se ha medido. En Fobos es la media teórica de [Rambaux et al. (2012)](https://doi.org/10.1051/0004-6361/201219710), 3,6 segundos de arco. En las de Urano es el punto medio de los dos casos sin océano de la tabla 7 de [Baland et al. (2024)](https://arxiv.org/abs/2411.07788). Para Deimos no se ha encontrado ninguna cifra: queda pendiente.

Todas las capas tienen confianza baja:

- Fobos, Deimos y Miranda: se dibujan sin dividir, con el radio y la densidad de JPL. Los huecos de Fobos y Deimos son de [Murchie et al. (2013)](https://ntrs.nasa.gov/citations/20130010070).
- Ariel, Umbriel, Titania y Oberón: modelo 1, con océano, de la tabla 3 de [Castillo-Rogez et al. (2023)](https://doi.org/10.1029/2022JE007432). El radio del núcleo es lo que queda. Su densidad se calcula con la densidad media de la luna y los 1000 kg/m³ que el estudio supone para el hielo y el agua juntos, y se redondea a la centena. Las densidades del hielo y del océano por separado quedan pendientes.

**Saturno.** El radio del núcleo diluido (0,59 ± 0,01 radios de Saturno) y su masa (55,1 masas terrestres) son de Mankovich y Fuller (2021); los espesores y las densidades se calculan con ellos. Su confianza es baja: los autores avisan de que el margen real es mayor, y otros modelos usan un núcleo compacto. El periodo de rotación de NSSDCA y JPL (10,656 h) tampoco es definitivo: el que ese estudio toma de las ondas de los anillos es de 10 h 33 min 38 s (10,56 h).

**Lunas de Saturno.** La gravedad y el periodo de rotación se calculan como en las de Júpiter. La masa de Mimas de NSSDCA es un 1 % mayor que la que sale del GM de JPL. No se han encontrado cifras publicadas de la inclinación de Tetis, Dione, Rea y Jápeto: quedan pendientes. La de Titán está medida, la de Encélado es teórica y la de Mimas es el punto medio de un intervalo teórico. Todas las capas tienen confianza baja:

- Mimas: puntos medios de la capa de hielo (20–30 km, [Lainey et al., 2024](https://doi.org/10.1038/s41586-023-06975-9)) y del radio del núcleo (82–181 km, [Neveu y Rhoden, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6662725/)). El océano es lo que queda y la densidad del núcleo sale de la fórmula de ese segundo estudio.
- Encélado y Dione: [Beuthe et al. (2016)](https://arxiv.org/abs/1610.00548).
- Titán: [Vance et al. (2018)](https://doi.org/10.1002/2017JE005341), tabla 8, con agua pura y la capa de hielo más gruesa. [Petricca et al. (2025)](https://doi.org/10.1038/s41586-025-09818-x) concluyen que no hay un océano global; la ficha lo explica.
- Tetis, Rea y Jápeto: se dibujan sin dividir, con el radio y la densidad de JPL, porque no se conocen sus capas o parecen poco separadas.

**Urano.** Los espesores y las densidades se calculan con el [perfil numérico](https://doi.org/10.5281/zenodo.13937364) del modelo de Militzer (2024), con los límites de su tabla 1, y se redondean a 100 km y 10 kg/m³. Su confianza es baja porque hay pocos datos y otros modelos también encajan. La NASA publica el periodo de rotación en negativo (−17,24 h), como el de Venus.

**Neptuno.** Se calcula igual que Urano, con el perfil del mismo estudio para Neptuno y los límites de su tabla 1. Su confianza también es baja.

**Plutón.** El espesor del manto de hielo (unos 300 km) es de Stern et al. (2018), y el radio del núcleo es lo que queda. La densidad del núcleo se calcula con la masa total, suponiendo que el manto es hielo de agua de 917 kg/m³. Todo tiene confianza baja: no hay medidas directas del interior.

**Tritón.** La gravedad y el periodo de rotación se calculan como en las lunas de Júpiter. La inclinación del eje no se ha medido nunca. Las capas son las del modelo de referencia de [He et al. (2026)](https://arxiv.org/abs/2608.29784), con confianza baja; no publica las densidades medias, que quedan pendientes.

**Caronte.** La densidad es la de [Nimmo et al. (2017)](https://arxiv.org/abs/1603.00821), porque la tabla de JPL repite en Caronte la de Plutón. Las capas son los puntos medios de los intervalos de [Bagheri et al. (2022)](https://arxiv.org/abs/2109.13206), con confianza baja. No se ha encontrado una medida de la inclinación del eje: queda pendiente.
