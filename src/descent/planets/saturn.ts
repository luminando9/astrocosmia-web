import sun from '../../data/sun.json';
import saturn from '../../data/saturn.json';
import galileo from '../../assets/jupiter-descent/profile.json';
import interior from '../../assets/saturn-descent/interior.json';
import profile from '../../assets/saturn-descent/profile.json';
import type { Body } from '../../schema/body';
import { apparentSize } from '../../surface/places/sky-position';
import type { Planet } from './planet';

/** El perfil se prepara con scripts/prepare-descents.mjs. */
export const planet: Planet = {
  fidelity: 'partial',
  latitude: [-30, 30],
  longitude: null,
  decimals: 0,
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
  deep: {
    // La ficha ya comprueba estos datos al compilar.
    layers: saturn.layers as unknown as Body['layers'],
    table: interior,
    seed: 27,
    about: {
      envelope: { certainty: 'model', look: { strata: 0, drops: 0, specks: 0, flow: 1, clear: 0.6 } },
      diluteCore: { certainty: 'hypothesis', look: { strata: 0.8, drops: 0, specks: 0.8, flow: 0.25, clear: 0.6 } },
    },
    source: { name: 'Movshovitz et al. (2020), Dryad', url: 'https://doi.org/10.7291/D1P07G' },
    comparison: { name: 'Fortney et al. (2023)', url: 'https://arxiv.org/abs/2304.09215' },
  },
  sources: [
    'https://doi.org/10.5281/zenodo.10103328',
    'https://public.websites.umich.edu/~atreya/Proceds/2003_Composition_Clouds.pdf',
    'https://arxiv.org/abs/1510.05690',
    'https://science.nasa.gov/saturn/facts/',
    'https://doi.org/10.7291/D1P07G',
    'https://arxiv.org/abs/2104.13385',
    'https://arxiv.org/abs/2304.09215',
    'https://lasers.llnl.gov/news/nif-reveals-how-hydrogen-becomes-metallic-giant-planets',
  ],
  terms: [{ name: 'Fletcher et al. (2023)', url: 'https://arxiv.org/abs/2309.06052' }, { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }],
  texts: {
    es: {
      title: 'Descenso al centro de Saturno',
      description: 'Viaje en 3D por las nubes y el interior de Saturno hasta su centro, con la presión, la temperatura y la densidad de cada capa.',
      sceneLabel: 'Nubes de Saturno en 3D, recreadas',
      back: 'Volver a Saturno',
      notice: 'Presión y temperatura: medidas hasta 0,8 bar y modeladas más abajo. Nubes: inventadas a partir de modelos.',
      end: 'La caída simulada acaba aquí, a 20 bar. No has tocado suelo, porque Saturno no tiene. Más abajo, la presión y la temperatura siguen subiendo hasta aplastar, fundir y evaporar cualquier nave.',
      about: [
        'Este perfil es una media de lo que midió la sonda Cassini, a partir del calor que emite Saturno en el infrarrojo. Por debajo del nivel de 0,05 bar es la media entre 30 grados sur y 30 norte; por encima, la de todas las latitudes observadas. Está medido hasta unos 0,8 bar. La altitud se cuenta desde el nivel de 1 bar, casi la presión del aire al nivel del mar en la Tierra.',
        'De ahí hasta 20 bar está modelado: es un cálculo propio que nadie ha revisado. Supone que la temperatura sube con la presión al mismo ritmo que midió Galileo en Júpiter a esa temperatura, y que el gas no cambia de composición. Las cifras reales pueden ser distintas. La gravedad, 8,91 m/s², sale de las altitudes de la tabla: es menor que la media del planeta porque el giro la reduce cerca del ecuador.',
        'Las nubes siguen modelos: amoníaco, con la base a 1,8 bar; hidrosulfuro de amonio, a 5,7, y agua, hacia 20. La profundidad cambia según cuánto se suponga que hay de cada gas. No se dibujan los anillos.',
        'El aspecto de las nubes, su grosor y sus colores son inventados. Las capas siguen unas alturas publicadas, pero nadie ha fotografiado estas nubes desde dentro. La luz también está elegida: al bajar se oscurece mucho menos que en la realidad, para que se vea algo. El Sol tiene el tamaño con que se ve desde el planeta; su altura en el cielo es elegida.',
        'En el modo Realista se suelta una sonda desde 0,35 bar, casi la presión a la que empezó el descenso medido de Galileo en Júpiter. Ninguna sonda ha bajado aquí. La sonda es como la de Galileo, con el paracaídas abierto: su resistencia al aire sale de las velocidades y densidades que midió. Se supone que es siempre la misma y que no hay viento vertical.',
        'De 20 bar al centro, la presión y la densidad salen de Movshovitz y otros (2020): miles de perfiles que encajan con la gravedad que midió la sonda Cassini. Aquí se toma el valor central de 800 de ellos. La presión la calculamos nosotros con el peso de lo que hay encima, menos lo que alivia el giro; en el perfil que los autores ponen de ejemplo, sale la suya.',
        'La temperatura no está en esa tabla: el panel enseña la de los límites de cada capa, y la del centro queda pendiente. Las capas son las de Mankovich y Fuller (2021). La profundidad se cuenta sobre el radio medio, 58 232 km, y se corrige en 28 km. A 20 bar, la densidad de la tabla y la de nuestro cálculo se separan menos de un 1 %. El paso al núcleo es gradual, y su anchura aquí es ilustrativa.',
        '«Modelo científico» significa que los modelos comparados coinciden en lo principal. «Hipótesis», que hay modelos sin esa capa que también encajan con las medidas, o que es un cálculo propio. Los colores, las formas y la aceleración son una elección.',
      ],
      sources: [
        'Presión, temperatura y altitud: Cassini, atmósfera de referencia de Fletcher y otros (2023), en Zenodo',
        'Base de la nube de agua: modelo de Atreya (2003)',
        'Las otras nubes: Fletcher y otros (2015)',
        'Por qué no hay suelo: ficha de Saturno. NASA',
        'Interior: muestra de Movshovitz y otros (2020), en Dryad',
        'Capas del interior: Mankovich y Fuller (2021)',
        'Temperatura en el borde del núcleo y comparación de modelos: Fortney y otros (2023)',
        'Por qué no se vería nada: experimento con deuterio comprimido. Laboratorio Nacional Lawrence Livermore',
      ],
      licence: 'Las tablas de la atmósfera y del interior tienen licencia CC BY 4.0; aquí se han reducido y convertido. Todas las imágenes son propias de este sitio.',
      deep: {
        probeEnd: 'Fin de las medidas de la Cassini',
        measured: 'Deducido del calor que emite Saturno, medido por la Cassini.',
        debate: {
          envelope: 'El hidrógeno pasa a ser metálico dentro de esta capa, pero las fuentes no dan dónde: aquí no se dibuja.',
          diluteCore: 'Las ondas de los anillos indican un núcleo diluido, pero otros modelos que encajan con la gravedad ponen uno compacto. En su borde, el estudio que da su tamaño calcula 100 GPa, y el de estas cifras, 170.',
        },
        centreTitle: 'Has llegado al centro de Saturno',
        centre: [
          'No hay una bola sólida que tocar: según este modelo, el centro es una mezcla fluida de hidrógeno, helio, roca y hielo.',
          'La presión no está clara: dos de cada tres perfiles dan entre 1500 y 2500 GPa. Solo están medidas las capas altas de la atmósfera; el resto se deduce de la gravedad y de las ondas de los anillos.',
        ],
      },
    },
    en: {
      title: 'Descent to the centre of Saturn',
      description: '3D journey through the clouds and the interior of Saturn to its centre, with the pressure, temperature and density of each layer.',
      sceneLabel: 'Recreated 3D clouds of Saturn',
      back: 'Back to Saturn',
      notice: 'Pressure and temperature: measured down to 0.8 bar and modelled below. Clouds: invented from models.',
      end: 'The simulated fall ends here, at 20 bar. You have not touched the ground, because Saturn has none. Farther down, pressure and temperature keep rising until they crush, melt and vaporise any spacecraft.',
      about: [
        'This profile is an average of what the Cassini spacecraft measured from the heat that Saturn gives off in the infrared. Below the 0.05 bar level it is the average between 30 degrees south and 30 north; above it, that of all the latitudes observed. It is measured down to about 0.8 bar. Altitude is counted from the 1 bar level, close to the air pressure at sea level on Earth.',
        'From there to 20 bar it is modelled: it is our own calculation, which nobody has reviewed. It assumes that the temperature rises with pressure at the same rate that Galileo measured at Jupiter at that temperature, and that the composition of the gas does not change. The real figures may differ. Gravity, 8.91 m/s², comes from the altitudes in the table: it is lower than the average for the planet because the spin reduces it near the equator.',
        'The clouds follow models: ammonia, with its base at 1.8 bar; ammonium hydrosulfide, at 5.7, and water, at around 20. The depth depends on how much of each gas is assumed. The rings are not drawn.',
        'The look of the clouds, their thickness and their colours are invented. The layers follow published heights, but nobody has photographed these clouds from inside. The light is also a choice: it dims on the way down much less than in reality, so that something can be seen. The Sun has the size it has from the planet; its height in the sky is a choice.',
        'In Realistic mode a probe is released at 0.35 bar, close to the pressure where the measured descent of Galileo at Jupiter began. No probe has ever descended here. The probe is like Galileo’s, with its parachute open: its air resistance comes from the speeds and densities it measured. It is assumed to be constant, with no vertical wind.',
        'From 20 bar to the centre, pressure and density come from Movshovitz and others (2020): thousands of profiles that fit the gravity measured by the Cassini spacecraft. The middle value of 800 of them is used here. We calculate the pressure from the weight of what lies above, minus the relief from the spin; for the profile the authors give as an example, it matches theirs.',
        'The temperature is not in that table: the panel shows the one at the limits of each layer, and the one at the centre is still to be verified. The layers are those of Mankovich and Fuller (2021). Depth is counted along the mean radius, 58,232 km, and corrected by 28 km. At 20 bar, the density of the table and that of our calculation differ by less than 1%. The change to the core is gradual, and its width here is illustrative.',
        '“Scientific model” means that the compared models agree on the essentials. “Hypothesis” means that some models without that layer also fit the measurements, or that it is our own calculation. The colours, the shapes and the acceleration are a choice.',
      ],
      sources: [
        'Pressure, temperature and altitude: Cassini, reference atmosphere by Fletcher and others (2023), on Zenodo',
        'Base of the water cloud: model by Atreya (2003)',
        'The other clouds: Fletcher and others (2015)',
        'Why there is no ground: Saturn facts page. NASA',
        'Interior: sample by Movshovitz and others (2020), on Dryad',
        'Layers of the interior: Mankovich and Fuller (2021)',
        'Temperature at the edge of the core and comparison of models: Fortney and others (2023)',
        'Why nothing would be visible: experiment with compressed deuterium. Lawrence Livermore National Laboratory',
      ],
      licence: 'The tables for the atmosphere and the interior have a CC BY 4.0 licence; here they are reduced and converted. All the images were made for this site.',
      deep: {
        probeEnd: 'End of Cassini’s measurements',
        measured: 'Deduced from the heat Saturn gives off, measured by Cassini.',
        debate: {
          envelope: 'Hydrogen becomes metallic inside this layer, but the sources do not say where: it is not drawn here.',
          diluteCore: 'Waves in the rings point to a dilute core, but other models that fit the gravity have a compact one. At its edge, the study that gives its size calculates 100 GPa, and the one behind these figures, 170.',
        },
        centreTitle: 'You have reached the centre of Saturn',
        centre: [
          'There is no solid ball to touch: according to this model, the centre is a fluid mixture of hydrogen, helium, rock and ice.',
          'The pressure is not certain: two out of three profiles give between 1,500 and 2,500 GPa. Only the upper layers of the atmosphere have been measured; the rest is deduced from the gravity and from waves in the rings.',
        ],
      },
    },
    fr: {
      title: 'Descente au centre de Saturne',
      description: 'Voyage en 3D à travers les nuages et l’intérieur de Saturne jusqu’à son centre, avec la pression, la température et la densité de chaque couche.',
      sceneLabel: 'Nuages de Saturne en 3D, recréés',
      back: 'Retour à Saturne',
      notice: 'Pression et température : mesurées jusqu’à 0,8 bar et modélisées plus bas. Nuages : inventés à partir de modèles.',
      end: 'La chute simulée s’arrête ici, à 20 bar. Vous n’avez pas touché le sol, car Saturne n’en a pas. Plus bas, la pression et la température continuent de monter jusqu’à écraser, fondre et vaporiser n’importe quel engin.',
      about: [
        'Ce profil est une moyenne de ce que la sonde Cassini a mesuré à partir de la chaleur que Saturne émet dans l’infrarouge. Sous le niveau de 0,05 bar, c’est la moyenne entre 30 degrés sud et 30 nord ; au-dessus, celle de toutes les latitudes observées. Il est mesuré jusqu’à environ 0,8 bar. L’altitude est comptée depuis le niveau de 1 bar, presque la pression de l’air au niveau de la mer sur Terre.',
        'De là jusqu’à 20 bar, c’est modélisé : c’est notre propre calcul, que personne n’a relu. Il suppose que la température monte avec la pression au même rythme que Galileo a mesuré sur Jupiter à cette température, et que la composition du gaz ne change pas. Les chiffres réels peuvent être différents. La gravité, 8,91 m/s², vient des altitudes de la table : elle est plus faible que la moyenne de la planète, car la rotation la réduit près de l’équateur.',
        'Les nuages suivent des modèles : ammoniac, avec la base à 1,8 bar ; hydrosulfure d’ammonium, à 5,7, et eau, vers 20. La profondeur dépend de la quantité supposée de chaque gaz. Les anneaux ne sont pas dessinés.',
        'L’aspect des nuages, leur épaisseur et leurs couleurs sont inventés. Les couches suivent des hauteurs publiées, mais personne n’a photographié ces nuages de l’intérieur. La lumière est aussi un choix : elle baisse beaucoup moins qu’en réalité, pour qu’on voie quelque chose. Le Soleil a la taille qu’il a depuis la planète ; sa hauteur dans le ciel est choisie.',
        'En mode Réaliste, une sonde est lâchée à 0,35 bar, presque la pression où a commencé la descente mesurée de Galileo sur Jupiter. Aucune sonde n’est descendue ici. La sonde est comme celle de Galileo, parachute ouvert : sa résistance à l’air vient des vitesses et des densités qu’elle a mesurées. On suppose qu’elle est constante et qu’il n’y a pas de vent vertical.',
        'De 20 bar au centre, la pression et la densité viennent de Movshovitz et d’autres auteurs (2020) : des milliers de profils qui correspondent à la gravité mesurée par la sonde Cassini. On prend ici la valeur centrale de 800 d’entre eux. Nous calculons la pression avec le poids de ce qui se trouve au-dessus, moins ce qu’allège la rotation ; pour le profil donné en exemple par les auteurs, on retrouve la leur.',
        'La température n’est pas dans cette table : le panneau montre celle des limites de chaque couche, et celle du centre reste à vérifier. Les couches sont celles de Mankovich et Fuller (2021). La profondeur est comptée sur le rayon moyen, 58 232 km, et corrigée de 28 km. À 20 bar, la densité de la table et celle de notre calcul diffèrent de moins de 1 %. Le passage au noyau est graduel, et sa largeur est ici illustrative.',
        '« Modèle scientifique » signifie que les modèles comparés s’accordent sur l’essentiel. « Hypothèse », que des modèles sans cette couche correspondent aussi aux mesures, ou que c’est notre propre calcul. Les couleurs, les formes et l’accélération sont un choix.',
      ],
      sources: [
        'Pression, température et altitude : Cassini, atmosphère de référence de Fletcher et d’autres auteurs (2023), sur Zenodo',
        'Base du nuage d’eau : modèle d’Atreya (2003)',
        'Les autres nuages : Fletcher et d’autres auteurs (2015)',
        'Pourquoi il n’y a pas de sol : fiche de Saturne. NASA',
        'Intérieur : échantillon de Movshovitz et d’autres auteurs (2020), sur Dryad',
        'Couches de l’intérieur : Mankovich et Fuller (2021)',
        'Température au bord du noyau et comparaison de modèles : Fortney et d’autres auteurs (2023)',
        'Pourquoi on ne verrait rien : expérience avec du deutérium comprimé. Laboratoire national Lawrence Livermore',
      ],
      licence: 'Les tables de l’atmosphère et de l’intérieur sont sous licence CC BY 4.0 ; elles sont ici réduites et converties. Toutes les images ont été faites pour ce site.',
      deep: {
        probeEnd: 'Fin des mesures de Cassini',
        measured: 'Déduit de la chaleur émise par Saturne, mesurée par Cassini.',
        debate: {
          envelope: 'L’hydrogène devient métallique dans cette couche, mais les sources ne disent pas où : ce n’est pas dessiné ici.',
          diluteCore: 'Les ondes des anneaux indiquent un noyau dilué, mais d’autres modèles qui correspondent à la gravité en ont un compact. À son bord, l’étude qui donne sa taille calcule 100 GPa, et celle de ces chiffres, 170.',
        },
        centreTitle: 'Vous êtes arrivé au centre de Saturne',
        centre: [
          'Il n’y a pas de boule solide à toucher : selon ce modèle, le centre est un mélange fluide d’hydrogène, d’hélium, de roche et de glace.',
          'La pression n’est pas certaine : deux profils sur trois donnent entre 1 500 et 2 500 GPa. Seules les couches hautes de l’atmosphère ont été mesurées ; le reste se déduit de la gravité et des ondes des anneaux.',
        ],
      },
    },
  },
};
