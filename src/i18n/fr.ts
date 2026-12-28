import type { Translation } from './types';

export const fr: Translation = {
  languageName: 'Français',
  description: 'Explorez le système solaire en 3D.',
  chooseLanguage: 'Langue',
  chooseBody: 'Astre',
  sceneHint: 'Faites glisser dans n’importe quel sens pour tourner. Utilisez la molette ou pincez pour zoomer. La ligne marque l’axe de rotation, avec son inclinaison réelle.',
  sceneError: 'Impossible d’afficher le modèle 3D. Vérifiez que WebGL est activé dans votre navigateur.',
  showInterior: 'Voir l’intérieur',
  imagesTitle: 'Images',
  pending: 'À vérifier',
  uncertaintyUnknown: 'marge d’erreur non indiquée',
  calculated: 'Calculé : ce chiffre n’est pas publié par la source',
  calculatedFrom: 'Données de départ',
  source: 'Source',
  checkedOn: 'Vérifié le',
  confidenceLabel: 'Confiance',
  confidence: { high: 'élevée', medium: 'moyenne', low: 'faible' },
  properties: {
    meanRadius: 'Rayon moyen',
    mass: 'Masse',
    meanDensity: 'Masse volumique moyenne',
    surfaceGravity: 'Gravité à la surface',
    rotationPeriod: 'Période de rotation (par rapport aux étoiles)',
    orbitalPeriod: 'Période orbitale (par rapport aux étoiles)',
    orbitalDistance: 'Distance moyenne au Soleil',
    axialTilt: 'Inclinaison de l’axe',
  },
  layersTitle: 'Couches internes',
  layers: {
    convectionZone: 'Zone convective',
    radiativeZone: 'Zone radiative',
    fusionCore: 'Noyau',
    crust: 'Croûte',
    mantle: 'Manteau',
    core: 'Noyau',
    outerCore: 'Noyau externe',
    innerCore: 'Noyau interne',
    molecularHydrogen: 'Hydrogène moléculaire',
    heliumRain: 'Pluie d’hélium',
    metallicHydrogen: 'Hydrogène métallique',
    coreTransition: 'Transition vers le noyau',
    envelope: 'Enveloppe d’hydrogène et d’hélium',
    diluteCore: 'Noyau dilué',
    waterLayer: 'Eau et hydrogène',
    carbonLayer: 'Carbone, azote et hydrogène',
    iceMantle: 'Manteau de glace d’eau',
    rockyCore: 'Noyau rocheux',
  },
  layerProperties: { thickness: 'Épaisseur', meanDensity: 'Masse volumique moyenne' },
  bodies: {
    sun: {
      name: 'Soleil',
      sceneLabel: 'Modèle 3D du Soleil',
      scaleNote: 'Couches à l’échelle. L’atmosphère du Soleil n’est pas dessinée.',
      layersNote:
        'Le Soleil n’a pas de surface solide : ce que l’on voit est la photosphère, une couche de gaz très fine. Dans le noyau, l’hydrogène se transforme en hélium et libère l’énergie qui le fait briller. Le bord du noyau n’est pas une ligne nette, et d’autres sources le placent un peu plus loin du centre. Les densités sont calculées avec un modèle de l’intérieur que l’on compare aux vibrations du Soleil.',
      properties: {
        surfaceGravity: 'Gravité à l’équateur',
        rotationPeriod: 'Période de rotation à 16° de latitude (plus courte à l’équateur, plus longue aux pôles)',
        orbitalPeriod: 'Période orbitale autour du centre de la galaxie, en millions d’années (Ma)',
        orbitalDistance: 'Distance au centre de la galaxie',
        axialTilt: 'Inclinaison de l’axe par rapport à l’orbite de la Terre',
      },
      layerProperties: { fusionCore: { thickness: 'Rayon approximatif' } },
      imagesNote:
        'Cette carte est faite de 28 photos quotidiennes de mai 2024, une période très active : les taches sombres sont des zones plus froides qui changent en quelques jours ou semaines. Les photos ont une couleur orange artificielle ; ici, le Soleil paraît presque blanc, comme à l’œil nu depuis l’espace. Le halo est illustratif et les pôles ont été complétés. Ne regardez jamais le Soleil sans protection.',
      images: { surface: 'Surface : NASA/SDO et l’équipe scientifique de HMI' },
    },
    mercury: {
      name: 'Mercure',
      sceneLabel: 'Modèle 3D de Mercure',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      layersNote:
        'Le noyau occupe la plus grande partie de la planète. Des indices suggèrent que son centre est solide, mais sa taille est mal connue et il n’est pas dessiné ici.',
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne' },
        mantle: { meanDensity: 'Masse volumique moyenne, croûte comprise' },
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque d’images satellite en noir et blanc, éclaircie pour être plus lisible. Près du pôle Sud, il y a des zones sombres, à l’ombre ou sans données. Le relief est exagéré pour être visible.',
      images: { surface: 'Surface : sonde MESSENGER, NASA et USGS', relief: 'Relief : Becker et al. (2016), USGS' },
    },
    venus: {
      name: 'Vénus',
      sceneLabel: 'Modèle 3D de Vénus',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      layersNote:
        'L’intérieur de Vénus est très mal connu : ces chiffres viennent d’un modèle simple à deux couches. Une autre étude situe le rayon du noyau entre 2930 et 4350 km. Il pourrait exister un noyau interne solide, qui n’est pas dessiné ici.',
      properties: { rotationPeriod: 'Période de rotation (par rapport aux étoiles), en sens inverse de celle de la Terre' },
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne' },
        mantle: { meanDensity: 'Masse volumique moyenne selon le modèle, croûte comprise' },
        core: { thickness: 'Rayon approximatif', meanDensity: 'Masse volumique moyenne supposée dans le modèle' },
      },
      imagesNote:
        'Vénus n’a pas cet aspect depuis l’espace : d’épais nuages la recouvrent entièrement. Cette carte a été faite au radar, qui les traverse, et ses couleurs sont artificielles. Il manque des données dans certaines zones, surtout près des pôles. Le relief et l’atmosphère sont exagérés pour être visibles.',
      images: { surface: 'Surface : radar de la sonde Magellan, NASA et USGS', relief: 'Relief : altimètre de Magellan, Ford et al. (1997), USGS' },
    },
    earth: {
      name: 'Terre',
      sceneLabel: 'Modèle 3D de la Terre',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      layerProperties: {
        crust: {
          thickness: 'Épaisseur moyenne sous les continents',
          meanDensity: 'Masse volumique moyenne sous les continents',
        },
        innerCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'Ce sont des mosaïques d’images satellite, pas une vue en direct. Le relief, la hauteur des nuages et l’atmosphère sont exagérés pour être visibles.',
      images: {
        surface: 'Surface : Blue Marble, août 2004 (NASA)',
        clouds: 'Nuages : Blue Marble, 2002 (NASA)',
        relief: 'Relief : données GEBCO (NASA)',
      },
    },
    moon: {
      name: 'Lune',
      sceneLabel: 'Modèle 3D de la Lune',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      layersNote:
        'Il pourrait y avoir une couche partiellement fondue entre le manteau et le noyau, qui n’est pas dessinée ici.',
      properties: { orbitalDistance: 'Distance moyenne à la Terre' },
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne', meanDensity: 'Masse volumique moyenne des hauts plateaux' },
        innerCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque d’images satellite aux teintes naturelles ajustées. Près des pôles, l’image est moins détaillée et sans couleur. Le relief est exagéré pour être visible.',
      images: { surface: 'Surface : caméra de la sonde LRO, NASA', relief: 'Relief : altimètre LOLA, NASA' },
    },
    mars: {
      name: 'Mars',
      sceneLabel: 'Modèle 3D de Mars',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      layersNote:
        'L’intérieur de Mars est encore à l’étude et les travaux ne s’accordent pas sur la taille du noyau. Une étude de 2025 détecte aussi un noyau interne solide d’environ 613 km de rayon, qui n’est pas dessiné ici.',
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne' },
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque d’images satellite colorée artificiellement : les teintes sont approximatives. Le relief et l’atmosphère sont exagérés pour être visibles.',
      images: { surface: 'Surface : mosaïque Viking, NASA Ames et USGS', relief: 'Relief : altimètre MOLA, NASA' },
    },
    jupiter: {
      name: 'Jupiter',
      sceneLabel: 'Modèle 3D de Jupiter',
      scaleNote: 'Couches à l’échelle, mais aux limites moins nettes en réalité.',
      layersNote:
        'Jupiter n’a pas de surface solide : le gaz devient peu à peu liquide. Son noyau est dilué, mélangé à l’hydrogène qui l’entoure. Ces couches sont celles d’un modèle compatible avec les mesures de la sonde Juno ; d’autres modèles déplacent les limites ou ajoutent un petit noyau compact.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod: 'Période de rotation (mesurée grâce à son champ magnétique)',
      },
      layerProperties: { diluteCore: { thickness: 'Rayon' } },
      imagesNote:
        'Cette carte a été faite avec des images de décembre 2000. Les couleurs sont proches de celles que verrait l’œil humain. Ce que l’on voit, ce sont des nuages, qui changent avec le temps. Il y a moins de détails près des pôles. La planète apparaît aplatie, comme en réalité.',
      images: { surface: 'Nuages : sonde Cassini, NASA/JPL/Space Science Institute' },
    },
    saturn: {
      name: 'Saturne',
      sceneLabel: 'Modèle 3D de Saturne',
      scaleNote: 'Couches à l’échelle. En réalité, le noyau s’estompe peu à peu.',
      layersNote:
        'Saturne n’a pas de surface solide. Les ondes de ses anneaux indiquent que le noyau est dilué : c’est un mélange de glace, de roche, d’hydrogène et d’hélium qui s’estompe vers 60 % du rayon. Dans l’enveloppe, l’hydrogène devient métallique à une certaine profondeur, qui n’est pas dessinée ici. D’autres modèles proposent un noyau plus petit et compact.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod: 'Période de rotation (Système III ; la valeur exacte est débattue)',
      },
      layerProperties: { diluteCore: { thickness: 'Rayon' } },
      imagesNote:
        'Les nuages sont une carte d’août 2025 aux couleurs approximatives. La bande de l’équateur cachée par les anneaux et les pôles ont été complétés avec les teintes voisines. Les anneaux sont une photo de 2008, placée à l’échelle ; leur transparence est approximative et les plus ténus manquent. L’ombre des anneaux sur la planète n’est pas dessinée.',
      images: {
        surface: 'Nuages : télescope Hubble, programme OPAL (NASA, ESA, STScI)',
        rings: 'Anneaux : sonde Cassini, NASA/JPL/Space Science Institute',
      },
    },
    uranus: {
      name: 'Uranus',
      sceneLabel: 'Modèle 3D d’Uranus',
      scaleNote: 'Couches à l’échelle. En réalité, les limites sont peut-être moins nettes.',
      layersNote:
        'L’intérieur d’Uranus est très mal connu : une seule sonde, Voyager 2, l’a visité, en 1986. Ces couches sont celles d’un modèle où l’eau se sépare des composés de carbone et d’azote, comme l’huile de l’eau. Il est compatible avec la gravité mesurée et pourrait expliquer son étrange champ magnétique, mais d’autres modèles proposent d’autres structures.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod:
          'Période de rotation (mesurée grâce à son champ magnétique), en sens inverse de celle de la Terre',
      },
      layerProperties: { rockyCore: { thickness: 'Rayon' } },
      imagesNote:
        'Les nuages sont une carte de décembre 2021, aux teintes ajustées à celles que verrait l’œil humain. L’hémisphère sud n’était pas visible et a été complété avec la couleur de l’équateur. Les anneaux sont à leur distance réelle, mais dessinés beaucoup plus larges et plus clairs : le plus grand fait moins de 100 km de large. Les deux plus lointains manquent. Uranus tourne presque couchée : c’est pourquoi ses anneaux paraissent presque debout.',
      images: {
        surface: 'Nuages : télescope Hubble, programme OPAL (NASA, ESA, STScI)',
        colour: 'Couleur : Irwin et al. (2024), MNRAS',
        rings: 'Anneaux : mesures de NASA NSSDCA',
      },
    },
    neptune: {
      name: 'Neptune',
      sceneLabel: 'Modèle 3D de Neptune',
      scaleNote: 'Couches à l’échelle. En réalité, les limites sont peut-être moins nettes.',
      layersNote:
        'L’intérieur de Neptune est très mal connu : une seule sonde, Voyager 2, l’a visitée, en 1989. Ces couches sont celles du même modèle que pour Uranus, où l’eau se sépare des composés de carbone et d’azote. Il est compatible avec la gravité mesurée et pourrait expliquer son étrange champ magnétique, mais d’autres modèles proposent d’autres structures.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod: 'Période de rotation (mesurée grâce à son champ magnétique)',
      },
      layerProperties: { rockyCore: { thickness: 'Rayon' } },
      imagesNote:
        'Les nuages sont une carte de septembre 2019, aux teintes ajustées à celles que verrait l’œil humain : le bleu intense des anciennes photos venait du contraste accentué. L’extrême nord n’était pas visible et a été complété avec la couleur voisine. Les anneaux sont à leur distance réelle, mais en réalité ils sont si ténus qu’on les verrait à peine ; les plus fins sont aussi dessinés plus larges. Les arcs de l’anneau extérieur, où s’accumule plus de matière, ne sont pas dessinés.',
      images: {
        surface: 'Nuages : télescope Hubble, programme OPAL (NASA, ESA, STScI)',
        colour: 'Couleur : Irwin et al. (2024), MNRAS',
        rings: 'Anneaux : mesures de NASA NSSDCA',
      },
    },
    pluto: {
      name: 'Pluton',
      sceneLabel: 'Modèle 3D de Pluton',
      scaleNote: 'Couches à l’échelle. L’éventuel océan intérieur n’est pas dessiné.',
      layersNote:
        'Une seule sonde, New Horizons, l’a visitée, en 2015. On pense que Pluton a un noyau rocheux sous un manteau de glace d’eau, et peut-être un océan liquide entre les deux. Personne ne l’a mesuré directement : ces chiffres sont des estimations, et le noyau pourrait aussi contenir beaucoup de matière organique.',
      properties: {
        rotationPeriod: 'Période de rotation (par rapport aux étoiles), en sens inverse de celle de la Terre',
      },
      layerProperties: {
        iceMantle: { thickness: 'Épaisseur approximative', meanDensity: 'Densité de la glace, supposée dans le calcul' },
        rockyCore: { thickness: 'Rayon approximatif' },
      },
      imagesNote:
        'C’est une carte de la sonde New Horizons, aux teintes rapprochées de celles que verrait l’œil humain. La partie lisse du sud a été complétée : il y faisait nuit au passage de la sonde et elle n’a pas été photographiée. Le côté opposé au cœur a été vu de plus loin et il est plus flou. Le relief est exagéré, et absent là où il n’a pas été mesuré. Pluton est une planète naine très inclinée : son pôle Nord pointe vers le bas.',
      images: {
        surface: 'Surface : New Horizons, NASA/JHUAPL/SwRI',
        colour: 'Couleur : photo en teintes naturelles de New Horizons, NASA',
        relief: 'Relief : New Horizons, NASA et USGS',
      },
    },
  },
};
