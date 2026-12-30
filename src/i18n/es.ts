import type { Translation } from './types';

export const es: Translation = {
  languageName: 'Español',
  description: 'Explora el sistema solar en 3D: planetas, lunas y superficies, con datos científicos y sus fuentes.',
  home: {
    title: 'Astrocosmia — explora el sistema solar en 3D',
    introduction: 'Explora el sistema solar en 3D: planetas, lunas y superficies, con datos científicos y sus fuentes.',
    introductionLabel: 'Presentación',
    startExploring: 'Empezar a explorar',
    closeIntroduction: 'Cerrar presentación',
  },
  author: {
    by: 'Creado por Lucas Gaitan',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    credits: 'Créditos y aviso legal',
  },
  chooseLanguage: 'Idioma',
  navigation: 'Astros del sistema solar',
  toggleNavigation: 'Mostrar u ocultar la lista de astros',
  dwarfPlanet: 'planeta enano',
  moons: 'Satélites',
  sceneHint: 'Arrastra en cualquier dirección para girar. Usa la rueda o pellizca para acercar.',
  sceneLoading: 'Preparando la vista 3D…',
  axisHint: 'La línea marca el eje de giro, con su inclinación real.',
  uprightAxisHint: 'La línea marca el eje de giro. Se dibuja recto porque su inclinación está pendiente de verificar.',
  sceneError: 'No se puede mostrar el modelo 3D. Comprueba que tu navegador tiene WebGL activado.',
  showInterior: 'Ver el interior',
  showMoons: 'Mostrar satélites',
  noMoons: 'No tiene satélites naturales conocidos.',
  moonsHint:
    'Los satélites parten de su posición de hoy y su movimiento está acelerado, en la misma proporción para todos. La dirección de la luz es ilustrativa. Toca o señala uno para ver su nombre.',
  moonList: 'Satélites visibles',
  openMoon: 'Abrir la ficha',
  scale: 'Escala',
  visualScale: 'Escala visual',
  realScale: 'Escala real',
  visualScaleNote: 'Tamaños y distancias adaptados',
  realScaleNote:
    'Tamaños y distancias en su proporción real. Un punto señala los satélites demasiado pequeños para verse.',
  pause: 'Pausar',
  resume: 'Reanudar',
  imagesTitle: 'Imágenes',
  unseenArea: 'Zona sin imágenes',
  approximateSurface: 'Detalle de superficie aproximado',
  approximateSurfaceNote: 'el grano más fino es inventado, porque el mapa no llega a ese detalle. Los cráteres sí son los del mapa.',
  pending: 'Pendiente de verificar',
  uncertaintyUnknown: 'margen de error no indicado',
  calculated: 'Calculado: no es una cifra publicada por la fuente',
  calculatedFrom: 'Datos de partida',
  source: 'Fuente',
  checkedOn: 'Comprobado el',
  confidenceLabel: 'Confianza',
  confidence: { high: 'alta', medium: 'media', low: 'baja' },
  properties: {
    meanRadius: 'Radio medio',
    mass: 'Masa',
    meanDensity: 'Densidad media',
    surfaceGravity: 'Gravedad en la superficie',
    rotationPeriod: 'Periodo de rotación (respecto a las estrellas)',
    orbitalPeriod: 'Periodo orbital (respecto a las estrellas)',
    orbitalDistance: 'Distancia media al Sol',
    axialTilt: 'Inclinación del eje',
  },
  eccentricity: 'Excentricidad de la órbita',
  inclination: {
    ecliptic: 'Inclinación de la órbita respecto a la órbita de la Tierra',
    equator: 'Inclinación de la órbita respecto al ecuador del planeta',
    laplace: 'Inclinación de la órbita respecto a su plano de Laplace (el plano medio alrededor del que oscila)',
  },
  layersTitle: 'Capas internas',
  layers: {
    convectionZone: 'Zona convectiva',
    radiativeZone: 'Zona radiativa',
    fusionCore: 'Núcleo',
    iceShell: 'Capa exterior de hielo',
    ocean: 'Océano de agua líquida',
    highPressureIce: 'Hielo de alta presión',
    lithosphere: 'Litosfera',
    crust: 'Corteza',
    mantle: 'Manto',
    core: 'Núcleo',
    outerCore: 'Núcleo externo',
    innerCore: 'Núcleo interno',
    molecularHydrogen: 'Hidrógeno molecular',
    heliumRain: 'Lluvia de helio',
    metallicHydrogen: 'Hidrógeno metálico',
    coreTransition: 'Transición al núcleo',
    envelope: 'Envoltura de hidrógeno y helio',
    diluteCore: 'Núcleo diluido',
    waterLayer: 'Agua e hidrógeno',
    carbonLayer: 'Carbono, nitrógeno e hidrógeno',
    iceMantle: 'Manto de hielo de agua',
    rockyCore: 'Núcleo rocoso',
    iceRockMix: 'Mezcla de roca y hielo',
    iceInterior: 'Hielo de agua, quizá con algo de roca',
    porousRock: 'Roca con muchos huecos',
  },
  layerProperties: { thickness: 'Espesor', meanDensity: 'Densidad media' },
  interior: {
    notice: 'Representación artística basada en datos científicos. Los colores no son reales.',
    estimated: 'Estructura estimada',
    hint: 'Señala o toca una capa para ver sus datos. Con un clic, se queda fija.',
    composition: 'Composición',
    state: 'Estado',
    temperature: 'Temperatura',
    pressure: 'Presión',
    depth: 'Profundidad',
    depthNote: 'Calculada con los espesores de la ficha',
    confidence: 'Nivel de confianza',
    top: 'Arriba',
    bottom: 'Abajo',
    byMass: 'en masa',
    edge: 'Límite superior',
    sharp: 'nítido',
    gradual: 'gradual',
    edgeWidth: 'unos',
    close: 'Cerrar',
    quality: 'Calidad',
    low: 'Baja',
    high: 'Alta',
    magnified: 'Vista ampliada',
    states: {
      plasma: 'Plasma: gas tan caliente que sus átomos pierden electrones',
      solid: 'Sólido',
      deformableSolid: 'Sólido caliente que se deforma muy despacio',
      partlyMolten: 'Sólido con un poco de magma entre los granos',
      liquid: 'Líquido',
      denseFluid: 'Fluido denso: el gas pasa a líquido poco a poco',
      metallicFluid: 'Fluido que conduce la electricidad como un metal',
      conductingFluid: 'Fluido caliente que conduce la electricidad',
      stableFluid: 'Fluido en capas estables, que casi no se mezclan',
    },
    substances: {
      hydrogen: 'hidrógeno',
      helium: 'helio',
      heavyElements: 'elementos más pesados',
      silicates: 'rocas de silicatos',
      ironMagnesiumSilicates: 'silicatos de hierro y magnesio',
      iron: 'hierro',
      nickel: 'níquel',
      lightElements: 'elementos más ligeros',
      sulfur: 'azufre',
      water: 'agua',
      carbon: 'carbono',
      nitrogen: 'nitrógeno',
      waterIce: 'hielo de agua',
      salts: 'sales',
      hydratedSilicates: 'rocas de silicatos con agua en sus minerales',
    },
  },
  bodies: {
    sun: {
      name: 'Sol',
      sceneLabel: 'Modelo 3D del Sol',
      scaleNote: 'Capas a escala. La atmósfera del Sol no se dibuja.',
      layersNote:
        'El Sol no tiene superficie sólida: lo que se ve es la fotosfera, una capa muy fina de gas. En el núcleo, el hidrógeno se convierte en helio y libera la energía que lo hace brillar. El borde del núcleo no es una línea exacta, y otras fuentes lo sitúan algo más afuera. Las densidades se calculan con un modelo del interior que se contrasta con las vibraciones del Sol.',
      properties: {
        surfaceGravity: 'Gravedad en el ecuador',
        rotationPeriod: 'Periodo de rotación a 16° de latitud (más corto en el ecuador y más largo en los polos)',
        orbitalPeriod: 'Periodo orbital alrededor del centro de la galaxia, en millones de años (Ma)',
        orbitalDistance: 'Distancia al centro de la galaxia',
        axialTilt: 'Inclinación del eje respecto a la órbita de la Tierra',
      },
      interiorNotes: {
        convectionZone: 'El plasma caliente sube y el frío baja. La temperatura de arriba es la de la fotosfera, la superficie visible.',
        radiativeZone: 'La energía la cruza en forma de luz, sin que el plasma suba y baje.',
        fusionCore: 'El hidrógeno se convierte en helio: por eso hay menos hidrógeno en el centro.',
      },
      layerProperties: { fusionCore: { thickness: 'Radio aproximado' } },
      imagesNote:
        'Es un mapa hecho con 28 fotos diarias de mayo de 2024, una época de mucha actividad: las manchas oscuras son zonas más frías y cambian en días o semanas. Las fotos llevan un naranja artificial; aquí el Sol se ve casi blanco, como a simple vista desde el espacio. El resplandor es ilustrativo y los polos están rellenados. No mires nunca al Sol sin protección.',
      unseenArea: 'los polos, que desde la Tierra se ven muy de lado. Se han rellenado con un tono liso.',
      images: { surface: 'Superficie: NASA/SDO y el equipo científico de HMI', licence: 'Condiciones de uso de las imágenes de SDO' },
    },
    mercury: {
      name: 'Mercurio',
      sceneLabel: 'Modelo 3D de Mercurio',
      scaleNote: 'Capas a escala. La corteza es la línea fina del borde.',
      interiorNotes: {
        crust: 'La temperatura de arriba es una media: al sol se superan los 400 °C y de noche hace muchísimo frío. Casi no hay atmósfera: la presión es, como mucho, la indicada.',
        mantle: 'Es roca sólida, no lava, y es muy fino para el tamaño del planeta.',
        core: 'Al menos por fuera es metal líquido en movimiento, que genera el campo magnético de Mercurio. El centro puede ser sólido.',
      },
      layersNote:
        'El núcleo ocupa la mayor parte del planeta. Hay indicios de que su centro es sólido, pero su tamaño se conoce mal y aquí no se dibuja.',
      layerProperties: {
        crust: { thickness: 'Espesor medio' },
        mantle: { meanDensity: 'Densidad media, corteza incluida' },
        core: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico de imágenes de satélite en blanco y negro, aclarado para que se vea mejor. Cerca del polo sur hay zonas oscuras, en sombra o sin datos. El relieve está exagerado para que se vea.',
      images: { surface: 'Superficie: sonda MESSENGER, NASA/JHUAPL/Carnegie Science/Arizona State University, Applied Coherent Technology y USGS', relief: 'Relieve: Becker et al. (2016), USGS' },
    },
    venus: {
      name: 'Venus',
      sceneLabel: 'Modelo 3D de Venus',
      scaleNote: 'Capas a escala. La corteza es la línea fina del borde.',
      interiorNotes: {
        crust: 'Es la superficie más caliente de todos los planetas, por el efecto invernadero de su atmósfera.',
        mantle: 'Es roca sólida, no lava. La temperatura de arriba es la de debajo de la parte rígida.',
        core: 'No se sabe si es líquido, sólido o ambas cosas. Se dibuja quieto porque Venus no genera un campo magnético propio.',
      },
      layersNote:
        'El interior de Venus se conoce muy mal: estas cifras salen de un modelo sencillo de dos capas. Otro estudio sitúa el radio del núcleo entre 2930 y 4350 km. Podría haber un núcleo interno sólido, que aquí no se dibuja.',
      properties: { rotationPeriod: 'Periodo de rotación (respecto a las estrellas), en sentido contrario al de la Tierra' },
      layerProperties: {
        crust: { thickness: 'Espesor medio' },
        mantle: { meanDensity: 'Densidad media según el modelo, corteza incluida' },
        core: { thickness: 'Radio aproximado', meanDensity: 'Densidad media supuesta en el modelo' },
      },
      imagesNote:
        'Así no se ve Venus desde el espacio: unas nubes espesas lo cubren por completo. Es un mapa hecho con radar, que las atraviesa, y sus colores son artificiales. Faltan datos en algunas zonas, sobre todo cerca de los polos. El relieve y la atmósfera están exagerados para que se vean.',
      unseenArea: 'algunas zonas, sobre todo cerca de los polos.',
      images: { surface: 'Superficie: radar de la sonda Magellan, NASA y USGS (dominio público)', relief: 'Relieve: altímetro de Magellan, Ford et al. (1997), USGS' },
    },
    earth: {
      name: 'Tierra',
      sceneLabel: 'Modelo 3D de la Tierra',
      scaleNote: 'Capas a escala. La corteza es la línea fina del borde.',
      interiorNotes: {
        crust: 'La temperatura de abajo cambia mucho de un lugar a otro.',
        mantle: 'Es roca sólida, no lava. Las temperaturas son las de 50 y 2800 km de profundidad, sin contar las placas, que son más frías. Más abajo sube deprisa hasta la del núcleo.',
        outerCore: 'Aquí se genera el campo magnético de la Tierra.',
        innerCore: 'Está sólido, aunque muy caliente, por la enorme presión.',
      },
      layerProperties: {
        crust: {
          thickness: 'Espesor medio en los continentes',
          meanDensity: 'Densidad media en los continentes',
        },
        innerCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Son mosaicos de imágenes de satélite, no una vista en directo. El relieve, la altura de las nubes y la atmósfera están exagerados para que se vean.',
      images: {
        surface: 'Superficie: Blue Marble, agosto de 2004 (NASA)',
        clouds: 'Nubes: Blue Marble, 2002 (NASA)',
        relief: 'Relieve: datos de GEBCO (NASA)',
        licence: 'Condiciones de uso de los contenidos de la NASA',
      },
    },
    moon: {
      name: 'Luna',
      sceneLabel: 'Modelo 3D de la Luna',
      scaleNote: 'Capas a escala. La corteza es la línea fina del borde.',
      interiorNotes: {
        crust: 'La temperatura de arriba es el punto medio entre el día y la noche en el ecuador, que son muy distintos. Casi no hay atmósfera.',
        mantle: 'Es roca sólida, no lava.',
        outerCore: 'Es metal líquido. Se dibuja quieto porque la Luna ya no tiene un campo magnético global como el de la Tierra.',
      },
      layersNote:
        'Entre el manto y el núcleo puede haber una capa parcialmente fundida, que aquí no se dibuja.',
      properties: { orbitalDistance: 'Distancia media a la Tierra' },
      layerProperties: {
        crust: { thickness: 'Espesor medio', meanDensity: 'Densidad media en las tierras altas' },
        innerCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico de imágenes de satélite con tonos naturales ajustados. Cerca de los polos, la imagen tiene menos detalle y no tiene color. El relieve está exagerado para que se vea.',
      images: {
        surface: 'Superficie: cámara de la sonda LRO, NASA',
        relief: 'Relieve: altímetro LOLA, NASA',
        licence: 'Condiciones de uso de los contenidos de la NASA',
      },
    },
    mars: {
      name: 'Marte',
      sceneLabel: 'Modelo 3D de Marte',
      scaleNote: 'Capas a escala. La corteza es la línea fina del borde.',
      interiorNotes: {
        crust: 'La temperatura de arriba es la media de la superficie.',
        mantle: 'Es roca sólida, no lava. Junto al núcleo podría estar en parte fundida.',
        core: 'Es metal líquido, quizá con un centro sólido. Se dibuja quieto porque Marte ya no genera un campo magnético global.',
      },
      layersNote:
        'El interior de Marte aún se investiga y los estudios no coinciden en el tamaño del núcleo. Uno de 2025 detecta además un núcleo interno sólido de unos 613 km de radio, que aquí no se dibuja.',
      layerProperties: {
        crust: { thickness: 'Espesor medio' },
        core: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico de imágenes de satélite coloreado artificialmente: los tonos son aproximados. El relieve y la atmósfera están exagerados para que se vean.',
      satellitesNote:
        'Fobos y Deimos se dibujan como esferas, aunque en realidad son irregulares. Los tonos son ilustrativos y en Deimos se ha rellenado una zona sin fotos.',
      images: { surface: 'Superficie: mosaico Viking, NASA Ames y USGS (dominio público)', relief: 'Relieve: altímetro MOLA, NASA' },
    },
    phobos: {
      name: 'Fobos',
      sceneLabel: 'Modelo 3D de Fobos',
      scaleNote: 'Se dibuja sin dividir. Su forma es la de un modelo hecho con fotos; las grietas y los huecos del interior son ilustrativos.',
      interiorNotes: {
        porousRock: 'La temperatura de arriba es el punto medio entre la más alta y la más baja medidas. La presión del centro es bajísima, porque es muy pequeño.',
      },
      layersNote:
        'Su interior no se conoce. Su densidad es baja para ser de roca, así que debe de tener muchos huecos: entre un 12 y un 20 % de su volumen, según este estudio, que lo describe como fracturado pero de una pieza.',
      properties: {
        surfaceGravity: 'Gravedad media en la superficie, como si fuera una esfera',
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Marte)',
        orbitalDistance: 'Distancia media a Marte',
        axialTilt: 'Inclinación media del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        porousRock: { thickness: 'Radio (toda la luna)' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos. El cráter grande es Stickney.',
      images: {
        surface: 'Superficie: Phil Stooke, con fotos de las sondas Viking y de otras; USGS y Planetary Data System (dominio público)',
        shape: 'Forma: modelo de Robert Gaskell con fotos de las sondas Viking, Planetary Data System de la NASA',
        licence: 'Condiciones de uso de los contenidos de la NASA',
      },
    },
    deimos: {
      name: 'Deimos',
      sceneLabel: 'Modelo 3D de Deimos',
      scaleNote: 'Se dibuja sin dividir. Su forma es la de un modelo hecho con fotos; los huecos y los fragmentos del interior son ilustrativos.',
      interiorNotes: {
        porousRock: 'La presión del centro es bajísima, porque es muy pequeño.',
      },
      layersNote:
        'Su interior no se conoce. Su densidad es muy baja para ser de roca, así que debe de tener muchos huecos: entre un 23 y un 44 % de su volumen, según este estudio, que lo describe como un conjunto de fragmentos poco unidos.',
      properties: {
        surfaceGravity: 'Gravedad media en la superficie, como si fuera una esfera',
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Marte)',
        orbitalDistance: 'Distancia media a Marte',
      },
      layerProperties: {
        porousRock: { thickness: 'Radio (toda la luna)' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos. Una mitad se fotografió de cerca y la otra, de lejos: por eso se ve más borrosa. El servicio del USGS no indica una licencia para este mapa.',
      unseenArea: 'parte del norte. El mapa de JPL la deja en blanco; en este se ve muy borrosa.',
      images: {
        surface: 'Superficie: sondas Viking. Mapa de Philip Stooke, con Chris Jongkind y Megan Arntz (2001), publicado por el USGS. Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015',
        shape: 'Forma: modelo de Peter Thomas con fotos de las sondas Viking, NASA/JPL (NAIF)',
        licence: 'Condiciones de uso de los contenidos de la NASA',
      },
    },
    jupiter: {
      name: 'Júpiter',
      sceneLabel: 'Modelo 3D de Júpiter',
      scaleNote: 'Capas a escala. Los cambios son graduales, y su anchura en el dibujo es ilustrativa.',
      layersNote:
        'Júpiter no tiene una superficie sólida: el gas se vuelve líquido poco a poco. Su núcleo está diluido, mezclado con el hidrógeno que lo rodea. Estas capas son las de un modelo que encaja con las medidas de la sonda Juno; otros modelos cambian los límites o añaden un pequeño núcleo compacto.',
      properties: {
        surfaceGravity: 'Gravedad media (donde la presión es de 1 bar)',
        rotationPeriod: 'Periodo de rotación (medido por su campo magnético)',
      },
      interiorNotes: {
        molecularHydrogen: 'Los datos de arriba son los del nivel donde la presión es de 1 bar, parecida a la del aire en la Tierra.',
        heliumRain: 'Se cree que aquí el helio se separa del hidrógeno y cae en forma de gotas.',
        coreTransition: 'Los elementos pesados aumentan poco a poco hacia dentro.',
        diluteCore: 'No tiene un borde claro: se mezcla poco a poco con lo que lo rodea.',
      },
      layerProperties: { diluteCore: { thickness: 'Radio' } },
      imagesNote:
        'Es un mapa hecho con imágenes de diciembre de 2000. Los colores se acercan a los que vería el ojo humano. Lo que se ve son nubes, que cambian con el tiempo. Cerca de los polos hay menos detalle. El planeta aparece achatado, como en la realidad.',
      images: {
        surface: 'Nubes: sonda Cassini, NASA/JPL/Space Science Institute',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    io: {
      name: 'Ío',
      sceneLabel: 'Modelo 3D de Ío',
      scaleNote: 'Capas a escala. La litosfera es la línea fina del borde.',
      interiorNotes: {
        lithosphere: 'Es la capa rígida que atraviesan los volcanes. La temperatura de abajo es la que se calcula para el origen de la lava.',
        mantle: 'Es roca sólida con un poco de magma entre los granos, no un mar de lava. Las mareas de Júpiter la calientan.',
        core: 'Se supone líquido porque el manto está muy caliente. Se dibuja quieto porque no se sabe si se mueve.',
      },
      layersNote:
        'Ío es el lugar con más actividad volcánica del sistema solar. Estas capas son las de un modelo: el tamaño del núcleo depende de su composición, que no se conoce. Otro estudio lo sitúa entre 350 y 900 km de radio.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Júpiter)',
        orbitalDistance: 'Distancia media a Júpiter',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        core: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico de fotos de las sondas Galileo y Voyager. Los colores son aproximados: a simple vista, Ío se vería más pálida y amarillenta. El anillo rojizo rodea el volcán Pele. La superficie cambia con las erupciones, y cerca de los polos hay menos detalle.',
      unseenArea: 'los dos polos. El mapa los rellena a partir del terreno vecino.',
      images: { surface: 'Superficie: sondas Galileo y Voyager, NASA y USGS (dominio público)' },
    },
    europa: {
      name: 'Europa',
      sceneLabel: 'Modelo 3D de Europa',
      scaleNote: 'Capas a escala. El hielo es la línea clara del borde.',
      interiorNotes: {
        iceShell: 'La temperatura de arriba es la media calculada de toda la superficie.',
        ocean: 'Sigue líquido por el calor del interior y por la sal.',
        core: 'El modelo lo supone de hierro. No se sabe si es sólido o líquido.',
      },
      layersNote:
        'Se cree que bajo el hielo hay un océano de agua salada, pero nadie lo ha visto directamente. Estas capas son las de un modelo con 30 km de hielo; el mismo estudio considera también una capa de solo 5 km.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Júpiter)',
        orbitalDistance: 'Distancia media a Júpiter',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        core: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos cercanos a los de una foto en color natural. Unas zonas se fotografiaron de más cerca que otras, y por eso se notan los bordes entre fotos. Una zona junto al polo sur está rellenada.',
      unseenArea: 'una zona junto al polo sur. Se ha rellenado a partir del terreno vecino.',
      images: {
        surface: 'Superficie: sondas Galileo y Voyager. Mapa de Tammy Becker, USGS',
        colour: 'Color: foto de la sonda Galileo, NASA',
      },
    },
    ganymede: {
      name: 'Ganímedes',
      sceneLabel: 'Modelo 3D de Ganímedes',
      scaleNote: 'Capas a escala.',
      interiorNotes: {
        iceShell: 'La temperatura de arriba es el punto medio de las que hay de día.',
        ocean: 'A tanta presión, el agua sigue líquida por debajo de 0 °C.',
        highPressureIce: 'No es hielo como el de un congelador: la presión ordena sus moléculas de otra forma y lo hace más denso.',
        core: 'Es metal líquido en movimiento: Ganímedes es la única luna conocida con campo magnético propio.',
      },
      layersNote:
        'Es la mayor luna del sistema solar, más grande que Mercurio. Se cree que tiene un océano entre dos capas de hielo: la de abajo es sólida por la enorme presión. Estas capas son las de un modelo; los espesores cambian según la temperatura y la sal del agua.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Júpiter)',
        orbitalDistance: 'Distancia media a Júpiter',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos, sin contar el océano)',
      },
      layerProperties: {
        core: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro, aclarado, al que se han dado tonos cercanos a los de una foto en color natural. Se notan los bordes entre fotos de distinto detalle. Algunas zonas junto a los polos están rellenadas.',
      unseenArea: 'zonas junto a los dos polos. Se han rellenado a partir del terreno vecino.',
      images: {
        surface: 'Superficie: sondas Galileo y Voyager, NASA y USGS (dominio público)',
        colour: 'Color: foto de la sonda Galileo, NASA',
      },
    },
    callisto: {
      name: 'Calisto',
      sceneLabel: 'Modelo 3D de Calisto',
      scaleNote: 'Capas a escala, según un modelo del interior.',
      interiorNotes: {
        iceRockMix: 'El hielo y la roca no llegaron a separarse del todo.',
      },
      layersNote:
        'Su interior parece poco separado en capas: bajo el hielo y un posible océano habría una mezcla de roca y hielo. Podría tener en el centro un núcleo de roca y hierro de hasta 500–700 km de radio, que aquí no se dibuja.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Júpiter)',
        orbitalDistance: 'Distancia media a Júpiter',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos, sin contar el océano)',
      },
      layerProperties: {
        iceShell: { thickness: 'Espesor aproximado' },
        ocean: { thickness: 'Espesor aproximado' },
        iceRockMix: { thickness: 'Radio aproximado' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos. Está muy aclarado: en la realidad, Calisto es la más oscura de las cuatro grandes lunas de Júpiter. Se notan los bordes entre fotos de distinto detalle, y algunas zonas junto a los polos están rellenadas.',
      unseenArea: 'zonas junto a los dos polos. Se han rellenado a partir del terreno vecino.',
      images: {
        surface: 'Superficie: sondas Galileo y Voyager, NASA y USGS (dominio público)',
        colour: 'Color: foto de la sonda Galileo, NASA',
      },
    },
    saturn: {
      name: 'Saturno',
      sceneLabel: 'Modelo 3D de Saturno',
      scaleNote: 'Capas a escala. El núcleo se difumina poco a poco, y la anchura de ese cambio es ilustrativa.',
      interiorNotes: {
        envelope: 'Los datos de arriba son los del nivel donde la presión es de 1 bar, parecida a la del aire en la Tierra. Los de abajo son aproximados.',
        diluteCore: 'No tiene un borde claro. Sus capas son estables: casi no suben ni bajan.',
      },
      layersNote:
        'Saturno no tiene una superficie sólida. Las ondas de sus anillos indican que el núcleo está diluido: es una mezcla de hielo, roca, hidrógeno y helio que se difumina hasta cerca del 60 % del radio. En la envoltura, el hidrógeno pasa a ser metálico a cierta profundidad, que aquí no se dibuja. Otros modelos proponen un núcleo más pequeño y compacto.',
      properties: {
        surfaceGravity: 'Gravedad media (donde la presión es de 1 bar)',
        rotationPeriod: 'Periodo de rotación (Sistema III; el valor exacto se discute)',
      },
      layerProperties: { diluteCore: { thickness: 'Radio' } },
      imagesNote:
        'Las nubes son un mapa de agosto de 2025 con colores aproximados. La franja del ecuador que tapaban los anillos y los polos se han rellenado con los tonos vecinos. Los anillos son una foto de 2008, colocada a escala; su transparencia es aproximada y faltan los más tenues. No se dibuja la sombra de los anillos sobre el planeta.',
      unseenArea: 'la franja del ecuador que tapaban los anillos y los polos. Se han rellenado con los tonos vecinos.',
      images: {
        surface: 'Nubes: telescopio Hubble, programa OPAL (NASA, ESA, STScI)',
        rings: 'Anillos: sonda Cassini, NASA/JPL/Space Science Institute',
        licence: 'Licencia de las nubes: CC BY 4.0',
      },
    },
    mimas: {
      name: 'Mimas',
      sceneLabel: 'Modelo 3D de Mimas',
      scaleNote: 'Capas a escala, según un modelo del interior.',
      interiorNotes: {
        ocean: 'Es un océano deducido de su balanceo, no visto.',
      },
      layersNote:
        'Su balanceo indica que bajo el hielo hay un océano, que podría ser muy joven. El tamaño del núcleo se conoce muy mal: aquí se usa el punto medio entre 82 y 181 km, y el océano ocupa lo que queda.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio aproximado' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos, casi grises. El cráter grande es Herschel, de casi un tercio del diámetro de la luna. Cerca de los polos la imagen es más borrosa.',
      images: {
        surface: 'Superficie: sonda Cassini, DLR/NASA/JPL/SSI',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    enceladus: {
      name: 'Encélado',
      sceneLabel: 'Modelo 3D de Encélado',
      scaleNote: 'Capas a escala.',
      interiorNotes: {
        ocean: 'La temperatura de arriba sale de otros modelos, con hielo más fino y más grueso que este.',
        rockyCore: 'El agua del océano está en contacto con esta roca.',
      },
      layersNote:
        'Bajo el hielo hay un océano que rodea toda la luna. En el polo sur, donde la capa de hielo es mucho más fina, salen chorros de vapor de agua y granos de hielo al espacio.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos, casi grises. En la realidad, Encélado es blanca y muy brillante. Los chorros del polo sur no se dibujan.',
      images: { surface: 'Superficie: sonda Cassini. Mapa de Paul Schenk y William McKinnon (2024), Planetary Data System y USGS' },
    },
    tethys: {
      name: 'Tetis',
      sceneLabel: 'Modelo 3D de Tetis',
      scaleNote: 'Se dibuja sin dividir: no se conocen sus capas.',
      interiorNotes: {
        iceInterior: 'A esta temperatura, el hielo es tan duro como la roca.',
      },
      layersNote:
        'Su interior no se conoce. Su densidad es casi la del hielo de agua, así que debe de tener muy poca roca.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
      },
      layerProperties: {
        iceInterior: { thickness: 'Radio (toda la luna)' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos, casi grises. El cráter grande es Odiseo. Cerca de los polos la imagen es más borrosa.',
      images: { surface: 'Superficie: sonda Cassini. Mapa de Roatsch, Kersten, Hoffmeister y Wählisch, NASA/JPL/Space Science Institute y USGS (dominio público)' },
    },
    dione: {
      name: 'Dione',
      sceneLabel: 'Modelo 3D de Dione',
      scaleNote: 'Capas a escala.',
      interiorNotes: {
        iceShell: 'A esta temperatura, el hielo es tan duro como la roca.',
      },
      layersNote:
        'Su gravedad y su forma encajan con un océano bajo una capa gruesa de hielo, pero los márgenes son grandes y no hay una prueba directa.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos, casi grises. Las líneas claras son grandes grietas con paredes de hielo. Cerca de los polos la imagen es más borrosa.',
      images: { surface: 'Superficie: sondas Cassini y Voyager, NASA y USGS (dominio público)' },
    },
    rhea: {
      name: 'Rea',
      sceneLabel: 'Modelo 3D de Rea',
      scaleNote: 'Se dibuja sin dividir: parece no tener capas bien separadas.',
      interiorNotes: {
        iceRockMix: 'La temperatura de arriba es el punto medio entre las zonas al sol y a la sombra. Se calcula que tres cuartas partes son hielo.',
      },
      layersNote:
        'Las medidas de la sonda Cassini encajan con una mezcla de hielo y roca poco separada en capas, pero también admiten un núcleo más denso. Su densidad indica que tiene mucho más hielo que roca.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Radio (toda la luna)' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos, casi grises. La zona del polo norte se vio con mucho menos detalle.',
      images: { surface: 'Superficie: sondas Cassini y Voyager. Mapa de Roatsch, Kersten, Hoffmeister y Wählisch, NASA/JPL/Space Science Institute y USGS (dominio público)' },
    },
    titan: {
      name: 'Titán',
      sceneLabel: 'Modelo 3D de Titán',
      scaleNote: 'Capas a escala, según un modelo con océano.',
      interiorNotes: {
        iceShell: 'Los datos de arriba son los que midió la sonda Huygens al posarse.',
        ocean: 'A tanta presión, el agua sigue líquida por debajo de 0 °C.',
        highPressureIce: 'La presión ordena sus moléculas de otra forma y lo hace más denso que el hielo normal.',
        rockyCore: 'Es roca con agua dentro de sus minerales.',
      },
      layersNote:
        'No está claro que Titán tenga un océano. Este modelo, de 2018, lo incluye; un estudio de 2025 con datos de la sonda Cassini concluye que no hay un océano global, sino hielo con capas de aguanieve y pequeñas bolsas de agua. Falta más investigación para decidirlo.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
        axialTilt: 'Inclinación del eje respecto a su órbita (medida por la sonda Cassini)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Así no se ve Titán desde el espacio: una niebla naranja la cubre por completo. Es un mapa hecho con luz infrarroja, que la atraviesa, con un color parecido al de la niebla. Se notan los bordes entre fotos, sobre todo en el norte. El halo de la atmósfera es ilustrativo.',
      images: {
        surface: 'Superficie: sonda Cassini, NASA/JPL-Caltech/SSI',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    iapetus: {
      name: 'Jápeto',
      sceneLabel: 'Modelo 3D de Jápeto',
      scaleNote: 'Se dibuja sin dividir: no se conocen sus capas.',
      interiorNotes: {
        iceRockMix: 'Se ha propuesto que tres cuartas partes sean hielo.',
      },
      layersNote:
        'Su interior no se conoce. Su densidad indica que es sobre todo hielo, con algo de roca. Está más achatada de lo que le corresponde por su giro actual: conserva la forma de cuando giraba más rápido.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Saturno)',
        orbitalDistance: 'Distancia media a Saturno',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Radio (toda la luna)' },
      },
      imagesNote:
        'Es un mosaico en blanco y negro al que se han dado tonos ilustrativos. Una mitad de Jápeto es oscura y la otra, clara; en la realidad el contraste es aún mayor. La línea recta del ecuador es una cordillera. Cerca de los polos la imagen es más borrosa.',
      images: { surface: 'Superficie: sondas Cassini y Voyager, NASA y USGS' },
    },
    uranus: {
      name: 'Urano',
      sceneLabel: 'Modelo 3D de Urano',
      scaleNote: 'Capas a escala. En la realidad, los límites pueden ser menos nítidos.',
      interiorNotes: {
        envelope: 'Los datos de arriba son los del nivel donde la presión es de 1 bar, parecida a la del aire en la Tierra.',
        waterLayer: 'No es hielo ni un océano como los de la Tierra, sino agua muy caliente y comprimida, mezclada con hidrógeno. Aquí se generaría el campo magnético.',
        carbonLayer: 'Tiene menos hidrógeno cuanto más abajo, y por eso casi no se mezcla.',
        rockyCore: 'Otros cálculos del mismo autor dan un núcleo mucho menor o ninguno, y un interior más frío.',
      },
      layersNote:
        'El interior de Urano se conoce muy mal: solo lo ha visitado una sonda, la Voyager 2, en 1986. Estas capas son las de un modelo en el que el agua se separa de los compuestos de carbono y nitrógeno, como el aceite del agua. Encaja con la gravedad medida y puede explicar su extraño campo magnético, pero otros modelos proponen otros repartos.',
      properties: {
        surfaceGravity: 'Gravedad media (donde la presión es de 1 bar)',
        rotationPeriod:
          'Periodo de rotación (medido por su campo magnético), en sentido contrario al de la Tierra',
      },
      layerProperties: { rockyCore: { thickness: 'Radio' } },
      imagesNote:
        'Las nubes son un mapa de diciembre de 2021 con los tonos ajustados a los que vería el ojo humano. El hemisferio sur no se veía entonces y se ha rellenado con el color del ecuador. Los anillos están a su distancia real, pero se dibujan mucho más anchos y claros: el mayor mide menos de 100 km de ancho. Faltan los dos más lejanos. Urano gira casi tumbado: por eso sus anillos se ven casi de pie.',
      satellitesNote:
        'Solo la Voyager 2 ha visitado estos satélites y casi solo fotografió el sur: el norte se ha rellenado con un tono liso. Los tonos son ilustrativos.',
      unseenArea: 'el hemisferio sur, que no se veía entonces. Se ha rellenado con el color del ecuador.',
      images: {
        surface: 'Nubes: telescopio Hubble, programa OPAL (NASA, ESA, STScI)',
        colour: 'Color: Irwin et al. (2024), MNRAS',
        rings: 'Anillos: medidas de NASA NSSDCA',
        licence: 'Licencia de las nubes: CC BY 4.0',
      },
    },
    miranda: {
      name: 'Miranda',
      sceneLabel: 'Modelo 3D de Miranda',
      scaleNote: 'Se dibuja sin dividir: no se conocen sus capas.',
      interiorNotes: {
        iceRockMix: 'Se cree que tiene cantidades parecidas de hielo y roca.',
      },
      layersNote:
        'Su interior no se conoce. Su densidad indica que es sobre todo hielo, con algo de roca. Su forma sugiere que pudo separarse en parte en capas, pero los modelos de este estudio no lo explican sin un episodio de mucho calor causado por las mareas.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Urano)',
        orbitalDistance: 'Distancia media a Urano',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Radio (toda la luna)' },
      },
      imagesNote:
        'Es un mapa en blanco y negro al que se han dado tonos ilustrativos. Las grandes zonas con surcos se llaman coronas. Solo la ha visitado una sonda, la Voyager 2, en 1986, y casi solo fotografió el sur: el resto se ha rellenado con un tono liso. Aquí el sur está arriba, porque es el lado de su polo de giro.',
      unseenArea: 'casi todo el norte: la Voyager 2 apenas fotografió más que el sur. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: Voyager 2, cortesía de NASA/JPL-Caltech/USGS',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    ariel: {
      name: 'Ariel',
      sceneLabel: 'Modelo 3D de Ariel',
      scaleNote: 'Capas a escala, según un modelo con océano.',
      interiorNotes: {
        ocean: 'Es una capa muy salada que queda al congelarse el resto. La sal ayuda a que siga líquida muy por debajo de 0 °C.',
        rockyCore: 'Es roca con agua dentro de sus minerales. El modelo no prevé un núcleo de metal.',
      },
      layersNote:
        'Nadie ha comprobado que tenga un océano. Estas capas son las de un modelo de 2023 en el que queda uno fino y muy salado bajo el hielo. Que siga líquido depende de cosas que aún no se conocen.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Urano)',
        orbitalDistance: 'Distancia media a Urano',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mapa en blanco y negro al que se han dado tonos ilustrativos. Las líneas largas son grandes grietas. Solo la ha visitado una sonda, la Voyager 2, en 1986, y casi solo fotografió el sur: el resto se ha rellenado con un tono liso. Aquí el sur está arriba, porque es el lado de su polo de giro.',
      unseenArea: 'casi todo el norte: la Voyager 2 apenas fotografió más que el sur. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: Voyager 2, cortesía de NASA/JPL-Caltech/USGS',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    umbriel: {
      name: 'Umbriel',
      sceneLabel: 'Modelo 3D de Umbriel',
      scaleNote: 'Capas a escala, según un modelo con océano.',
      interiorNotes: {
        ocean: 'Es una capa muy salada que queda al congelarse el resto. La sal ayuda a que siga líquida muy por debajo de 0 °C.',
        rockyCore: 'Es roca con agua dentro de sus minerales. El modelo no prevé un núcleo de metal.',
      },
      layersNote:
        'Nadie ha comprobado que tenga un océano. Estas capas son las de un modelo de 2023 en el que queda uno fino y muy salado bajo el hielo. Que siga líquido depende de cosas que aún no se conocen.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Urano)',
        orbitalDistance: 'Distancia media a Urano',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mapa en blanco y negro al que se han dado tonos ilustrativos. Es la más oscura de las cinco lunas grandes de Urano. La mancha clara del borde es el cráter Wunda. Solo la ha visitado una sonda, la Voyager 2, en 1986, y casi solo fotografió el sur: el resto se ha rellenado con un tono liso. Aquí el sur está arriba, porque es el lado de su polo de giro.',
      unseenArea: 'casi todo el norte: la Voyager 2 apenas fotografió más que el sur. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: Voyager 2, cortesía de NASA/JPL-Caltech/USGS',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    titania: {
      name: 'Titania',
      sceneLabel: 'Modelo 3D de Titania',
      scaleNote: 'Capas a escala, según un modelo con océano.',
      interiorNotes: {
        ocean: 'Es una capa muy salada que queda al congelarse el resto. La sal ayuda a que siga líquida muy por debajo de 0 °C.',
        rockyCore: 'Es roca con agua dentro de sus minerales. El modelo no prevé un núcleo de metal.',
      },
      layersNote:
        'Nadie ha comprobado que tenga un océano. Estas capas son las de un modelo de 2023 en el que queda uno fino y muy salado bajo el hielo. Que siga líquido depende de cosas que aún no se conocen. El mismo estudio plantea que el calor del interior pudo crear más tarde un segundo océano.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Urano)',
        orbitalDistance: 'Distancia media a Urano',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mapa en blanco y negro al que se han dado tonos ilustrativos. La grieta más larga es Messina Chasmata. Solo la ha visitado una sonda, la Voyager 2, en 1986, y casi solo fotografió el sur: el resto se ha rellenado con un tono liso. Aquí el sur está arriba, porque es el lado de su polo de giro.',
      unseenArea: 'casi todo el norte: la Voyager 2 apenas fotografió más que el sur. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: Voyager 2, cortesía de NASA/JPL-Caltech/USGS',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    oberon: {
      name: 'Oberón',
      sceneLabel: 'Modelo 3D de Oberón',
      scaleNote: 'Capas a escala, según un modelo con océano.',
      interiorNotes: {
        ocean: 'Es una capa muy salada que queda al congelarse el resto. La sal ayuda a que siga líquida muy por debajo de 0 °C.',
        rockyCore: 'Es roca con agua dentro de sus minerales. El modelo no prevé un núcleo de metal.',
      },
      layersNote:
        'Nadie ha comprobado que tenga un océano. Estas capas son las de un modelo de 2023 en el que queda uno fino y muy salado bajo el hielo. Que siga líquido depende de cosas que aún no se conocen. El mismo estudio plantea que el calor del interior pudo crear más tarde un segundo océano.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Urano)',
        orbitalDistance: 'Distancia media a Urano',
        axialTilt: 'Inclinación del eje respecto a su órbita (estimada con modelos)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mapa en blanco y negro al que se han dado tonos ilustrativos. El cráter Hamlet tiene el fondo oscuro. Solo la ha visitado una sonda, la Voyager 2, en 1986, y casi solo fotografió el sur: el resto se ha rellenado con un tono liso. Aquí el sur está arriba, porque es el lado de su polo de giro.',
      unseenArea: 'casi todo el norte: la Voyager 2 apenas fotografió más que el sur. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: Voyager 2, cortesía de NASA/JPL-Caltech/USGS',
        licence: 'Condiciones de uso de las imágenes de JPL',
      },
    },
    neptune: {
      name: 'Neptuno',
      sceneLabel: 'Modelo 3D de Neptuno',
      scaleNote: 'Capas a escala. En la realidad, los límites pueden ser menos nítidos.',
      interiorNotes: {
        envelope: 'Los datos de arriba son los del nivel donde la presión es de 1 bar, parecida a la del aire en la Tierra.',
        waterLayer: 'No es hielo ni un océano como los de la Tierra, sino agua muy caliente y comprimida, mezclada con hidrógeno. Aquí se generaría el campo magnético.',
        carbonLayer: 'Tiene menos hidrógeno cuanto más abajo, y por eso casi no se mezcla.',
        rockyCore: 'Otros cálculos del mismo autor dan un interior más frío.',
      },
      layersNote:
        'El interior de Neptuno se conoce muy mal: solo lo ha visitado una sonda, la Voyager 2, en 1989. Estas capas son las del mismo modelo que las de Urano, en el que el agua se separa de los compuestos de carbono y nitrógeno. Encaja con la gravedad medida y puede explicar su extraño campo magnético, pero otros modelos proponen otros repartos.',
      properties: {
        surfaceGravity: 'Gravedad media (donde la presión es de 1 bar)',
        rotationPeriod: 'Periodo de rotación (medido por su campo magnético)',
      },
      layerProperties: { rockyCore: { thickness: 'Radio' } },
      imagesNote:
        'Las nubes son un mapa de septiembre de 2019 con los tonos ajustados a los que vería el ojo humano: el azul intenso de las fotos antiguas se debía al contraste realzado. El extremo norte no se veía entonces y se ha rellenado con el color vecino. Los anillos están a su distancia real, pero en realidad son tan tenues que apenas se verían; los más finos se dibujan también más anchos. No se dibujan los arcos del anillo exterior, donde se acumula más material.',
      unseenArea: 'el extremo norte, que no se veía entonces. Se ha rellenado con el color vecino.',
      images: {
        surface: 'Nubes: telescopio Hubble, programa OPAL (NASA, ESA, STScI)',
        colour: 'Color: Irwin et al. (2024), MNRAS',
        rings: 'Anillos: medidas de NASA NSSDCA',
        licence: 'Licencia de las nubes: CC BY 4.0',
      },
    },
    triton: {
      name: 'Tritón',
      sceneLabel: 'Modelo 3D de Tritón',
      scaleNote: 'Capas a escala, según un modelo del interior.',
      interiorNotes: {
        iceShell: 'En la superficie hay además nitrógeno helado.',
        ocean: 'El modelo fija la temperatura de arriba; no es una medida.',
      },
      layersNote:
        'Solo lo ha visitado una sonda, la Voyager 2, en 1989. Nadie ha confirmado que tenga un océano: estas capas son las de un modelo de 2026 sin núcleo metálico. Si lo tuviera, el océano sería más grueso, según el mismo estudio.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Neptuno), en sentido contrario al de Neptuno',
        orbitalDistance: 'Distancia media a Neptuno',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radio' },
      },
      imagesNote:
        'Es un mapa de la sonda Voyager 2 con los colores suavizados para acercarlos a los de la foto de la NASA. La parte lisa del norte está rellenada: no se fotografió. El lado opuesto se vio desde más lejos y es más borroso. Tritón da vueltas a Neptuno al revés que las demás lunas grandes, y por eso aquí gira en sentido contrario.',
      unseenArea: 'el norte. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: Voyager 2, Paul Schenk (LPI), NASA y USGS (dominio público)',
        colour: 'Color: mosaico en color de Voyager 2, NASA',
      },
    },
    pluto: {
      name: 'Plutón',
      sceneLabel: 'Modelo 3D de Plutón',
      scaleNote: 'Capas a escala. No se dibuja el posible océano interior.',
      interiorNotes: {
        iceMantle: 'En la superficie hay además nitrógeno helado. La temperatura de arriba es el punto medio de las que se conocen.',
        rockyCore: 'La temperatura del centro sale de un modelo de cómo se ha calentado con el tiempo.',
      },
      layersNote:
        'Solo lo ha visitado una sonda, la New Horizons, en 2015. Se cree que tiene un núcleo de roca bajo un manto de hielo de agua, y quizá un océano líquido entre los dos. Nadie lo ha medido directamente: estas cifras son estimaciones, y el núcleo podría contener también mucha materia orgánica.',
      properties: {
        rotationPeriod: 'Periodo de rotación (respecto a las estrellas), en sentido contrario al de la Tierra',
      },
      layerProperties: {
        iceMantle: { thickness: 'Espesor aproximado', meanDensity: 'Densidad del hielo, supuesta en el cálculo' },
        rockyCore: { thickness: 'Radio aproximado' },
      },
      imagesNote:
        'Es un mapa de la sonda New Horizons, con los tonos acercados a los que vería el ojo humano. La parte lisa del sur está rellenada: era de noche cuando pasó la sonda y no se fotografió. El lado opuesto al corazón se vio desde más lejos y es más borroso. El relieve está exagerado y falta donde no se midió. Plutón es un planeta enano y gira muy inclinado: su polo norte apunta hacia abajo.',
      unseenArea: 'el sur, que quedó a oscuras cuando pasó la New Horizons. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: New Horizons, NASA/JHUAPL/SwRI',
        detail: 'Detalle: mosaico de New Horizons, NASA/JHUAPL/SwRI/LPI y USGS',
        colour: 'Color: foto en tono natural de New Horizons, NASA',
        relief: 'Relieve: New Horizons, NASA y USGS',
        licence: 'Condiciones de uso de los contenidos de la NASA',
      },
    },
    charon: {
      name: 'Caronte',
      sceneLabel: 'Modelo 3D de Caronte',
      scaleNote: 'Capas a escala, según un modelo del interior.',
      interiorNotes: {
        iceMantle: 'La temperatura de arriba es la que usa el modelo, no una medida.',
        rockyCore: 'La temperatura del centro sale de un modelo de cómo se ha calentado con el tiempo.',
      },
      layersNote:
        'Solo lo ha visitado una sonda, la New Horizons, en 2015. Se cree que tiene un núcleo de roca bajo un manto de hielo. Pudo tener un océano en el pasado, que según este modelo ya se habría congelado.',
      properties: {
        rotationPeriod: 'Periodo de rotación (igual al orbital: siempre muestra la misma cara a Plutón)',
        orbitalDistance: 'Distancia media a Plutón',
      },
      layerProperties: {
        iceMantle: { thickness: 'Espesor aproximado', meanDensity: 'Densidad del hielo, supuesta en el modelo' },
        rockyCore: { thickness: 'Radio aproximado', meanDensity: 'Densidad media supuesta en el modelo' },
      },
      imagesNote:
        'Es un mapa en blanco y negro de la sonda New Horizons, al que se han dado tonos ilustrativos: en la realidad, Caronte es gris, con el polo norte oscuro y rojizo. La parte lisa del sur está rellenada: era de noche cuando pasó la sonda. El lado que no se vio de cerca es más borroso. El relieve está exagerado y falta donde no se midió.',
      unseenArea: 'el sur, que quedó a oscuras cuando pasó la New Horizons. Se ha rellenado con un tono liso.',
      images: {
        surface: 'Superficie: New Horizons, NASA/JHUAPL/SwRI/LPI',
        relief: 'Relieve: New Horizons, NASA y USGS',
      },
    },
  },
};
