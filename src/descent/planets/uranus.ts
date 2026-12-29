import sun from '../../data/sun.json';
import uranus from '../../data/uranus.json';
import galileo from '../../assets/jupiter-descent/profile.json';
import interior from '../../assets/uranus-descent/interior.json';
import profile from '../../assets/uranus-descent/profile.json';
import type { Body } from '../../schema/body';
import { apparentSize } from '../../surface/places/sky-position';
import type { Planet } from './planet';

/** El perfil se prepara con scripts/prepare-descents.mjs. */
export const planet: Planet = {
  fidelity: 'partial',
  latitude: -4,
  longitude: null,
  decimals: 0,
  profile,
  // La de la sonda Galileo: aquí no ha bajado ninguna.
  dragLoad: galileo.dragLoad,
  start: { explore: 0.05, realistic: 0.35, speed: 0 },
  clouds: [
    { id: 'methaneHaze', top: 1, base: 2, cover: 0.86, density: 0.055, size: 120, stretch: 2.6, relief: 0.45, light: [214, 240, 240], shade: [96, 158, 170] },
    { id: 'deepHaze', top: 4, base: 7, cover: 0.8, density: 0.07, size: 120, stretch: 2, relief: 0.6, light: [158, 196, 192], shade: [44, 88, 98] },
  ],
  air: { high: [96, 168, 190], horizon: [176, 222, 226], deep: [52, 118, 134], thick: 0.55, hazeLength: 260 },
  sun: {
    azimuth: 40,
    height: 32,
    size: apparentSize(sun.properties.meanRadius.value, uranus.properties.orbitalDistance.value),
    colour: [255, 250, 240],
  },
  deep: {
    // La ficha ya comprueba estos datos al compilar.
    layers: uranus.layers as unknown as Body['layers'],
    table: interior,
    seed: 28,
    about: {
      envelope: { certainty: 'model', look: { strata: 0, drops: 0, specks: 0, flow: 1, clear: 0.6 } },
      waterLayer: { certainty: 'hypothesis', look: { strata: 0, drops: 0, specks: 0, flow: 1.3, clear: 0.9 } },
      carbonLayer: { certainty: 'hypothesis', look: { strata: 1, drops: 0, specks: 0.3, flow: 0.25, clear: 0.6 } },
      rockyCore: { certainty: 'hypothesis', look: { strata: 0, drops: 0, specks: 0, flow: 0, clear: 0 } },
    },
    source: { name: 'Militzer (2024), Zenodo', url: 'https://doi.org/10.5281/zenodo.13937364' },
    comparison: { name: 'Morf & Helled (2025)', url: 'https://arxiv.org/abs/2510.00175' },
  },
  sources: [
    'https://atmos.nmsu.edu/planetary_datasets/uranus_temppres.html',
    'https://arxiv.org/abs/2201.04516',
    'https://arxiv.org/abs/2403.13399',
    'https://science.nasa.gov/uranus/facts/',
    'https://doi.org/10.5281/zenodo.13937364',
    'https://doi.org/10.1073/pnas.2403981121',
    'https://arxiv.org/abs/2510.00175',
    'https://arxiv.org/abs/2412.06010',
    'https://lasers.llnl.gov/news/nif-reveals-how-hydrogen-becomes-metallic-giant-planets',
  ],
  terms: [{ name: 'NASA PDS', url: 'https://pds-atmospheres.nmsu.edu/' }, { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }],
  texts: {
    es: {
      title: 'Descenso al centro de Urano',
      description: 'Viaje en 3D por las nubes y el interior de Urano hasta su centro, con la presión, la temperatura y la densidad de cada capa.',
      sceneLabel: 'Nubes de Urano en 3D, recreadas',
      back: 'Volver a Urano',
      notice: 'Presión y temperatura: medidas hasta 2,3 bar y modeladas más abajo. Nubes: inventadas a partir de modelos.',
      end: 'La caída simulada acaba aquí, a 20 bar. No has tocado suelo, porque Urano no tiene. Más abajo, la presión y la temperatura siguen subiendo: ninguna nave saldría entera.',
      about: [
        'La sonda Voyager 2 midió este perfil entre 2 y 6 grados sur, al pasar detrás de Urano: la atmósfera desvió su señal de radio. Llega hasta 2,3 bar. La altitud se cuenta desde el nivel de 1 bar, casi la presión del aire al nivel del mar en la Tierra.',
        'De ahí hasta 20 bar está modelado: es un cálculo propio que nadie ha revisado. Supone que la temperatura sube con la presión al mismo ritmo que midió Galileo en Júpiter a esa temperatura, y que el gas no cambia de composición. Las cifras reales pueden ser distintas. La gravedad, 8,62 m/s², sale de las altitudes de la tabla.',
        'Las capas siguen un estudio hecho con telescopios: bruma y hielo de metano entre 1 y 2 bar, y otra capa más honda, quizá con hielo de sulfuro de hidrógeno, con la base a más de 5 o 7 bar. Aquí se dibuja entre 4 y 7.',
        'El aspecto de las nubes, su grosor y sus colores son inventados. Las capas siguen unas alturas publicadas, pero nadie ha fotografiado estas nubes desde dentro. La luz también está elegida: al bajar se oscurece mucho menos que en la realidad, para que se vea algo. El Sol tiene el tamaño con que se ve desde el planeta; su altura en el cielo es elegida.',
        'En el modo Realista se suelta una sonda desde 0,35 bar, casi la presión a la que empezó el descenso medido de Galileo en Júpiter. Ninguna sonda ha bajado aquí. La sonda es como la de Galileo, con el paracaídas abierto: su resistencia al aire sale de las velocidades y densidades que midió. Se supone que es siempre la misma y que no hay viento vertical.',
        'De 20 bar al centro, la presión y la densidad son las del modelo de Militzer (2024), que encaja con la gravedad del planeta. Sus tablas no dan la temperatura: el panel enseña la de los límites de cada capa, según el mismo estudio, y la del centro queda pendiente. Donde se unen, a 20 bar, la densidad del modelo y la de nuestro cálculo se separan un 8 %.',
        'La profundidad del interior se cuenta sobre el radio medio, 25 388 km, y se corrige en 15 km para que siga donde acaba el perfil. La tabla acaba a unos 200 km del centro, y desde ahí se repiten sus últimos valores.',
        '«Modelo científico» significa que los modelos comparados coinciden en lo principal. «Hipótesis», que hay modelos sin esa capa que también encajan con las medidas, o que es un cálculo propio. Los colores, las formas y la aceleración son una elección.',
      ],
      sources: [
        'Presión, temperatura y altitud: Voyager 2, Lindal y otros (1987). NASA, archivo PDS',
        'Capas de bruma y nubes: Irwin y otros (2022)',
        'Latitud del perfil: artículo arXiv 2403.13399',
        'Por qué no hay suelo: ficha de Urano. NASA',
        'Interior: modelo de Militzer (2024), tablas en Zenodo',
        'Capas y temperaturas: Militzer (2024), PNAS',
        'Otros modelos: Morf y Helled (2025)',
        'Modelos con cambios suaves: Lin y otros (2024)',
        'Por qué no se vería nada: experimento con deuterio comprimido. Laboratorio Nacional Lawrence Livermore',
      ],
      licence: 'Las tablas son del archivo planetario de la NASA. Su página no indica una licencia; se cita a los autores. Las del interior tienen licencia CC BY 4.0; aquí se han reducido y convertido. Todas las imágenes son propias de este sitio.',
      deep: {
        probeEnd: 'Fin de las medidas de la Voyager 2',
        measured: 'Deducido de cómo la atmósfera desvió la radio de la Voyager 2.',
        debate: {
          envelope: 'En otros modelos que encajan con las medidas, el gas no termina de golpe: la mezcla cambia poco a poco.',
          waterLayer: 'Muchos modelos tienen agua fluida que conduce la electricidad, pero unos ponen mucha más agua que roca y otros, al revés.',
          carbonLayer: 'Esta capa supone que el agua se separa del carbono y del nitrógeno, como del aceite; otros modelos los dejan mezclados.',
          rockyCore: 'Otros cálculos del mismo autor dan un núcleo mucho menor o ninguno, y un interior más frío.',
        },
        centreTitle: 'Has llegado al centro de Urano',
        centre: [
          'En este modelo, el centro es un núcleo de roca y hierro a unos 800 GPa. Nadie sabe si existe, y su temperatura está pendiente de verificar.',
          'Solo está medida la parte alta de la atmósfera. El resto se deduce de la gravedad y del campo magnético que midió la Voyager 2, y encajan interiores muy distintos.',
        ],
      },
    },
    en: {
      title: 'Descent to the centre of Uranus',
      description: '3D journey through the clouds and the interior of Uranus to its centre, with the pressure, temperature and density of each layer.',
      sceneLabel: 'Recreated 3D clouds of Uranus',
      back: 'Back to Uranus',
      notice: 'Pressure and temperature: measured down to 2.3 bar and modelled below. Clouds: invented from models.',
      end: 'The simulated fall ends here, at 20 bar. You have not touched the ground, because Uranus has none. Farther down, pressure and temperature keep rising: no spacecraft would come out in one piece.',
      about: [
        'The Voyager 2 spacecraft measured this profile between 2 and 6 degrees south, as it passed behind Uranus: the atmosphere bent its radio signal. It reaches 2.3 bar. Altitude is counted from the 1 bar level, close to the air pressure at sea level on Earth.',
        'From there to 20 bar it is modelled: it is our own calculation, which nobody has reviewed. It assumes that the temperature rises with pressure at the same rate that Galileo measured at Jupiter at that temperature, and that the composition of the gas does not change. The real figures may differ. Gravity, 8.62 m/s², comes from the altitudes in the table.',
        'The layers follow a study made with telescopes: haze and methane ice between 1 and 2 bar, and another deeper layer, perhaps with hydrogen sulfide ice, with its base below the 5 to 7 bar level. Here it is drawn between 4 and 7.',
        'The look of the clouds, their thickness and their colours are invented. The layers follow published heights, but nobody has photographed these clouds from inside. The light is also a choice: it dims on the way down much less than in reality, so that something can be seen. The Sun has the size it has from the planet; its height in the sky is a choice.',
        'In Realistic mode a probe is released at 0.35 bar, close to the pressure where the measured descent of Galileo at Jupiter began. No probe has ever descended here. The probe is like Galileo’s, with its parachute open: its air resistance comes from the speeds and densities it measured. It is assumed to be constant, with no vertical wind.',
        'From 20 bar to the centre, pressure and density are those of the model by Militzer (2024), which fits the planet’s gravity. Its tables do not give the temperature: the panel shows the one at the limits of each layer, from the same study, and the one at the centre is still to be verified. Where they meet, at 20 bar, the density of the model and that of our calculation differ by 8%.',
        'Depth in the interior is counted along the mean radius, 25,388 km, and corrected by 15 km to continue where the profile ends. The table ends about 200 km from the centre, and its last values are repeated from there on.',
        '“Scientific model” means that the compared models agree on the essentials. “Hypothesis” means that some models without that layer also fit the measurements, or that it is our own calculation. The colours, the shapes and the acceleration are a choice.',
      ],
      sources: [
        'Pressure, temperature and altitude: Voyager 2, Lindal and others (1987). NASA, PDS archive',
        'Haze and cloud layers: Irwin and others (2022)',
        'Latitude of the profile: article arXiv 2403.13399',
        'Why there is no ground: Uranus facts page. NASA',
        'Interior: model by Militzer (2024), tables on Zenodo',
        'Layers and temperatures: Militzer (2024), PNAS',
        'Other models: Morf and Helled (2025)',
        'Models with smooth changes: Lin and others (2024)',
        'Why nothing would be visible: experiment with compressed deuterium. Lawrence Livermore National Laboratory',
      ],
      licence: 'The tables come from NASA’s planetary archive. Their page does not state a licence; the authors are cited. Those of the interior have a CC BY 4.0 licence; here they are reduced and converted. All the images were made for this site.',
      deep: {
        probeEnd: 'End of Voyager 2’s measurements',
        measured: 'Deduced from how the atmosphere bent Voyager 2’s radio signal.',
        debate: {
          envelope: 'In other models that fit the measurements, the gas does not end abruptly: the mixture changes little by little.',
          waterLayer: 'Many models have fluid water that conducts electricity, but some have far more water than rock and others, the opposite.',
          carbonLayer: 'This layer assumes that water separates from carbon and nitrogen, as it does from oil; other models keep them mixed.',
          rockyCore: 'Other calculations by the same author give a much smaller core or none, and a colder interior.',
        },
        centreTitle: 'You have reached the centre of Uranus',
        centre: [
          'In this model, the centre is a core of rock and iron at about 800 GPa. Nobody knows whether it exists, and its temperature is still to be verified.',
          'Only the upper part of the atmosphere has been measured. The rest is deduced from the gravity and the magnetic field measured by Voyager 2, and very different interiors fit them.',
        ],
      },
    },
    fr: {
      title: 'Descente au centre d’Uranus',
      description: 'Voyage en 3D à travers les nuages et l’intérieur d’Uranus jusqu’à son centre, avec la pression, la température et la densité de chaque couche.',
      sceneLabel: 'Nuages d’Uranus en 3D, recréés',
      back: 'Retour à Uranus',
      notice: 'Pression et température : mesurées jusqu’à 2,3 bar et modélisées plus bas. Nuages : inventés à partir de modèles.',
      end: 'La chute simulée s’arrête ici, à 20 bar. Vous n’avez pas touché le sol, car Uranus n’en a pas. Plus bas, la pression et la température continuent de monter : aucun engin n’en sortirait entier.',
      about: [
        'La sonde Voyager 2 a mesuré ce profil entre 2 et 6 degrés sud, en passant derrière Uranus : l’atmosphère a dévié son signal radio. Il va jusqu’à 2,3 bar. L’altitude est comptée depuis le niveau de 1 bar, presque la pression de l’air au niveau de la mer sur Terre.',
        'De là jusqu’à 20 bar, c’est modélisé : c’est notre propre calcul, que personne n’a relu. Il suppose que la température monte avec la pression au même rythme que Galileo a mesuré sur Jupiter à cette température, et que la composition du gaz ne change pas. Les chiffres réels peuvent être différents. La gravité, 8,62 m/s², vient des altitudes de la table.',
        'Les couches suivent une étude faite avec des télescopes : brume et glace de méthane entre 1 et 2 bar, et une autre couche plus profonde, peut-être avec de la glace de sulfure d’hydrogène, dont la base est à plus de 5 ou 7 bar. Ici, elle est dessinée entre 4 et 7.',
        'L’aspect des nuages, leur épaisseur et leurs couleurs sont inventés. Les couches suivent des hauteurs publiées, mais personne n’a photographié ces nuages de l’intérieur. La lumière est aussi un choix : elle baisse beaucoup moins qu’en réalité, pour qu’on voie quelque chose. Le Soleil a la taille qu’il a depuis la planète ; sa hauteur dans le ciel est choisie.',
        'En mode Réaliste, une sonde est lâchée à 0,35 bar, presque la pression où a commencé la descente mesurée de Galileo sur Jupiter. Aucune sonde n’est descendue ici. La sonde est comme celle de Galileo, parachute ouvert : sa résistance à l’air vient des vitesses et des densités qu’elle a mesurées. On suppose qu’elle est constante et qu’il n’y a pas de vent vertical.',
        'De 20 bar au centre, la pression et la densité sont celles du modèle de Militzer (2024), qui correspond à la gravité de la planète. Ses tables ne donnent pas la température : le panneau montre celle des limites de chaque couche, selon la même étude, et celle du centre reste à vérifier. Là où ils se rejoignent, à 20 bar, la densité du modèle et celle de notre calcul diffèrent de 8 %.',
        'La profondeur de l’intérieur est comptée sur le rayon moyen, 25 388 km, et corrigée de 15 km pour continuer là où s’arrête le profil. La table s’arrête à environ 200 km du centre ; ensuite, ses dernières valeurs sont répétées.',
        '« Modèle scientifique » signifie que les modèles comparés s’accordent sur l’essentiel. « Hypothèse », que des modèles sans cette couche correspondent aussi aux mesures, ou que c’est notre propre calcul. Les couleurs, les formes et l’accélération sont un choix.',
      ],
      sources: [
        'Pression, température et altitude : Voyager 2, Lindal et d’autres auteurs (1987). NASA, archives PDS',
        'Couches de brume et de nuages : Irwin et d’autres auteurs (2022)',
        'Latitude du profil : article arXiv 2403.13399',
        'Pourquoi il n’y a pas de sol : fiche de Uranus. NASA',
        'Intérieur : modèle de Militzer (2024), tables sur Zenodo',
        'Couches et températures : Militzer (2024), PNAS',
        'Autres modèles : Morf et Helled (2025)',
        'Modèles à changements progressifs : Lin et d’autres auteurs (2024)',
        'Pourquoi on ne verrait rien : expérience avec du deutérium comprimé. Laboratoire national Lawrence Livermore',
      ],
      licence: 'Les tables viennent des archives planétaires de la NASA. Leur page n’indique pas de licence ; les auteurs sont cités. Celles de l’intérieur sont sous licence CC BY 4.0 ; elles sont ici réduites et converties. Toutes les images ont été faites pour ce site.',
      deep: {
        probeEnd: 'Fin des mesures de Voyager 2',
        measured: 'Déduit de la façon dont l’atmosphère a dévié la radio de Voyager 2.',
        debate: {
          envelope: 'Dans d’autres modèles qui correspondent aux mesures, le gaz ne s’arrête pas d’un coup : le mélange change peu à peu.',
          waterLayer: 'Beaucoup de modèles ont de l’eau fluide qui conduit l’électricité, mais certains ont bien plus d’eau que de roche et d’autres, l’inverse.',
          carbonLayer: 'Cette couche suppose que l’eau se sépare du carbone et de l’azote, comme de l’huile ; d’autres modèles les laissent mélangés.',
          rockyCore: 'D’autres calculs du même auteur donnent un noyau bien plus petit ou aucun, et un intérieur plus froid.',
        },
        centreTitle: 'Vous êtes arrivé au centre d’Uranus',
        centre: [
          'Dans ce modèle, le centre est un noyau de roche et de fer à environ 800 GPa. Personne ne sait s’il existe, et sa température reste à vérifier.',
          'Seule la partie haute de l’atmosphère a été mesurée. Le reste se déduit de la gravité et du champ magnétique mesurés par Voyager 2, et des intérieurs très différents leur correspondent.',
        ],
      },
    },
  },
};
