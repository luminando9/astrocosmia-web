import sun from '../../data/sun.json';
import saturn from '../../data/saturn.json';
import galileo from '../../assets/jupiter-descent/profile.json';
import profile from '../../assets/saturn-descent/profile.json';
import { apparentSize } from '../../surface/places/sky-position';
import type { Planet } from './planet';

/** El perfil se prepara con scripts/prepare-descents.mjs. */
export const planet: Planet = {
  fidelity: 'partial',
  latitude: 36.5,
  longitude: null,
  decimals: 1,
  profile,
  // La de la sonda Galileo: aquí no ha bajado ninguna.
  dragLoad: galileo.dragLoad,
  start: { explore: 0.09, realistic: 0.35, speed: 0 },
  clouds: [
    { id: 'ammonia', top: 1, base: 1.8, cover: 0.8, density: 0.06, size: 120, stretch: 2.6, relief: 0.6, light: [250, 232, 186], shade: [176, 140, 92] },
    { id: 'hydrosulfide', top: 3.8, base: 5.7, cover: 0.62, density: 0.08, size: 130, stretch: 2.2, relief: 0.75, light: [214, 176, 122], shade: [112, 82, 52] },
    { id: 'water', top: 12, base: 20, cover: 0.66, density: 0.08, size: 110, stretch: 1.5, relief: 0.95, light: [196, 184, 164], shade: [78, 70, 62] },
  ],
  air: { high: [128, 136, 140], horizon: [228, 206, 160], deep: [150, 112, 66], thick: 0.6, hazeLength: 330 },
  sun: {
    azimuth: 40,
    height: 32,
    size: apparentSize(sun.properties.meanRadius.value, saturn.properties.orbitalDistance.value),
    colour: [255, 247, 228],
  },
  sources: [
    'https://atmos.nmsu.edu/planetary_datasets/saturn_temppres.html',
    'https://public.websites.umich.edu/~atreya/Proceds/2003_Composition_Clouds.pdf',
    'https://arxiv.org/abs/1510.05690',
    'https://science.nasa.gov/saturn/facts/',
  ],
  terms: [{ name: 'NASA PDS', url: 'https://pds-atmospheres.nmsu.edu/' }],
  texts: {
    es: {
      title: 'Descenso a la atmósfera de Saturno',
      description: 'Bajada en 3D por las nubes de Saturno, con la presión, la temperatura y la altitud de cada capa.',
      sceneLabel: 'Nubes de Saturno en 3D, recreadas',
      back: 'Volver a Saturno',
      notice: 'Presión y temperatura: medidas hasta 1,3 bar y modeladas más abajo. Nubes: inventadas a partir de modelos.',
      end: 'El descenso acaba aquí, a 20 bar. No has tocado suelo, porque Saturno no tiene. Más abajo, la presión y la temperatura siguen subiendo hasta aplastar, fundir y evaporar cualquier nave.',
      about: [
        'La sonda Voyager 2 midió este perfil a unos 36 grados norte, al pasar detrás de Saturno: la atmósfera desvió su señal de radio. Llega hasta 1,3 bar. La altitud se cuenta desde el nivel de 1 bar, casi la presión del aire al nivel del mar en la Tierra.',
        'De ahí hasta 20 bar está modelado: es un cálculo propio que nadie ha revisado. Supone que la temperatura sube con la presión al mismo ritmo que midió Galileo en Júpiter a esa temperatura, y que el gas no cambia de composición. Las cifras reales pueden ser distintas. La gravedad, 9,97 m/s², sale de las altitudes de la tabla: es menor que la media del planeta por el giro y la latitud.',
        'Las nubes siguen modelos: amoníaco, con la base a 1,8 bar; hidrosulfuro de amonio, a 5,7, y agua, hacia 20. La profundidad cambia según cuánto se suponga que hay de cada gas. No se dibujan los anillos.',
        'El aspecto de las nubes, su grosor y sus colores son inventados. Las capas siguen unas alturas publicadas, pero nadie ha fotografiado estas nubes desde dentro. La luz también está elegida: al bajar se oscurece mucho menos que en la realidad, para que se vea algo. El Sol tiene el tamaño con que se ve desde el planeta; su altura en el cielo es elegida.',
        'En el modo Realista se suelta una sonda desde 0,35 bar, casi la presión a la que empezó el descenso medido de Galileo en Júpiter. Ninguna sonda ha bajado aquí. La sonda es como la de Galileo, con el paracaídas abierto: su resistencia al aire sale de las velocidades y densidades que midió. Se supone que es siempre la misma y que no hay viento vertical.',
      ],
      sources: [
        'Presión, temperatura y altitud: Voyager 2, Lindal y otros (1985). NASA, archivo PDS',
        'Base de la nube de agua: modelo de Atreya (2003)',
        'Las otras nubes: Fletcher y otros (2015)',
        'Por qué no hay suelo: ficha de Saturno. NASA',
      ],
      licence: 'Las tablas son del archivo planetario de la NASA. Su página no indica una licencia; se cita a los autores. Todas las imágenes son propias de este sitio.',
    },
    en: {
      title: 'Descent into the atmosphere of Saturn',
      description: '3D descent through the clouds of Saturn, with the pressure, temperature and altitude of each layer.',
      sceneLabel: 'Recreated 3D clouds of Saturn',
      back: 'Back to Saturn',
      notice: 'Pressure and temperature: measured down to 1.3 bar and modelled below. Clouds: invented from models.',
      end: 'The descent ends here, at 20 bar. You have not touched the ground, because Saturn has none. Farther down, pressure and temperature keep rising until they crush, melt and vaporise any spacecraft.',
      about: [
        'The Voyager 2 spacecraft measured this profile at about 36 degrees north, as it passed behind Saturn: the atmosphere bent its radio signal. It reaches 1.3 bar. Altitude is counted from the 1 bar level, close to the air pressure at sea level on Earth.',
        'From there to 20 bar it is modelled: it is our own calculation, which nobody has reviewed. It assumes that the temperature rises with pressure at the same rate that Galileo measured at Jupiter at that temperature, and that the composition of the gas does not change. The real figures may differ. Gravity, 9.97 m/s², comes from the altitudes in the table: it is lower than the average for the planet because of its spin and the latitude.',
        'The clouds follow models: ammonia, with its base at 1.8 bar; ammonium hydrosulfide, at 5.7, and water, at around 20. The depth depends on how much of each gas is assumed. The rings are not drawn.',
        'The look of the clouds, their thickness and their colours are invented. The layers follow published heights, but nobody has photographed these clouds from inside. The light is also a choice: it dims on the way down much less than in reality, so that something can be seen. The Sun has the size it has from the planet; its height in the sky is a choice.',
        'In Realistic mode a probe is released at 0.35 bar, close to the pressure where the measured descent of Galileo at Jupiter began. No probe has ever descended here. The probe is like Galileo’s, with its parachute open: its air resistance comes from the speeds and densities it measured. It is assumed to be constant, with no vertical wind.',
      ],
      sources: [
        'Pressure, temperature and altitude: Voyager 2, Lindal and others (1985). NASA, PDS archive',
        'Base of the water cloud: model by Atreya (2003)',
        'The other clouds: Fletcher and others (2015)',
        'Why there is no ground: Saturn facts page. NASA',
      ],
      licence: 'The tables come from NASA’s planetary archive. Their page does not state a licence; the authors are cited. All the images were made for this site.',
    },
    fr: {
      title: 'Descente dans l’atmosphère de Saturne',
      description: 'Descente en 3D à travers les nuages de Saturne, avec la pression, la température et l’altitude de chaque couche.',
      sceneLabel: 'Nuages de Saturne en 3D, recréés',
      back: 'Retour à Saturne',
      notice: 'Pression et température : mesurées jusqu’à 1,3 bar et modélisées plus bas. Nuages : inventés à partir de modèles.',
      end: 'La descente s’arrête ici, à 20 bar. Vous n’avez pas touché le sol, car Saturne n’en a pas. Plus bas, la pression et la température continuent de monter jusqu’à écraser, fondre et vaporiser n’importe quel engin.',
      about: [
        'La sonde Voyager 2 a mesuré ce profil à environ 36 degrés nord, en passant derrière Saturne : l’atmosphère a dévié son signal radio. Il va jusqu’à 1,3 bar. L’altitude est comptée depuis le niveau de 1 bar, presque la pression de l’air au niveau de la mer sur Terre.',
        'De là jusqu’à 20 bar, c’est modélisé : c’est notre propre calcul, que personne n’a relu. Il suppose que la température monte avec la pression au même rythme que Galileo a mesuré sur Jupiter à cette température, et que la composition du gaz ne change pas. Les chiffres réels peuvent être différents. La gravité, 9,97 m/s², vient des altitudes de la table : elle est plus faible que la moyenne de la planète à cause de la rotation et de la latitude.',
        'Les nuages suivent des modèles : ammoniac, avec la base à 1,8 bar ; hydrosulfure d’ammonium, à 5,7, et eau, vers 20. La profondeur dépend de la quantité supposée de chaque gaz. Les anneaux ne sont pas dessinés.',
        'L’aspect des nuages, leur épaisseur et leurs couleurs sont inventés. Les couches suivent des hauteurs publiées, mais personne n’a photographié ces nuages de l’intérieur. La lumière est aussi un choix : elle baisse beaucoup moins qu’en réalité, pour qu’on voie quelque chose. Le Soleil a la taille qu’il a depuis la planète ; sa hauteur dans le ciel est choisie.',
        'En mode Réaliste, une sonde est lâchée à 0,35 bar, presque la pression où a commencé la descente mesurée de Galileo sur Jupiter. Aucune sonde n’est descendue ici. La sonde est comme celle de Galileo, parachute ouvert : sa résistance à l’air vient des vitesses et des densités qu’elle a mesurées. On suppose qu’elle est constante et qu’il n’y a pas de vent vertical.',
      ],
      sources: [
        'Pression, température et altitude : Voyager 2, Lindal et d’autres auteurs (1985). NASA, archives PDS',
        'Base du nuage d’eau : modèle d’Atreya (2003)',
        'Les autres nuages : Fletcher et d’autres auteurs (2015)',
        'Pourquoi il n’y a pas de sol : fiche de Saturne. NASA',
      ],
      licence: 'Les tables viennent des archives planétaires de la NASA. Leur page n’indique pas de licence ; les auteurs sont cités. Toutes les images ont été faites pour ce site.',
    },
  },
};
