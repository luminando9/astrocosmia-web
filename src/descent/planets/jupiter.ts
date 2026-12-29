import sun from '../../data/sun.json';
import jupiter from '../../data/jupiter.json';
import interior from '../../assets/jupiter-descent/interior.json';
import profile from '../../assets/jupiter-descent/profile.json';
import type { Body } from '../../schema/body';
import { apparentSize } from '../../surface/places/sky-position';
import type { Planet } from './planet';

/** El perfil se prepara con scripts/prepare-descents.mjs. */
export const planet: Planet = {
  fidelity: 'partial',
  latitude: 6.4,
  // La NASA la da hacia el oeste: 0,9 al acabar la entrada, según upperatm.tab. La sonda entró a 4,4.
  longitude: 359.1,
  decimals: 1,
  profile,
  fitted: true,
  // Sale de las medidas de Galileo.
  dragLoad: profile.dragLoad,
  start: { explore: 0.05, realistic: 0.35, speed: 439 },
  clouds: [
    { id: 'ammonia', top: 0.45, base: 0.84, cover: 0.62, density: 0.16, size: 70, stretch: 1.8, relief: 0.9, light: [250, 236, 212], shade: [150, 112, 84] },
    { id: 'hydrosulfide', top: 1.5, base: 2.6, cover: 0.6, density: 0.12, size: 95, stretch: 2, relief: 0.8, light: [222, 170, 118], shade: [112, 68, 44] },
    { id: 'water', top: 4, base: 7.2, cover: 0.6, density: 0.12, size: 85, stretch: 1.3, relief: 1, light: [206, 200, 196], shade: [82, 76, 80] },
  ],
  air: { high: [96, 122, 150], horizon: [214, 190, 158], deep: [120, 78, 50], thick: 0.35, hazeLength: 240 },
  sun: {
    azimuth: 40,
    height: 32,
    size: apparentSize(sun.properties.meanRadius.value, jupiter.properties.orbitalDistance.value),
    colour: [255, 246, 226],
  },
  deep: {
    // La ficha ya comprueba estos datos al compilar.
    layers: jupiter.layers as unknown as Body['layers'],
    table: interior,
    seed: 26,
    // Hipótesis: las dos capas de las que prescinden algunos modelos del estudio que también encajan con Juno.
    about: {
      molecularHydrogen: { certainty: 'model', look: { strata: 0, drops: 0, specks: 0, flow: 1, clear: 0.55 } },
      heliumRain: { certainty: 'hypothesis', look: { strata: 0, drops: 1, specks: 0, flow: 1, clear: 0.75 } },
      metallicHydrogen: { certainty: 'model', look: { strata: 0, drops: 0, specks: 0, flow: 1.4, clear: 1 } },
      coreTransition: { certainty: 'hypothesis', look: { strata: 1, drops: 0, specks: 0.25, flow: 0.25, clear: 0.7 } },
      diluteCore: { certainty: 'model', look: { strata: 0, drops: 0, specks: 1, flow: 0.8, clear: 0.3 } },
    },
    disputedCore: interior.compactCore.radius,
    source: { name: 'Militzer & Hubbard (2024), Zenodo', url: 'https://doi.org/10.5281/zenodo.10471389' },
    comparison: { name: 'Militzer & Hubbard (2024), Icarus', url: 'https://arxiv.org/abs/2401.12166' },
  },
  sources: [
    'https://pds-atmospheres.nmsu.edu/PDS/data/gp_0001/',
    'https://public.websites.umich.edu/~atreya/Proceds/2003_Composition_Clouds.pdf',
    'https://ntrs.nasa.gov/citations/19980019300',
    'https://science.nasa.gov/mission/galileo-jupiter-atmospheric-probe',
    'https://science.nasa.gov/jupiter/jupiter-facts/',
    'https://doi.org/10.5281/zenodo.10471389',
    'https://arxiv.org/abs/2401.12166',
    'https://lasers.llnl.gov/news/nif-reveals-how-hydrogen-becomes-metallic-giant-planets',
  ],
  terms: [{ name: 'NASA PDS', url: 'https://pds-atmospheres.nmsu.edu/' }, { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }],
  texts: {
    es: {
      title: 'Descenso al centro de Júpiter',
      description: 'Viaje en 3D por las nubes y el interior de Júpiter hasta su centro, con la presión, la temperatura y la densidad de cada capa.',
      sceneLabel: 'Nubes de Júpiter en 3D, recreadas',
      back: 'Volver a Júpiter',
      notice: 'Presión y temperatura: de la sonda Galileo. Nubes: inventadas a partir de modelos.',
      end: 'Hasta aquí llegaron las medidas de Galileo: a unos 22 bar, la sonda dejó de transmitir. No has tocado suelo, porque Júpiter no tiene. Más abajo, la presión y la temperatura siguen subiendo hasta aplastar, fundir y evaporar cualquier nave.',
      about: [
        'La sonda Galileo entró en Júpiter el 7 de diciembre de 1995, cerca del ecuador, a unos 6 grados norte. Es la única que ha medido por dentro la atmósfera de un planeta gigante. La altitud se cuenta desde el nivel de 1 bar, casi la presión del aire al nivel del mar en la Tierra.',
        'La tabla de la NASA no es una lista de lecturas: es una curva ajustada a ellas. Por eso el panel dice «Ajustado a medidas». Entre 0,35 y 0,47 bar no hay datos y se unen los dos tramos. El viento se midió con el efecto Doppler de la señal.',
        'La sonda cayó en una zona seca poco común y solo encontró velos muy finos, hacia 0,5 y 1,3 bar, y otros más débiles entre 1,9 y 4,5. Aquí se dibujan las nubes que los modelos esperan en otros lugares del planeta: amoníaco, con la base a 0,84 bar; hidrosulfuro de amonio, a 2,6, y agua, a 7,2.',
        'El aspecto de las nubes, su grosor y sus colores son inventados. Las capas siguen unas alturas publicadas, pero nadie ha fotografiado estas nubes desde dentro. La luz también está elegida: al bajar se oscurece mucho menos que en la realidad, para que se vea algo. El Sol tiene el tamaño con que se ve desde el planeta; su altura en el cielo es elegida.',
        'El modo Realista empieza donde acaba la entrada de Galileo: a 0,35 bar y a 439 metros por segundo. La sonda es como la de Galileo, con el paracaídas abierto: su resistencia al aire sale de las velocidades y densidades que midió. Se supone que es siempre la misma y que no hay viento vertical.',
        'De 22 bar al centro, la presión, la temperatura y la densidad son las del modelo de referencia de Militzer y Hubbard (2024), que encaja con la gravedad que midió la sonda Juno. Nadie las ha medido. A 22 bar, el modelo se separa menos de un 1 % de lo que midió Galileo. La tabla acaba a unos 3400 km del centro, y desde ahí se repiten sus últimos valores.',
        'La profundidad del interior se cuenta sobre el radio medio, 69 894 km. Para que siga donde acaban las medidas, se corrige en 5 km, porque la sonda cayó cerca del ecuador. Los pasos entre capas son graduales, pero no se sabe cuánto miden: su anchura aquí es ilustrativa.',
        '«Modelo científico» significa que todos los modelos comparados en ese estudio que encajan con Juno tienen algo así. «Hipótesis», que algunos prescinden de esa capa, o que no coinciden en lo que hay. La aceleración es una elección: sin ella, a 10 km/s se tardaría casi dos horas en llegar.',
      ],
      sources: [
        'Presión, temperatura, densidad, viento y velocidad: sonda Galileo, volumen GP_0001. NASA, archivo PDS',
        'Alturas de las nubes: modelo de Atreya (2003)',
        'Nubes que encontró Galileo: Ragent (1998), informe de la NASA',
        'Historia de la sonda Galileo. NASA',
        'Por qué no hay suelo: ficha de Júpiter. NASA',
        'Interior de 22 bar al centro: modelo de Militzer y Hubbard (2024), tablas en Zenodo',
        'Comparación de modelos de 2 a 6 capas: Militzer y Hubbard (2024), Icarus',
        'Por qué no se vería nada: experimento con deuterio comprimido. Laboratorio Nacional Lawrence Livermore',
      ],
      licence: 'Las tablas son del archivo planetario de la NASA. Su página no indica una licencia; se cita a los autores. Las del interior tienen licencia CC BY 4.0; aquí se han reducido a unos 220 puntos. Todas las imágenes son propias de este sitio.',
      deep: {
        probeEnd: 'Fin de la sonda Galileo',
        debate: {
          molecularHydrogen: 'La teoría sitúa el paso a hidrógeno metálico hacia 100 GPa, pero los modelos sin lluvia de helio lo necesitan a unos 500.',
          heliumRain: 'Algunos modelos no tienen esta capa: el helio cambia de golpe entre 350 y 550 GPa.',
          metallicHydrogen: 'Si hubiera un núcleo compacto, esta capa sería más fina o se uniría a las vecinas.',
          coreTransition: 'En otros modelos, el núcleo diluido termina de golpe; los autores creen que ese límite duraría poco.',
          diluteCore: 'Según el modelo, el núcleo diluido llega hasta un 42 % o un 60 % del radio del planeta.',
        },
        coreDebate: 'Aquí, otros modelos ponen un núcleo compacto, de 3 masas terrestres como mucho. En uno con 2 masas, la presión central es de unos 5500 GPa.',
        centreTitle: 'Has llegado al centro de Júpiter',
        centre: [
          'No hay una bola sólida que tocar: según este modelo, el centro es un fluido de hidrógeno y helio con elementos más pesados mezclados.',
          'Solo están medidos los primeros 133 km. El resto se deduce de la gravedad del planeta y de cálculos sobre el hidrógeno comprimido.',
        ],
      },
    },
    en: {
      title: 'Descent to the centre of Jupiter',
      description: '3D journey through the clouds and the interior of Jupiter to its centre, with the pressure, temperature and density of each layer.',
      sceneLabel: 'Recreated 3D clouds of Jupiter',
      back: 'Back to Jupiter',
      notice: 'Pressure and temperature: from the Galileo probe. Clouds: invented from models.',
      end: 'This is as far as Galileo’s measurements go: at about 22 bar, the probe stopped transmitting. You have not touched the ground, because Jupiter has none. Farther down, pressure and temperature keep rising until they crush, melt and vaporise any spacecraft.',
      about: [
        'The Galileo probe entered Jupiter on 7 December 1995, near the equator, at about 6 degrees north. It is the only one that has measured the atmosphere of a giant planet from inside. Altitude is counted from the 1 bar level, close to the air pressure at sea level on Earth.',
        'NASA’s table is not a list of readings: it is a curve fitted to them. That is why the panel says “Fitted to measurements”. Between 0.35 and 0.47 bar there is no data and the two parts are joined. The wind was measured from the Doppler effect on the signal.',
        'The probe fell into an unusually dry area and found only very thin veils, around 0.5 and 1.3 bar, and fainter ones between 1.9 and 4.5. What is drawn here are the clouds that models expect elsewhere on the planet: ammonia, with its base at 0.84 bar; ammonium hydrosulfide, at 2.6, and water, at 7.2.',
        'The look of the clouds, their thickness and their colours are invented. The layers follow published heights, but nobody has photographed these clouds from inside. The light is also a choice: it dims on the way down much less than in reality, so that something can be seen. The Sun has the size it has from the planet; its height in the sky is a choice.',
        'Realistic mode begins where Galileo’s entry phase ends: at 0.35 bar and 439 metres per second. The probe is like Galileo’s, with its parachute open: its air resistance comes from the speeds and densities it measured. It is assumed to be constant, with no vertical wind.',
        'From 22 bar to the centre, pressure, temperature and density are those of the reference model by Militzer and Hubbard (2024), which fits the gravity measured by the Juno spacecraft. Nobody has measured them. At 22 bar, the model differs by less than 1% from what Galileo measured. The table ends about 3,400 km from the centre, and its last values are repeated from there on.',
        'Depth in the interior is counted along the mean radius, 69,894 km. To continue where the measurements end, it is corrected by 5 km, because the probe fell near the equator. The changes between layers are gradual, but how wide they are is not known: their width here is illustrative.',
        '“Scientific model” means that every model compared in that study that fits Juno has something like it. “Hypothesis” means that some do without that layer, or disagree about what is there. The acceleration is a choice: without it, at 10 km/s it would take almost two hours to arrive.',
      ],
      sources: [
        'Pressure, temperature, density, wind and speed: Galileo probe, volume GP_0001. NASA, PDS archive',
        'Cloud heights: model by Atreya (2003)',
        'Clouds found by Galileo: Ragent (1998), NASA report',
        'Story of the Galileo probe. NASA',
        'Why there is no ground: Jupiter facts page. NASA',
        'Interior from 22 bar to the centre: model by Militzer and Hubbard (2024), tables on Zenodo',
        'Comparison of models with 2 to 6 layers: Militzer and Hubbard (2024), Icarus',
        'Why nothing would be visible: experiment with compressed deuterium. Lawrence Livermore National Laboratory',
      ],
      licence: 'The tables come from NASA’s planetary archive. Their page does not state a licence; the authors are cited. Those of the interior have a CC BY 4.0 licence; here they are reduced to about 220 points. All the images were made for this site.',
      deep: {
        probeEnd: 'End of the Galileo probe',
        debate: {
          molecularHydrogen: 'Theory places the change to metallic hydrogen at about 100 GPa, but models without helium rain need it at about 500.',
          heliumRain: 'Some models do not have this layer: helium changes abruptly between 350 and 550 GPa.',
          metallicHydrogen: 'If there were a compact core, this layer would be thinner or merge with its neighbours.',
          coreTransition: 'In other models the dilute core ends abruptly; the authors think that boundary would not last long.',
          diluteCore: 'Depending on the model, the dilute core reaches 42% or 60% of the planet’s radius.',
        },
        coreDebate: 'Here, other models place a compact core of at most 3 Earth masses. In one with 2 Earth masses, the central pressure is about 5,500 GPa.',
        centreTitle: 'You have reached the centre of Jupiter',
        centre: [
          'There is no solid ball to touch: according to this model, the centre is a fluid of hydrogen and helium with heavier elements mixed in.',
          'Only the first 133 km have been measured. The rest is deduced from the planet’s gravity and from calculations on compressed hydrogen.',
        ],
      },
    },
    fr: {
      title: 'Descente au centre de Jupiter',
      description: 'Voyage en 3D à travers les nuages et l’intérieur de Jupiter jusqu’à son centre, avec la pression, la température et la densité de chaque couche.',
      sceneLabel: 'Nuages de Jupiter en 3D, recréés',
      back: 'Retour à Jupiter',
      notice: 'Pression et température : de la sonde Galileo. Nuages : inventés à partir de modèles.',
      end: 'Les mesures de Galileo s’arrêtent ici : à environ 22 bar, la sonde a cessé de transmettre. Vous n’avez pas touché le sol, car Jupiter n’en a pas. Plus bas, la pression et la température continuent de monter jusqu’à écraser, fondre et vaporiser n’importe quel engin.',
      about: [
        'La sonde Galileo est entrée dans Jupiter le 7 décembre 1995, près de l’équateur, à environ 6 degrés nord. C’est la seule à avoir mesuré de l’intérieur l’atmosphère d’une planète géante. L’altitude est comptée depuis le niveau de 1 bar, presque la pression de l’air au niveau de la mer sur Terre.',
        'La table de la NASA n’est pas une liste de relevés : c’est une courbe ajustée à ces relevés. C’est pourquoi le panneau indique « Ajusté aux mesures ». Entre 0,35 et 0,47 bar, il n’y a pas de données et les deux parties sont reliées. Le vent a été mesuré grâce à l’effet Doppler du signal.',
        'La sonde est tombée dans une zone sèche peu courante et n’a rencontré que des voiles très fins, vers 0,5 et 1,3 bar, et d’autres plus faibles entre 1,9 et 4,5. On dessine ici les nuages que les modèles prévoient ailleurs sur la planète : ammoniac, avec la base à 0,84 bar ; hydrosulfure d’ammonium, à 2,6, et eau, à 7,2.',
        'L’aspect des nuages, leur épaisseur et leurs couleurs sont inventés. Les couches suivent des hauteurs publiées, mais personne n’a photographié ces nuages de l’intérieur. La lumière est aussi un choix : elle baisse beaucoup moins qu’en réalité, pour qu’on voie quelque chose. Le Soleil a la taille qu’il a depuis la planète ; sa hauteur dans le ciel est choisie.',
        'Le mode Réaliste commence là où finit l’entrée de Galileo : à 0,35 bar et à 439 mètres par seconde. La sonde est comme celle de Galileo, parachute ouvert : sa résistance à l’air vient des vitesses et des densités qu’elle a mesurées. On suppose qu’elle est constante et qu’il n’y a pas de vent vertical.',
        'De 22 bar au centre, la pression, la température et la densité sont celles du modèle de référence de Militzer et Hubbard (2024), qui correspond à la gravité mesurée par la sonde Juno. Personne ne les a mesurées. À 22 bar, le modèle s’écarte de moins de 1 % de ce que Galileo a mesuré. La table s’arrête à environ 3 400 km du centre ; ensuite, ses dernières valeurs sont répétées.',
        'La profondeur de l’intérieur est comptée sur le rayon moyen, 69 894 km. Pour continuer là où s’arrêtent les mesures, elle est corrigée de 5 km, car la sonde est tombée près de l’équateur. Les passages entre les couches sont graduels, mais on ignore leur largeur : ici, elle est illustrative.',
        '« Modèle scientifique » signifie que tous les modèles comparés dans cette étude qui correspondent à Juno ont quelque chose de semblable. « Hypothèse », que certains se passent de cette couche ou ne s’accordent pas sur ce qui s’y trouve. L’accélération est un choix : sans elle, à 10 km/s, il faudrait presque deux heures pour arriver.',
      ],
      sources: [
        'Pression, température, densité, vent et vitesse : sonde Galileo, volume GP_0001. NASA, archives PDS',
        'Hauteurs des nuages : modèle d’Atreya (2003)',
        'Nuages rencontrés par Galileo : Ragent (1998), rapport de la NASA',
        'Histoire de la sonde Galileo. NASA',
        'Pourquoi il n’y a pas de sol : fiche de Jupiter. NASA',
        'Intérieur de 22 bar au centre : modèle de Militzer et Hubbard (2024), tables sur Zenodo',
        'Comparaison de modèles de 2 à 6 couches : Militzer et Hubbard (2024), Icarus',
        'Pourquoi on ne verrait rien : expérience avec du deutérium comprimé. Laboratoire national Lawrence Livermore',
      ],
      licence: 'Les tables viennent des archives planétaires de la NASA. Leur page n’indique pas de licence ; les auteurs sont cités. Celles de l’intérieur sont sous licence CC BY 4.0 ; elles sont réduites ici à environ 220 points. Toutes les images ont été faites pour ce site.',
      deep: {
        probeEnd: 'Fin de la sonde Galileo',
        debate: {
          molecularHydrogen: 'La théorie situe le passage à l’hydrogène métallique vers 100 GPa, mais les modèles sans pluie d’hélium le placent vers 500.',
          heliumRain: 'Certains modèles n’ont pas cette couche : l’hélium change d’un coup entre 350 et 550 GPa.',
          metallicHydrogen: 'S’il y avait un noyau compact, cette couche serait plus fine ou se fondrait dans ses voisines.',
          coreTransition: 'Dans d’autres modèles, le noyau dilué s’arrête d’un coup ; les auteurs pensent que cette limite durerait peu.',
          diluteCore: 'Selon le modèle, le noyau dilué atteint 42 % ou 60 % du rayon de la planète.',
        },
        coreDebate: 'Ici, d’autres modèles placent un noyau compact, de 3 masses terrestres au plus. Dans l’un d’eux, avec 2 masses, la pression centrale est d’environ 5 500 GPa.',
        centreTitle: 'Vous êtes arrivé au centre de Jupiter',
        centre: [
          'Il n’y a pas de boule solide à toucher : selon ce modèle, le centre est un fluide d’hydrogène et d’hélium mêlé d’éléments plus lourds.',
          'Seuls les 133 premiers kilomètres ont été mesurés. Le reste se déduit de la gravité de la planète et de calculs sur l’hydrogène comprimé.',
        ],
      },
    },
  },
};
