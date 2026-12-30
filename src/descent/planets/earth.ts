import interior from '../../assets/earth-centre/interior.json';
import earth from '../../data/earth.json';
import type { Body } from '../../schema/body';
import type { CentreBody } from './planet';

const SOLID = { strata: 0, drops: 0, specks: 0, flow: 0, clear: 0 };

/** La tabla se prepara con scripts/prepare-descents.mjs. */
export const planet: CentreBody = {
  fidelity: 'partial',
  deep: {
    // La ficha ya comprueba estos datos al compilar.
    layers: earth.layers as unknown as Body['layers'],
    table: interior,
    seed: 24,
    // Las cuatro capas se distinguen en las ondas de los terremotos: ningún modelo prescinde de ellas.
    about: {
      crust: { certainty: 'model', look: SOLID },
      mantle: { certainty: 'model', look: SOLID },
      outerCore: { certainty: 'model', look: { strata: 0, drops: 0, specks: 0, flow: 1.6, clear: 0.7 } },
      innerCore: { certainty: 'model', look: SOLID },
    },
    // El pozo de Kola.
    reached: 12.262,
    disputedCore: 650,
    source: { name: 'PREM (1981), en Anderson (1989)', url: 'https://resolver.caltech.edu/CaltechBOOK:1989.001' },
    comparison: { name: 'Phạm & Tkalčić (2023), Nature Communications', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9944935' },
  },
  sources: [
    'https://resolver.caltech.edu/CaltechBOOK:1989.001',
    'https://pubs.usgs.gov/publication/70210156',
    'https://doi.org/10.1029/2021JB023562',
    'https://doi.org/10.1002/9781118992487.ch1',
    'https://skb.se/publikation/21179/R-04-09.pdf',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC9944935',
  ],
  terms: [{ name: 'Caltech', url: 'https://resolver.caltech.edu/CaltechBOOK:1989.001' }],
  texts: {
    es: {
      title: 'Viaje al centro de la Tierra',
      description: 'Viaje en 3D por la corteza, el manto y el núcleo de la Tierra hasta su centro, con la presión y la densidad de cada capa.',
      sceneLabel: 'Interior de la Tierra en 3D, recreado',
      back: 'Volver a la Tierra',
      about: [
        'La presión y la densidad son las del PREM, un modelo de referencia de 1981 hecho con las ondas de los terremotos: al cruzar la Tierra cambian de velocidad y de rumbo según lo que encuentran. Aquí se ha comprobado que la presión de la tabla corresponde al peso de lo que hay encima.',
        'La tabla no da la temperatura. El panel enseña la de los límites de cada capa: la del manto es de Katsura (2022), a 50 y 2800 km, y la del núcleo, de Fischer (2016), con un margen de unos 400 grados arriba y 500 abajo.',
        'El PREM es una media de todo el planeta, con una corteza de 24,4 km y un océano encima. Aquí se dibuja la corteza media de los continentes, 41,1 km, y no hay océano. Por eso, dentro de la corteza, la densidad es la media de los continentes y la presión es aproximada.',
        'Lo más hondo que se ha perforado es el pozo de Kola, en Rusia: 12 262 m, un 0,2 % del camino. Desde ahí, todo es simulación.',
        '«Modelo científico» significa que las cifras se deducen, pero no se han medido allí. «Hipótesis», que los estudios no coinciden en lo que hay. La velocidad, el pozo por el que se baja, los colores y las formas son una elección.',
      ],
      sources: [
        'Presión, densidad y límites de las capas: PREM, tabla A-1 de «Theory of the Earth», Anderson (1989)',
        'Corteza media de los continentes: Christensen y Mooney (1995). USGS',
        'Temperatura del manto: Katsura (2022)',
        'Temperatura del núcleo: Fischer (2016)',
        'Profundidad del pozo de Kola: informe R-04-09 de SKB (2004)',
        'Esfera interior del núcleo: Phạm y Tkalčić (2023)',
      ],
      licence: 'La tabla del PREM se reproduce sin fin comercial, como permite el libro del que sale. Todas las imágenes son propias de este sitio.',
      deep: {
        probeEnd: 'Pozo de Kola: 12 km',
        warning: 'Nadie ha perforado más hondo: el pozo de Kola llegó a 12 262 m. El viaje continúa como simulación.',
        reality: 'En la realidad no se vería nada: la roca y el metal son opacos, y ningún pozo podría seguir abierto a esa presión. El pozo, los colores y las formas son ilustrativos.',
        debate: {
          crust: 'Su espesor cambia de un lugar a otro: la media de los continentes es 41,1 km, y la de todo el planeta en este modelo, 24,4.',
          mantle: 'Es roca sólida, no lava. Junto al núcleo, la temperatura sube más de 1000 grados en menos de 100 km, y no se sabe bien cómo.',
          outerCore: 'Aquí se genera el campo magnético. Su temperatura se conoce mal: el margen es de unos 400 grados arriba y 500 abajo.',
          innerCore: 'Está sólido, aunque muy caliente, por la enorme presión. Su temperatura tiene un margen de unos 500 grados.',
        },
        coreDebate: 'Un estudio de 2023 encuentra aquí una esfera interior distinta, de unos 650 km de radio. Aún se discute.',
        centreTitle: 'Has llegado al centro de la Tierra',
        centre: [
          'Es una bola de hierro y níquel sólida y muy caliente, a unos 360 GPa: más de tres millones de veces la presión del aire en la superficie.',
          'Nadie ha pasado de 12 km. Lo que hay debajo se conoce por las ondas de los terremotos, que lo cruzan.',
        ],
      },
    },
    en: {
      title: 'Journey to the centre of the Earth',
      description: '3D journey through the crust, the mantle and the core of the Earth to its centre, with the pressure and density of each layer.',
      sceneLabel: 'Recreated 3D interior of the Earth',
      back: 'Back to Earth',
      about: [
        'Pressure and density are those of PREM, a reference model from 1981 made with earthquake waves: as they cross the Earth, they change speed and direction depending on what they meet. We have checked that the pressure in the table matches the weight of what lies above.',
        'The table does not give the temperature. The panel shows the one at the limits of each layer: that of the mantle is from Katsura (2022), at 50 and 2,800 km, and that of the core, from Fischer (2016), with a margin of about 400 degrees at the top and 500 at the bottom.',
        'PREM is an average of the whole planet, with a crust of 24.4 km and an ocean on top. What is drawn here is the average crust of the continents, 41.1 km, with no ocean. That is why, inside the crust, the density is the average for the continents and the pressure is approximate.',
        'The deepest anyone has drilled is the Kola borehole, in Russia: 12,262 m, 0.2% of the way. From there on, everything is a simulation.',
        '“Scientific model” means that the figures are deduced, but have not been measured there. “Hypothesis” means that studies disagree about what is there. The speed, the shaft you go down, the colours and the shapes are a choice.',
      ],
      sources: [
        'Pressure, density and limits of the layers: PREM, table A-1 of “Theory of the Earth”, Anderson (1989)',
        'Average crust of the continents: Christensen and Mooney (1995). USGS',
        'Temperature of the mantle: Katsura (2022)',
        'Temperature of the core: Fischer (2016)',
        'Depth of the Kola borehole: SKB report R-04-09 (2004)',
        'Innermost sphere of the core: Phạm and Tkalčić (2023)',
      ],
      licence: 'The PREM table is reproduced for non-commercial use, as the book it comes from allows. All the images were made for this site.',
      deep: {
        probeEnd: 'Kola borehole: 12 km',
        warning: 'Nobody has drilled deeper: the Kola borehole reached 12,262 m. The journey continues as a simulation.',
        reality: 'In reality nothing would be visible: rock and metal are opaque, and no shaft could stay open at that pressure. The shaft, the colours and the shapes are illustrative.',
        debate: {
          crust: 'Its thickness changes from place to place: the average for the continents is 41.1 km, and for the whole planet in this model, 24.4.',
          mantle: 'It is solid rock, not lava. Next to the core, the temperature rises by more than 1,000 degrees in less than 100 km, and how it does so is not well known.',
          outerCore: 'The magnetic field is generated here. Its temperature is poorly known: the margin is about 400 degrees at the top and 500 at the bottom.',
          innerCore: 'It is solid, although very hot, because of the enormous pressure. Its temperature has a margin of about 500 degrees.',
        },
        coreDebate: 'A 2023 study finds a distinct inner sphere here, about 650 km in radius. It is still debated.',
        centreTitle: 'You have reached the centre of the Earth',
        centre: [
          'It is a solid, very hot ball of iron and nickel at about 360 GPa: more than three million times the air pressure at the surface.',
          'Nobody has gone beyond 12 km. What lies below is known from earthquake waves, which cross it.',
        ],
      },
    },
    fr: {
      title: 'Voyage au centre de la Terre',
      description: 'Voyage en 3D à travers la croûte, le manteau et le noyau de la Terre jusqu’à son centre, avec la pression et la densité de chaque couche.',
      sceneLabel: 'Intérieur de la Terre en 3D, recréé',
      back: 'Retour à la Terre',
      about: [
        'La pression et la densité sont celles du PREM, un modèle de référence de 1981 établi avec les ondes des séismes : en traversant la Terre, elles changent de vitesse et de direction selon ce qu’elles rencontrent. Nous avons vérifié que la pression de la table correspond au poids de ce qui se trouve au-dessus.',
        'La table ne donne pas la température. Le panneau montre celle des limites de chaque couche : celle du manteau vient de Katsura (2022), à 50 et 2 800 km, et celle du noyau, de Fischer (2016), avec une marge d’environ 400 degrés en haut et 500 en bas.',
        'Le PREM est une moyenne de toute la planète, avec une croûte de 24,4 km et un océan au-dessus. On dessine ici la croûte moyenne des continents, 41,1 km, sans océan. C’est pourquoi, dans la croûte, la densité est la moyenne des continents et la pression est approximative.',
        'Le forage le plus profond est le puits de Kola, en Russie : 12 262 m, soit 0,2 % du chemin. À partir de là, tout est simulation.',
        '« Modèle scientifique » signifie que les chiffres sont déduits, mais n’ont pas été mesurés sur place. « Hypothèse », que les études ne s’accordent pas sur ce qui s’y trouve. La vitesse, le puits par lequel on descend, les couleurs et les formes sont un choix.',
      ],
      sources: [
        'Pression, densité et limites des couches : PREM, table A-1 de « Theory of the Earth », Anderson (1989)',
        'Croûte moyenne des continents : Christensen et Mooney (1995). USGS',
        'Température du manteau : Katsura (2022)',
        'Température du noyau : Fischer (2016)',
        'Profondeur du puits de Kola : rapport R-04-09 de SKB (2004)',
        'Sphère la plus interne du noyau : Phạm et Tkalčić (2023)',
      ],
      licence: 'La table du PREM est reproduite sans but commercial, comme le permet le livre dont elle vient. Toutes les images ont été faites pour ce site.',
      deep: {
        probeEnd: 'Puits de Kola : 12 km',
        warning: 'Personne n’a foré plus profond : le puits de Kola a atteint 12 262 m. Le voyage continue sous forme de simulation.',
        reality: 'En réalité, on ne verrait rien : la roche et le métal sont opaques, et aucun puits ne resterait ouvert à cette pression. Le puits, les couleurs et les formes sont illustratifs.',
        debate: {
          crust: 'Son épaisseur change d’un endroit à l’autre : la moyenne des continents est de 41,1 km, et celle de toute la planète dans ce modèle, de 24,4.',
          mantle: 'C’est de la roche solide, pas de la lave. Près du noyau, la température monte de plus de 1 000 degrés en moins de 100 km, et on ne sait pas bien comment.',
          outerCore: 'Le champ magnétique y est généré. Sa température est mal connue : la marge est d’environ 400 degrés en haut et 500 en bas.',
          innerCore: 'Il est solide, bien que très chaud, à cause de l’énorme pression. Sa température a une marge d’environ 500 degrés.',
        },
        coreDebate: 'Une étude de 2023 trouve ici une sphère interne distincte, d’environ 650 km de rayon. Elle est encore débattue.',
        centreTitle: 'Vous êtes arrivé au centre de la Terre',
        centre: [
          'C’est une boule de fer et de nickel solide et très chaude, à environ 360 GPa : plus de trois millions de fois la pression de l’air à la surface.',
          'Personne n’a dépassé 12 km. Ce qui se trouve en dessous est connu grâce aux ondes des séismes, qui le traversent.',
        ],
      },
    },
  },
};
