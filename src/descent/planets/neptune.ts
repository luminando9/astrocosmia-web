import sun from '../../data/sun.json';
import neptune from '../../data/neptune.json';
import galileo from '../../assets/jupiter-descent/profile.json';
import profile from '../../assets/neptune-descent/profile.json';
import { apparentSize } from '../../surface/places/sky-position';
import type { Planet } from './planet';

/** El perfil se prepara con scripts/prepare-descents.mjs. */
export const planet: Planet = {
  fidelity: 'partial',
  latitude: 60,
  longitude: null,
  decimals: 0,
  profile,
  // La de la sonda Galileo: aquí no ha bajado ninguna.
  dragLoad: galileo.dragLoad,
  start: { explore: 0.05, realistic: 0.35, speed: 0 },
  clouds: [
    { id: 'thinMethane', top: 0.16, base: 0.25, cover: 0.4, density: 0.09, size: 55, stretch: 4.5, relief: 0.6, light: [246, 250, 255], shade: [150, 180, 226] },
    { id: 'methaneHaze', top: 1, base: 2, cover: 0.84, density: 0.055, size: 110, stretch: 2.8, relief: 0.5, light: [190, 214, 246], shade: [62, 104, 178] },
    { id: 'deepHaze', top: 4, base: 7, cover: 0.8, density: 0.07, size: 115, stretch: 2, relief: 0.65, light: [124, 158, 204], shade: [28, 54, 108] },
  ],
  air: { high: [64, 112, 190], horizon: [134, 176, 232], deep: [30, 66, 136], thick: 0.5, hazeLength: 250 },
  sun: {
    azimuth: 40,
    height: 32,
    size: apparentSize(sun.properties.meanRadius.value, neptune.properties.orbitalDistance.value),
    colour: [255, 251, 244],
  },
  sources: [
    'https://atmos.nmsu.edu/planetary_datasets/neptune_temppres.html',
    'https://arxiv.org/abs/2201.04516',
    'https://arxiv.org/abs/2403.13399',
    'https://science.nasa.gov/resource/neptune-clouds-showing-vertical-relief/',
    'https://science.nasa.gov/neptune/neptune-facts/',
  ],
  terms: [{ name: 'NASA PDS', url: 'https://pds-atmospheres.nmsu.edu/' }],
  texts: {
    es: {
      title: 'Descenso a la atmósfera de Neptuno',
      description: 'Bajada en 3D por las nubes de Neptuno, con la presión, la temperatura y la altitud de cada capa.',
      sceneLabel: 'Nubes de Neptuno en 3D, recreadas',
      back: 'Volver a Neptuno',
      notice: 'Presión y temperatura: medidas hasta 6,3 bar y modeladas más abajo. Nubes: inventadas a partir de modelos.',
      end: 'El descenso acaba aquí, a 20 bar. No has tocado suelo, porque Neptuno no tiene. La atmósfera sigue hacia abajo y se funde poco a poco con agua y otros hielos fundidos.',
      about: [
        'La sonda Voyager 2 midió este perfil a unos 60 grados norte, al pasar detrás de Neptuno: la atmósfera desvió su señal de radio. Llega hasta 6,3 bar. La altitud se cuenta desde el nivel de 1 bar, casi la presión del aire al nivel del mar en la Tierra.',
        'De ahí hasta 20 bar está modelado: es un cálculo propio que nadie ha revisado. Supone que la temperatura sube con la presión al mismo ritmo que midió Galileo en Júpiter a esa temperatura, y que el gas no cambia de composición. Las cifras reales pueden ser distintas. La tabla no trae altitudes: todas están calculadas con la presión, la temperatura y la gravedad media del planeta.',
        'Las capas siguen un estudio hecho con telescopios: hielo fino de metano hacia 0,2 bar, bruma y hielo de metano entre 1 y 2, y otra capa más honda, quizá con hielo de sulfuro de hidrógeno, con la base a más de 5 o 7 bar. Aquí se dibuja entre 4 y 7.',
        'El aspecto de las nubes, su grosor y sus colores son inventados. Las capas siguen unas alturas publicadas, pero nadie ha fotografiado estas nubes desde dentro. La luz también está elegida: al bajar se oscurece mucho menos que en la realidad, para que se vea algo. El Sol tiene el tamaño con que se ve desde el planeta; su altura en el cielo es elegida.',
        'En el modo Realista se suelta una sonda desde 0,35 bar, casi la presión a la que empezó el descenso medido de Galileo en Júpiter. Ninguna sonda ha bajado aquí. La sonda es como la de Galileo, con el paracaídas abierto: su resistencia al aire sale de las velocidades y densidades que midió. Se supone que es siempre la misma y que no hay viento vertical.',
      ],
      sources: [
        'Presión y temperatura: Voyager 2, Lindal y otros (1990). NASA, archivo PDS',
        'Capas de bruma y nubes: Irwin y otros (2022)',
        'Latitud del perfil y proporción de helio: artículo arXiv 2403.13399',
        'Forma de las nubes altas, en franjas: foto PIA00058 de la Voyager 2. NASA/JPL',
        'Por qué no hay suelo: ficha de Neptuno. NASA',
      ],
      licence: 'Las tablas son del archivo planetario de la NASA. Su página no indica una licencia; se cita a los autores. Todas las imágenes son propias de este sitio.',
    },
    en: {
      title: 'Descent into the atmosphere of Neptune',
      description: '3D descent through the clouds of Neptune, with the pressure, temperature and altitude of each layer.',
      sceneLabel: 'Recreated 3D clouds of Neptune',
      back: 'Back to Neptune',
      notice: 'Pressure and temperature: measured down to 6.3 bar and modelled below. Clouds: invented from models.',
      end: 'The descent ends here, at 20 bar. You have not touched the ground, because Neptune has none. The atmosphere continues downwards and gradually merges into water and other melted ices.',
      about: [
        'The Voyager 2 spacecraft measured this profile at about 60 degrees north, as it passed behind Neptune: the atmosphere bent its radio signal. It reaches 6.3 bar. Altitude is counted from the 1 bar level, close to the air pressure at sea level on Earth.',
        'From there to 20 bar it is modelled: it is our own calculation, which nobody has reviewed. It assumes that the temperature rises with pressure at the same rate that Galileo measured at Jupiter at that temperature, and that the composition of the gas does not change. The real figures may differ. The table has no altitudes: all of them are calculated from the pressure, the temperature and the average gravity of the planet.',
        'The layers follow a study made with telescopes: thin methane ice at around 0.2 bar, haze and methane ice between 1 and 2, and another deeper layer, perhaps with hydrogen sulfide ice, with its base below the 5 to 7 bar level. Here it is drawn between 4 and 7.',
        'The look of the clouds, their thickness and their colours are invented. The layers follow published heights, but nobody has photographed these clouds from inside. The light is also a choice: it dims on the way down much less than in reality, so that something can be seen. The Sun has the size it has from the planet; its height in the sky is a choice.',
        'In Realistic mode a probe is released at 0.35 bar, close to the pressure where the measured descent of Galileo at Jupiter began. No probe has ever descended here. The probe is like Galileo’s, with its parachute open: its air resistance comes from the speeds and densities it measured. It is assumed to be constant, with no vertical wind.',
      ],
      sources: [
        'Pressure and temperature: Voyager 2, Lindal and others (1990). NASA, PDS archive',
        'Haze and cloud layers: Irwin and others (2022)',
        'Latitude of the profile and share of helium: article arXiv 2403.13399',
        'Shape of the high clouds, in streaks: Voyager 2 photograph PIA00058. NASA/JPL',
        'Why there is no ground: Neptune facts page. NASA',
      ],
      licence: 'The tables come from NASA’s planetary archive. Their page does not state a licence; the authors are cited. All the images were made for this site.',
    },
    fr: {
      title: 'Descente dans l’atmosphère de Neptune',
      description: 'Descente en 3D à travers les nuages de Neptune, avec la pression, la température et l’altitude de chaque couche.',
      sceneLabel: 'Nuages de Neptune en 3D, recréés',
      back: 'Retour à Neptune',
      notice: 'Pression et température : mesurées jusqu’à 6,3 bar et modélisées plus bas. Nuages : inventés à partir de modèles.',
      end: 'La descente s’arrête ici, à 20 bar. Vous n’avez pas touché le sol, car Neptune n’en a pas. L’atmosphère continue vers le bas et se fond peu à peu dans de l’eau et d’autres glaces fondues.',
      about: [
        'La sonde Voyager 2 a mesuré ce profil à environ 60 degrés nord, en passant derrière Neptune : l’atmosphère a dévié son signal radio. Il va jusqu’à 6,3 bar. L’altitude est comptée depuis le niveau de 1 bar, presque la pression de l’air au niveau de la mer sur Terre.',
        'De là jusqu’à 20 bar, c’est modélisé : c’est notre propre calcul, que personne n’a relu. Il suppose que la température monte avec la pression au même rythme que Galileo a mesuré sur Jupiter à cette température, et que la composition du gaz ne change pas. Les chiffres réels peuvent être différents. La table ne donne pas d’altitudes : toutes sont calculées avec la pression, la température et la gravité moyenne de la planète.',
        'Les couches suivent une étude faite avec des télescopes : fine glace de méthane vers 0,2 bar, brume et glace de méthane entre 1 et 2, et une autre couche plus profonde, peut-être avec de la glace de sulfure d’hydrogène, dont la base est à plus de 5 ou 7 bar. Ici, elle est dessinée entre 4 et 7.',
        'L’aspect des nuages, leur épaisseur et leurs couleurs sont inventés. Les couches suivent des hauteurs publiées, mais personne n’a photographié ces nuages de l’intérieur. La lumière est aussi un choix : elle baisse beaucoup moins qu’en réalité, pour qu’on voie quelque chose. Le Soleil a la taille qu’il a depuis la planète ; sa hauteur dans le ciel est choisie.',
        'En mode Réaliste, une sonde est lâchée à 0,35 bar, presque la pression où a commencé la descente mesurée de Galileo sur Jupiter. Aucune sonde n’est descendue ici. La sonde est comme celle de Galileo, parachute ouvert : sa résistance à l’air vient des vitesses et des densités qu’elle a mesurées. On suppose qu’elle est constante et qu’il n’y a pas de vent vertical.',
      ],
      sources: [
        'Pression et température : Voyager 2, Lindal et d’autres auteurs (1990). NASA, archives PDS',
        'Couches de brume et de nuages : Irwin et d’autres auteurs (2022)',
        'Latitude du profil et proportion d’hélium : article arXiv 2403.13399',
        'Forme des nuages élevés, en bandes : photo PIA00058 de Voyager 2. NASA/JPL',
        'Pourquoi il n’y a pas de sol : fiche de Neptune. NASA',
      ],
      licence: 'Les tables viennent des archives planétaires de la NASA. Leur page n’indique pas de licence ; les auteurs sont cités. Toutes les images ont été faites pour ce site.',
    },
  },
};
