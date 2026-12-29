import sun from '../../data/sun.json';
import jupiter from '../../data/jupiter.json';
import profile from '../../assets/jupiter-descent/profile.json';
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
  sources: [
    'https://pds-atmospheres.nmsu.edu/PDS/data/gp_0001/',
    'https://public.websites.umich.edu/~atreya/Proceds/2003_Composition_Clouds.pdf',
    'https://ntrs.nasa.gov/citations/19980019300',
    'https://science.nasa.gov/mission/galileo-jupiter-atmospheric-probe',
    'https://science.nasa.gov/jupiter/jupiter-facts/',
  ],
  terms: [{ name: 'NASA PDS', url: 'https://pds-atmospheres.nmsu.edu/' }],
  texts: {
    es: {
      title: 'Descenso a la atmósfera de Júpiter',
      description: 'Bajada en 3D por las nubes de Júpiter, con la presión, la temperatura y la altitud de cada capa.',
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
      ],
      sources: [
        'Presión, temperatura, densidad, viento y velocidad: sonda Galileo, volumen GP_0001. NASA, archivo PDS',
        'Alturas de las nubes: modelo de Atreya (2003)',
        'Nubes que encontró Galileo: Ragent (1998), informe de la NASA',
        'Historia de la sonda Galileo. NASA',
        'Por qué no hay suelo: ficha de Júpiter. NASA',
      ],
      licence: 'Las tablas son del archivo planetario de la NASA. Su página no indica una licencia; se cita a los autores. Todas las imágenes son propias de este sitio.',
    },
    en: {
      title: 'Descent into the atmosphere of Jupiter',
      description: '3D descent through the clouds of Jupiter, with the pressure, temperature and altitude of each layer.',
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
      ],
      sources: [
        'Pressure, temperature, density, wind and speed: Galileo probe, volume GP_0001. NASA, PDS archive',
        'Cloud heights: model by Atreya (2003)',
        'Clouds found by Galileo: Ragent (1998), NASA report',
        'Story of the Galileo probe. NASA',
        'Why there is no ground: Jupiter facts page. NASA',
      ],
      licence: 'The tables come from NASA’s planetary archive. Their page does not state a licence; the authors are cited. All the images were made for this site.',
    },
    fr: {
      title: 'Descente dans l’atmosphère de Jupiter',
      description: 'Descente en 3D à travers les nuages de Jupiter, avec la pression, la température et l’altitude de chaque couche.',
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
      ],
      sources: [
        'Pression, température, densité, vent et vitesse : sonde Galileo, volume GP_0001. NASA, archives PDS',
        'Hauteurs des nuages : modèle d’Atreya (2003)',
        'Nuages rencontrés par Galileo : Ragent (1998), rapport de la NASA',
        'Histoire de la sonde Galileo. NASA',
        'Pourquoi il n’y a pas de sol : fiche de Jupiter. NASA',
      ],
      licence: 'Les tables viennent des archives planétaires de la NASA. Leur page n’indique pas de licence ; les auteurs sont cités. Toutes les images ont été faites pour ce site.',
    },
  },
};
