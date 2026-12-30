import type { Translation } from './types';

export const fr: Translation = {
  languageName: 'Français',
  description: 'Explorez le système solaire en 3D : planètes, lunes et surfaces, avec des données scientifiques et leurs sources.',
  home: {
    title: 'Astrocosmia — explorez le système solaire en 3D',
    introduction: 'Explorez le système solaire en 3D : planètes, lunes et surfaces, avec des données scientifiques et leurs sources.',
    introductionLabel: 'Présentation',
    startExploring: 'Commencer l’exploration',
    closeIntroduction: 'Fermer la présentation',
  },
  author: {
    by: 'Créé par Lucas Gaitan',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    credits: 'Crédits et mentions légales',
  },
  chooseLanguage: 'Langue',
  navigation: 'Astres du système solaire',
  toggleNavigation: 'Afficher ou masquer la liste des astres',
  dwarfPlanet: 'planète naine',
  moons: 'Satellites',
  sceneHint: 'Faites glisser dans n’importe quel sens pour tourner. Utilisez la molette ou pincez pour zoomer.',
  sceneLoading: 'Préparation de la vue 3D…',
  axisHint: 'La ligne marque l’axe de rotation, avec son inclinaison réelle.',
  uprightAxisHint: 'La ligne marque l’axe de rotation. Il est dessiné droit car son inclinaison reste à vérifier.',
  sceneError: 'Impossible d’afficher le modèle 3D. Vérifiez que WebGL est activé dans votre navigateur.',
  showInterior: 'Voir l’intérieur',
  showMoons: 'Afficher les satellites',
  noMoons: 'Aucun satellite naturel connu.',
  moonsHint:
    'Les satellites partent de leur position du jour et leur mouvement est accéléré, dans la même proportion pour tous. La direction de la lumière est illustrative. Touchez ou survolez un satellite pour voir son nom.',
  moonList: 'Satellites visibles',
  openMoon: 'Ouvrir la fiche',
  scale: 'Échelle',
  visualScale: 'Échelle visuelle',
  realScale: 'Échelle réelle',
  visualScaleNote: 'Tailles et distances adaptées',
  realScaleNote:
    'Tailles et distances dans leurs proportions réelles. Un point signale les satellites trop petits pour être vus.',
  pause: 'Pause',
  resume: 'Reprendre',
  imagesTitle: 'Images',
  unseenArea: 'Zone sans images',
  approximateSurface: 'Détail de surface approximatif',
  approximateSurfaceNote: 'le grain le plus fin est inventé, car la carte n’atteint pas ce niveau de détail. Les cratères sont bien ceux de la carte.',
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
  eccentricity: 'Excentricité de l’orbite',
  inclination: {
    ecliptic: 'Inclinaison de l’orbite par rapport à l’orbite de la Terre',
    equator: 'Inclinaison de l’orbite par rapport à l’équateur de la planète',
    laplace: 'Inclinaison de l’orbite par rapport à son plan de Laplace (le plan moyen autour duquel elle oscille)',
  },
  layersTitle: 'Couches internes',
  layers: {
    convectionZone: 'Zone convective',
    radiativeZone: 'Zone radiative',
    fusionCore: 'Noyau',
    iceShell: 'Couche externe de glace',
    ocean: 'Océan d’eau liquide',
    highPressureIce: 'Glace à haute pression',
    lithosphere: 'Lithosphère',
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
    iceRockMix: 'Mélange de roche et de glace',
    iceInterior: 'Glace d’eau, peut-être avec un peu de roche',
    porousRock: 'Roche avec beaucoup de vides',
  },
  layerProperties: { thickness: 'Épaisseur', meanDensity: 'Masse volumique moyenne' },
  interior: {
    notice: 'Représentation artistique fondée sur des données scientifiques. Les couleurs ne sont pas réelles.',
    estimated: 'Structure estimée',
    hint: 'Survolez ou touchez une couche pour voir ses données. Un clic la garde affichée.',
    composition: 'Composition',
    state: 'État',
    temperature: 'Température',
    pressure: 'Pression',
    depth: 'Profondeur',
    depthNote: 'Calculée avec les épaisseurs de la fiche',
    confidence: 'Niveau de confiance',
    top: 'En haut',
    bottom: 'En bas',
    byMass: 'en masse',
    edge: 'Limite supérieure',
    sharp: 'nette',
    gradual: 'graduelle',
    edgeWidth: 'environ',
    close: 'Fermer',
    quality: 'Qualité',
    low: 'Basse',
    high: 'Haute',
    magnified: 'Vue agrandie',
    states: {
      plasma: 'Plasma : gaz si chaud que ses atomes perdent des électrons',
      solid: 'Solide',
      deformableSolid: 'Solide chaud qui se déforme très lentement',
      partlyMolten: 'Solide avec un peu de magma entre les grains',
      liquid: 'Liquide',
      denseFluid: 'Fluide dense : le gaz devient peu à peu liquide',
      metallicFluid: 'Fluide qui conduit l’électricité comme un métal',
      conductingFluid: 'Fluide chaud qui conduit l’électricité',
      stableFluid: 'Fluide en couches stables, qui ne se mélangent presque pas',
    },
    substances: {
      hydrogen: 'hydrogène',
      helium: 'hélium',
      heavyElements: 'éléments plus lourds',
      silicates: 'roches silicatées',
      ironMagnesiumSilicates: 'silicates de fer et de magnésium',
      iron: 'fer',
      nickel: 'nickel',
      lightElements: 'éléments plus légers',
      sulfur: 'soufre',
      water: 'eau',
      carbon: 'carbone',
      nitrogen: 'azote',
      waterIce: 'glace d’eau',
      salts: 'sels',
      hydratedSilicates: 'roches silicatées dont les minéraux contiennent de l’eau',
    },
  },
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
      interiorNotes: {
        convectionZone: 'Le plasma chaud monte et le froid descend. La température du haut est celle de la photosphère, la surface visible.',
        radiativeZone: 'L’énergie la traverse sous forme de lumière, sans que le plasma monte et descende.',
        fusionCore: 'L’hydrogène se transforme en hélium : c’est pourquoi il y a moins d’hydrogène au centre.',
      },
      layerProperties: { fusionCore: { thickness: 'Rayon approximatif' } },
      imagesNote:
        'Cette carte est faite de 28 photos quotidiennes de mai 2024, une période très active : les taches sombres sont des zones plus froides qui changent en quelques jours ou semaines. Les photos ont une couleur orange artificielle ; ici, le Soleil paraît presque blanc, comme à l’œil nu depuis l’espace. Le halo est illustratif et les pôles ont été complétés. Ne regardez jamais le Soleil sans protection.',
      unseenArea: 'les pôles, vus presque de profil depuis la Terre. Ils ont été comblés par une teinte unie.',
      images: { surface: 'Surface : NASA/SDO et l’équipe scientifique de HMI', licence: 'Conditions d’utilisation des images de SDO' },
    },
    mercury: {
      name: 'Mercure',
      sceneLabel: 'Modèle 3D de Mercure',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      interiorNotes: {
        crust: 'La température du haut est une moyenne : elle dépasse 400 °C au soleil et il fait extrêmement froid la nuit. Il n’y a presque pas d’atmosphère : la pression est au plus celle indiquée.',
        mantle: 'C’est de la roche solide, pas de la lave, et il est très fin pour la taille de la planète.',
        core: 'Au moins sa partie externe est du métal liquide en mouvement, qui crée le champ magnétique de Mercure. Le centre est peut-être solide.',
      },
      layersNote:
        'Le noyau occupe la plus grande partie de la planète. Des indices suggèrent que son centre est solide, mais sa taille est mal connue et il n’est pas dessiné ici.',
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne' },
        mantle: { meanDensity: 'Masse volumique moyenne, croûte comprise' },
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque d’images satellite en noir et blanc, éclaircie pour être plus lisible. Près du pôle Sud, il y a des zones sombres, à l’ombre ou sans données. Le relief est exagéré pour être visible.',
      images: { surface: 'Surface : sonde MESSENGER, NASA/JHUAPL/Carnegie Science/Arizona State University, Applied Coherent Technology et USGS', relief: 'Relief : Becker et al. (2016), USGS' },
    },
    venus: {
      name: 'Vénus',
      sceneLabel: 'Modèle 3D de Vénus',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      interiorNotes: {
        crust: 'C’est la surface la plus chaude de toutes les planètes, à cause de l’effet de serre de son atmosphère.',
        mantle: 'C’est de la roche solide, pas de la lave. La température du haut est celle qui règne sous la partie rigide.',
        core: 'On ne sait pas s’il est liquide, solide ou les deux. Il est dessiné immobile, car Vénus ne crée pas son propre champ magnétique.',
      },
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
      unseenArea: 'certaines zones, surtout près des pôles.',
      images: { surface: 'Surface : radar de la sonde Magellan, NASA et USGS (domaine public)', relief: 'Relief : altimètre de Magellan, Ford et al. (1997), USGS' },
    },
    earth: {
      name: 'Terre',
      sceneLabel: 'Modèle 3D de la Terre',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      interiorNotes: {
        crust: 'La température du bas varie beaucoup d’un endroit à l’autre.',
        mantle: 'C’est de la roche solide, pas de la lave. Les températures sont celles de 50 et 2 800 km de profondeur, sans compter les plaques, plus froides. Plus bas, elle monte vite jusqu’à celle du noyau.',
        outerCore: 'C’est ici que naît le champ magnétique de la Terre.',
        innerCore: 'Il est solide, bien que très chaud, à cause de l’énorme pression.',
      },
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
        licence: 'Conditions d’utilisation des contenus de la NASA',
      },
    },
    moon: {
      name: 'Lune',
      sceneLabel: 'Modèle 3D de la Lune',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      interiorNotes: {
        crust: 'La température du haut est à mi-chemin entre le jour et la nuit à l’équateur, qui sont très différents. Il n’y a presque pas d’atmosphère.',
        mantle: 'C’est de la roche solide, pas de la lave.',
        outerCore: 'C’est du métal liquide. Il est dessiné immobile, car la Lune n’a plus de champ magnétique global comme celui de la Terre.',
      },
      layersNote:
        'Il pourrait y avoir une couche partiellement fondue entre le manteau et le noyau, qui n’est pas dessinée ici.',
      properties: { orbitalDistance: 'Distance moyenne à la Terre' },
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne', meanDensity: 'Masse volumique moyenne des hauts plateaux' },
        innerCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque d’images satellite aux teintes naturelles ajustées. Près des pôles, l’image est moins détaillée et sans couleur. Le relief est exagéré pour être visible.',
      images: {
        surface: 'Surface : caméra de la sonde LRO, NASA',
        relief: 'Relief : altimètre LOLA, NASA',
        licence: 'Conditions d’utilisation des contenus de la NASA',
      },
    },
    mars: {
      name: 'Mars',
      sceneLabel: 'Modèle 3D de Mars',
      scaleNote: 'Couches à l’échelle. La croûte est la fine ligne du bord.',
      interiorNotes: {
        crust: 'La température du haut est la moyenne de la surface.',
        mantle: 'C’est de la roche solide, pas de la lave. Près du noyau, elle pourrait être en partie fondue.',
        core: 'C’est du métal liquide, peut-être avec un centre solide. Il est dessiné immobile, car Mars ne crée plus de champ magnétique global.',
      },
      layersNote:
        'L’intérieur de Mars est encore à l’étude et les travaux ne s’accordent pas sur la taille du noyau. Une étude de 2025 détecte aussi un noyau interne solide d’environ 613 km de rayon, qui n’est pas dessiné ici.',
      layerProperties: {
        crust: { thickness: 'Épaisseur moyenne' },
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque d’images satellite colorée artificiellement : les teintes sont approximatives. Le relief et l’atmosphère sont exagérés pour être visibles.',
      satellitesNote:
        'Phobos et Déimos sont dessinés comme des sphères, alors qu’ils sont irréguliers. Les teintes sont illustratives et une zone sans images de Déimos a été comblée.',
      images: { surface: 'Surface : mosaïque Viking, NASA Ames et USGS (domaine public)', relief: 'Relief : altimètre MOLA, NASA' },
    },
    phobos: {
      name: 'Phobos',
      sceneLabel: 'Modèle 3D de Phobos',
      scaleNote: 'Dessiné sans division. Sa forme est celle d’un modèle établi à partir de photos ; les fissures et les vides de l’intérieur sont illustratifs.',
      interiorNotes: {
        porousRock: 'La température du haut est à mi-chemin entre la plus haute et la plus basse mesurées. La pression au centre est très faible, car il est très petit.',
      },
      layersNote:
        'Son intérieur n’est pas connu. Sa densité est faible pour de la roche : il doit donc contenir beaucoup de vides, entre 12 et 20 % de son volume selon cette étude, qui le décrit comme fracturé mais d’un seul tenant.',
      properties: {
        surfaceGravity: 'Gravité moyenne à la surface, comme s’il était sphérique',
        rotationPeriod: 'Période de rotation (égale à la période orbitale : il montre toujours la même face à Mars)',
        orbitalDistance: 'Distance moyenne à Mars',
        axialTilt: 'Inclinaison moyenne de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        porousRock: { thickness: 'Rayon (toute la lune)' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives. Le grand cratère est Stickney.',
      images: {
        surface: 'Surface : Phil Stooke, d’après des photos des sondes Viking et d’autres ; USGS et Planetary Data System (domaine public)',
        shape: 'Forme : modèle de Robert Gaskell à partir de photos des sondes Viking, Planetary Data System de la NASA',
        licence: 'Conditions d’utilisation des contenus de la NASA',
      },
    },
    deimos: {
      name: 'Déimos',
      sceneLabel: 'Modèle 3D de Déimos',
      scaleNote: 'Dessiné sans division. Sa forme est celle d’un modèle établi à partir de photos ; les vides et les fragments de l’intérieur sont illustratifs.',
      interiorNotes: {
        porousRock: 'La pression au centre est très faible, car il est très petit.',
      },
      layersNote:
        'Son intérieur n’est pas connu. Sa densité est très faible pour de la roche : il doit donc contenir beaucoup de vides, entre 23 et 44 % de son volume selon cette étude, qui le décrit comme un ensemble de fragments peu liés.',
      properties: {
        surfaceGravity: 'Gravité moyenne à la surface, comme s’il était sphérique',
        rotationPeriod: 'Période de rotation (égale à la période orbitale : il montre toujours la même face à Mars)',
        orbitalDistance: 'Distance moyenne à Mars',
      },
      layerProperties: {
        porousRock: { thickness: 'Rayon (toute la lune)' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives. Une moitié a été photographiée de près et l’autre de loin : elle paraît donc plus floue. Le service de l’USGS n’indique pas de licence pour cette carte.',
      unseenArea: 'une partie du nord. La carte du JPL la laisse vide ; sur celle-ci, elle est très floue.',
      images: {
        surface: 'Surface : sondes Viking. Carte de Philip Stooke, avec Chris Jongkind et Megan Arntz (2001), publiée par l’USGS. Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015',
        shape: 'Forme : modèle de Peter Thomas à partir de photos des sondes Viking, NASA/JPL (NAIF)',
        licence: 'Conditions d’utilisation des contenus de la NASA',
      },
    },
    jupiter: {
      name: 'Jupiter',
      sceneLabel: 'Modèle 3D de Jupiter',
      scaleNote: 'Couches à l’échelle. Les changements sont graduels, et leur largeur sur le dessin est illustrative.',
      layersNote:
        'Jupiter n’a pas de surface solide : le gaz devient peu à peu liquide. Son noyau est dilué, mélangé à l’hydrogène qui l’entoure. Ces couches sont celles d’un modèle compatible avec les mesures de la sonde Juno ; d’autres modèles déplacent les limites ou ajoutent un petit noyau compact.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod: 'Période de rotation (mesurée grâce à son champ magnétique)',
      },
      interiorNotes: {
        molecularHydrogen: 'Les données du haut sont celles du niveau où la pression est de 1 bar, proche de celle de l’air sur Terre.',
        heliumRain: 'On pense qu’ici l’hélium se sépare de l’hydrogène et tombe en gouttes.',
        coreTransition: 'Les éléments lourds augmentent peu à peu vers l’intérieur.',
        diluteCore: 'Il n’a pas de bord net : il se mélange peu à peu à ce qui l’entoure.',
      },
      layerProperties: { diluteCore: { thickness: 'Rayon' } },
      imagesNote:
        'Cette carte a été faite avec des images de décembre 2000. Les couleurs sont proches de celles que verrait l’œil humain. Ce que l’on voit, ce sont des nuages, qui changent avec le temps. Il y a moins de détails près des pôles. La planète apparaît aplatie, comme en réalité.',
      images: {
        surface: 'Nuages : sonde Cassini, NASA/JPL/Space Science Institute',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    io: {
      name: 'Io',
      sceneLabel: 'Modèle 3D d’Io',
      scaleNote: 'Couches à l’échelle. La lithosphère est la fine ligne du bord.',
      interiorNotes: {
        lithosphere: 'C’est la couche rigide que traversent les volcans. La température du bas est celle estimée pour l’origine de la lave.',
        mantle: 'C’est de la roche solide avec un peu de magma entre les grains, pas une mer de lave. Les marées de Jupiter la chauffent.',
        core: 'On le suppose liquide car le manteau est très chaud. Il est dessiné immobile, car on ne sait pas s’il bouge.',
      },
      layersNote:
        'Io est l’endroit le plus actif du système solaire pour les volcans. Ces couches sont celles d’un modèle : la taille du noyau dépend de sa composition, qui n’est pas connue. Une autre étude situe son rayon entre 350 et 900 km.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Jupiter)',
        orbitalDistance: 'Distance moyenne à Jupiter',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque de photos des sondes Galileo et Voyager. Les couleurs sont approximatives : à l’œil nu, Io paraîtrait plus pâle et plus jaune. L’anneau rougeâtre entoure le volcan Pélé. La surface change avec les éruptions, et il y a moins de détails près des pôles.',
      unseenArea: 'les deux pôles. La carte les complète à partir du terrain voisin.',
      images: { surface: 'Surface : sondes Galileo et Voyager, NASA et USGS (domaine public)' },
    },
    europa: {
      name: 'Europe',
      sceneLabel: 'Modèle 3D d’Europe',
      scaleNote: 'Couches à l’échelle. La glace est la ligne claire du bord.',
      interiorNotes: {
        iceShell: 'La température du haut est la moyenne calculée de toute la surface.',
        ocean: 'Il reste liquide grâce à la chaleur de l’intérieur et au sel.',
        core: 'Le modèle le suppose en fer. On ne sait pas s’il est solide ou liquide.',
      },
      layersNote:
        'On pense qu’un océan d’eau salée se cache sous la glace, mais personne ne l’a vu directement. Ces couches sont celles d’un modèle avec 30 km de glace ; la même étude envisage aussi une couche de seulement 5 km.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Jupiter)',
        orbitalDistance: 'Distance moyenne à Jupiter',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes proches de celles d’une photo en couleurs naturelles. Certaines zones ont été photographiées de plus près que d’autres : les bords entre les photos sont donc visibles. Une zone près du pôle Sud a été complétée.',
      unseenArea: 'une zone près du pôle Sud. Elle a été complétée à partir du terrain voisin.',
      images: {
        surface: 'Surface : sondes Galileo et Voyager. Carte de Tammy Becker, USGS',
        colour: 'Couleur : photo de la sonde Galileo, NASA',
      },
    },
    ganymede: {
      name: 'Ganymède',
      sceneLabel: 'Modèle 3D de Ganymède',
      scaleNote: 'Couches à l’échelle.',
      interiorNotes: {
        iceShell: 'La température du haut est à mi-chemin entre les extrêmes de la journée.',
        ocean: 'À une telle pression, l’eau reste liquide en dessous de 0 °C.',
        highPressureIce: 'Ce n’est pas de la glace comme au congélateur : la pression range ses molécules autrement et la rend plus dense.',
        core: 'C’est du métal liquide en mouvement : Ganymède est la seule lune connue à avoir son propre champ magnétique.',
      },
      layersNote:
        'C’est la plus grande lune du système solaire, plus grande que Mercure. On pense qu’elle a un océan entre deux couches de glace : celle du dessous est solide à cause de l’énorme pression. Ces couches sont celles d’un modèle ; les épaisseurs changent selon la température et la salinité de l’eau.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Jupiter)',
        orbitalDistance: 'Distance moyenne à Jupiter',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles, sans compter l’océan)',
      },
      layerProperties: {
        core: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc, éclaircie, à laquelle on a donné des teintes proches de celles d’une photo en couleurs naturelles. Les bords entre les photos plus ou moins détaillées sont visibles. Certaines zones près des pôles ont été complétées.',
      unseenArea: 'des zones près des deux pôles. Elles ont été complétées à partir du terrain voisin.',
      images: {
        surface: 'Surface : sondes Galileo et Voyager, NASA et USGS (domaine public)',
        colour: 'Couleur : photo de la sonde Galileo, NASA',
      },
    },
    callisto: {
      name: 'Callisto',
      sceneLabel: 'Modèle 3D de Callisto',
      scaleNote: 'Couches à l’échelle, selon un modèle de l’intérieur.',
      interiorNotes: {
        iceRockMix: 'La glace et la roche ne se sont jamais complètement séparées.',
      },
      layersNote:
        'Son intérieur semble peu séparé en couches : sous la glace et un possible océan, il y aurait un mélange de roche et de glace. Au centre, il pourrait y avoir un noyau de roche et de fer de 500 à 700 km de rayon au maximum, qui n’est pas dessiné ici.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Jupiter)',
        orbitalDistance: 'Distance moyenne à Jupiter',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles, sans compter l’océan)',
      },
      layerProperties: {
        iceShell: { thickness: 'Épaisseur approximative' },
        ocean: { thickness: 'Épaisseur approximative' },
        iceRockMix: { thickness: 'Rayon approximatif' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives. Elle est très éclaircie : en réalité, Callisto est la plus sombre des quatre grandes lunes de Jupiter. Les bords entre les photos plus ou moins détaillées sont visibles, et certaines zones près des pôles ont été complétées.',
      unseenArea: 'des zones près des deux pôles. Elles ont été complétées à partir du terrain voisin.',
      images: {
        surface: 'Surface : sondes Galileo et Voyager, NASA et USGS (domaine public)',
        colour: 'Couleur : photo de la sonde Galileo, NASA',
      },
    },
    saturn: {
      name: 'Saturne',
      sceneLabel: 'Modèle 3D de Saturne',
      scaleNote: 'Couches à l’échelle. Le noyau s’estompe peu à peu, et la largeur de ce changement est illustrative.',
      interiorNotes: {
        envelope: 'Les données du haut sont celles du niveau où la pression est de 1 bar, proche de celle de l’air sur Terre. Celles du bas sont approximatives.',
        diluteCore: 'Il n’a pas de bord net. Ses couches sont stables : elles ne montent et ne descendent presque pas.',
      },
      layersNote:
        'Saturne n’a pas de surface solide. Les ondes de ses anneaux indiquent que le noyau est dilué : c’est un mélange de glace, de roche, d’hydrogène et d’hélium qui s’estompe vers 60 % du rayon. Dans l’enveloppe, l’hydrogène devient métallique à une certaine profondeur, qui n’est pas dessinée ici. D’autres modèles proposent un noyau plus petit et compact.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod: 'Période de rotation (Système III ; la valeur exacte est débattue)',
      },
      layerProperties: { diluteCore: { thickness: 'Rayon' } },
      imagesNote:
        'Les nuages sont une carte d’août 2025 aux couleurs approximatives. La bande de l’équateur cachée par les anneaux et les pôles ont été complétés avec les teintes voisines. Les anneaux sont une photo de 2008, placée à l’échelle ; leur transparence est approximative et les plus ténus manquent. L’ombre des anneaux sur la planète n’est pas dessinée.',
      unseenArea: 'la bande de l’équateur cachée par les anneaux, et les pôles. Ces zones ont été comblées avec les teintes voisines.',
      images: {
        surface: 'Nuages : télescope Hubble, programme OPAL (NASA, ESA, STScI)',
        rings: 'Anneaux : sonde Cassini, NASA/JPL/Space Science Institute',
        licence: 'Licence des nuages : CC BY 4.0',
      },
    },
    mimas: {
      name: 'Mimas',
      sceneLabel: 'Modèle 3D de Mimas',
      scaleNote: 'Couches à l’échelle, selon un modèle de l’intérieur.',
      interiorNotes: {
        ocean: 'Cet océan est déduit de son balancement, il n’a pas été vu.',
      },
      layersNote:
        'Son balancement indique qu’il y a un océan sous la glace, peut-être très jeune. La taille du noyau est très mal connue : on utilise ici le milieu entre 82 et 181 km, et l’océan occupe ce qui reste.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon approximatif' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives, presque grises. Le grand cratère est Herschel, large de près d’un tiers du diamètre de la lune. Près des pôles, l’image est plus floue.',
      images: {
        surface: 'Surface : sonde Cassini, DLR/NASA/JPL/SSI',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    enceladus: {
      name: 'Encelade',
      sceneLabel: 'Modèle 3D d’Encelade',
      scaleNote: 'Couches à l’échelle.',
      interiorNotes: {
        ocean: 'La température du haut vient d’autres modèles, avec une glace plus fine et plus épaisse que celle-ci.',
        rockyCore: 'L’eau de l’océan est en contact avec cette roche.',
      },
      layersNote:
        'Sous la glace se trouve un océan qui entoure toute la lune. Au pôle Sud, où la couche de glace est bien plus fine, des jets de vapeur d’eau et de grains de glace jaillissent dans l’espace.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives, presque grises. En réalité, Encelade est blanche et très brillante. Les jets du pôle Sud ne sont pas dessinés.',
      images: { surface: 'Surface : sonde Cassini. Carte de Paul Schenk et William McKinnon (2024), Planetary Data System et USGS' },
    },
    tethys: {
      name: 'Téthys',
      sceneLabel: 'Modèle 3D de Téthys',
      scaleNote: 'Dessinée sans division : ses couches ne sont pas connues.',
      interiorNotes: {
        iceInterior: 'À cette température, la glace est aussi dure que la roche.',
      },
      layersNote:
        'Son intérieur n’est pas connu. Sa densité est presque celle de la glace d’eau : elle doit donc contenir très peu de roche.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
      },
      layerProperties: {
        iceInterior: { thickness: 'Rayon (toute la lune)' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives, presque grises. Le grand cratère est Odysseus. Près des pôles, l’image est plus floue.',
      images: { surface: 'Surface : sonde Cassini. Carte de Roatsch, Kersten, Hoffmeister et Wählisch, NASA/JPL/Space Science Institute et USGS (domaine public)' },
    },
    dione: {
      name: 'Dioné',
      sceneLabel: 'Modèle 3D de Dioné',
      scaleNote: 'Couches à l’échelle.',
      interiorNotes: {
        iceShell: 'À cette température, la glace est aussi dure que la roche.',
      },
      layersNote:
        'Sa gravité et sa forme correspondent à un océan sous une épaisse couche de glace, mais les marges sont grandes et il n’y a pas de preuve directe.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives, presque grises. Les lignes claires sont de grandes fissures aux parois de glace. Près des pôles, l’image est plus floue.',
      images: { surface: 'Surface : sondes Cassini et Voyager, NASA et USGS (domaine public)' },
    },
    rhea: {
      name: 'Rhéa',
      sceneLabel: 'Modèle 3D de Rhéa',
      scaleNote: 'Dessinée sans division : elle ne semble pas avoir de couches bien séparées.',
      interiorNotes: {
        iceRockMix: 'La température du haut est à mi-chemin entre les zones au soleil et à l’ombre. On estime que les trois quarts sont de la glace.',
      },
      layersNote:
        'Les mesures de la sonde Cassini correspondent à un mélange de glace et de roche peu séparé en couches, mais elles permettent aussi un noyau plus dense. Sa densité indique qu’elle a bien plus de glace que de roche.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Rayon (toute la lune)' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives, presque grises. La zone du pôle Nord a été vue avec beaucoup moins de détails.',
      images: { surface: 'Surface : sondes Cassini et Voyager. Carte de Roatsch, Kersten, Hoffmeister et Wählisch, NASA/JPL/Space Science Institute et USGS (domaine public)' },
    },
    titan: {
      name: 'Titan',
      sceneLabel: 'Modèle 3D de Titan',
      scaleNote: 'Couches à l’échelle, selon un modèle avec océan.',
      interiorNotes: {
        iceShell: 'Les données du haut ont été mesurées par la sonde Huygens à l’endroit où elle s’est posée.',
        ocean: 'À une telle pression, l’eau reste liquide en dessous de 0 °C.',
        highPressureIce: 'La pression range ses molécules autrement et la rend plus dense que la glace ordinaire.',
        rockyCore: 'C’est de la roche dont les minéraux contiennent de l’eau.',
      },
      layersNote:
        'Il n’est pas certain que Titan ait un océan. Ce modèle, de 2018, en comprend un ; une étude de 2025 utilisant les données de la sonde Cassini conclut qu’il n’y a pas d’océan global, mais de la glace avec des couches de neige fondue et de petites poches d’eau. Il faut d’autres recherches pour trancher.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (mesurée par la sonde Cassini)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'Titan ne ressemble pas à cela depuis l’espace : une brume orange la couvre entièrement. C’est une carte faite en lumière infrarouge, qui traverse la brume, avec une couleur proche de celle de la brume. Les bords entre les photos sont visibles, surtout au nord. Le halo de l’atmosphère est illustratif.',
      images: {
        surface: 'Surface : sonde Cassini, NASA/JPL-Caltech/SSI',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    iapetus: {
      name: 'Japet',
      sceneLabel: 'Modèle 3D de Japet',
      scaleNote: 'Dessinée sans division : ses couches ne sont pas connues.',
      interiorNotes: {
        iceRockMix: 'Il pourrait être composé aux trois quarts de glace.',
      },
      layersNote:
        'Son intérieur n’est pas connu. Sa densité indique qu’elle est surtout faite de glace, avec un peu de roche. Elle est plus aplatie que ne l’explique sa rotation actuelle : elle garde la forme qu’elle avait quand elle tournait plus vite.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Saturne)',
        orbitalDistance: 'Distance moyenne à Saturne',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Rayon (toute la lune)' },
      },
      imagesNote:
        'C’est une mosaïque en noir et blanc à laquelle on a donné des teintes illustratives. Une moitié de Japet est sombre et l’autre est claire ; en réalité, le contraste est encore plus fort. La ligne droite de l’équateur est une chaîne de montagnes. Près des pôles, l’image est plus floue.',
      images: { surface: 'Surface : sondes Cassini et Voyager, NASA et USGS' },
    },
    uranus: {
      name: 'Uranus',
      sceneLabel: 'Modèle 3D d’Uranus',
      scaleNote: 'Couches à l’échelle. En réalité, les limites sont peut-être moins nettes.',
      interiorNotes: {
        envelope: 'Les données du haut sont celles du niveau où la pression est de 1 bar, proche de celle de l’air sur Terre.',
        waterLayer: 'Ce n’est ni de la glace ni un océan comme ceux de la Terre, mais de l’eau très chaude et comprimée, mélangée à de l’hydrogène. Le champ magnétique serait créé ici.',
        carbonLayer: 'Elle contient de moins en moins d’hydrogène en profondeur, et se mélange donc très peu.',
        rockyCore: 'D’autres calculs du même auteur donnent un noyau bien plus petit, ou aucun, et un intérieur plus froid.',
      },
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
      satellitesNote:
        'Seule Voyager 2 a visité ces satellites et elle n’a presque photographié que le sud : le nord a été comblé par une teinte unie. Les teintes sont illustratives.',
      unseenArea: 'l’hémisphère sud, qui n’était pas visible alors. Il a été comblé avec la couleur de l’équateur.',
      images: {
        surface: 'Nuages : télescope Hubble, programme OPAL (NASA, ESA, STScI)',
        colour: 'Couleur : Irwin et al. (2024), MNRAS',
        rings: 'Anneaux : mesures de NASA NSSDCA',
        licence: 'Licence des nuages : CC BY 4.0',
      },
    },
    miranda: {
      name: 'Miranda',
      sceneLabel: 'Modèle 3D de Miranda',
      scaleNote: 'Dessinée sans division : ses couches ne sont pas connues.',
      interiorNotes: {
        iceRockMix: 'On pense qu’elle contient autant de glace que de roche.',
      },
      layersNote:
        'Son intérieur n’est pas connu. Sa densité indique qu’elle est surtout faite de glace, avec un peu de roche. Sa forme suggère qu’elle a pu se séparer en partie en couches, mais les modèles de cette étude ne l’expliquent pas sans un épisode de forte chaleur causé par les marées.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Uranus)',
        orbitalDistance: 'Distance moyenne à Uranus',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Rayon (toute la lune)' },
      },
      imagesNote:
        'C’est une carte en noir et blanc à laquelle on a donné des teintes illustratives. Les grandes zones striées s’appellent des couronnes. Une seule sonde, Voyager 2, l’a visitée, en 1986, et elle n’a presque photographié que le sud : le reste a été comblé par une teinte unie. Ici, le sud est en haut, car c’est le côté de son pôle de rotation.',
      unseenArea: 'presque tout le nord : Voyager 2 n’a presque photographié que le sud. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : Voyager 2, avec l’aimable autorisation de NASA/JPL-Caltech/USGS',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    ariel: {
      name: 'Ariel',
      sceneLabel: 'Modèle 3D d’Ariel',
      scaleNote: 'Couches à l’échelle, selon un modèle avec océan.',
      interiorNotes: {
        ocean: 'C’est une couche très salée, restée après le gel du reste. Le sel l’aide à rester liquide bien en dessous de 0 °C.',
        rockyCore: 'C’est de la roche dont les minéraux contiennent de l’eau. Le modèle ne prévoit pas de noyau métallique.',
      },
      layersNote:
        'Personne n’a vérifié qu’elle a un océan. Ces couches sont celles d’un modèle de 2023 où il en reste un, mince et très salé, sous la glace. Qu’il soit encore liquide dépend de facteurs que l’on ne connaît pas encore.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Uranus)',
        orbitalDistance: 'Distance moyenne à Uranus',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une carte en noir et blanc à laquelle on a donné des teintes illustratives. Les longues lignes sont de grandes failles. Une seule sonde, Voyager 2, l’a visitée, en 1986, et elle n’a presque photographié que le sud : le reste a été comblé par une teinte unie. Ici, le sud est en haut, car c’est le côté de son pôle de rotation.',
      unseenArea: 'presque tout le nord : Voyager 2 n’a presque photographié que le sud. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : Voyager 2, avec l’aimable autorisation de NASA/JPL-Caltech/USGS',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    umbriel: {
      name: 'Umbriel',
      sceneLabel: 'Modèle 3D d’Umbriel',
      scaleNote: 'Couches à l’échelle, selon un modèle avec océan.',
      interiorNotes: {
        ocean: 'C’est une couche très salée, restée après le gel du reste. Le sel l’aide à rester liquide bien en dessous de 0 °C.',
        rockyCore: 'C’est de la roche dont les minéraux contiennent de l’eau. Le modèle ne prévoit pas de noyau métallique.',
      },
      layersNote:
        'Personne n’a vérifié qu’elle a un océan. Ces couches sont celles d’un modèle de 2023 où il en reste un, mince et très salé, sous la glace. Qu’il soit encore liquide dépend de facteurs que l’on ne connaît pas encore.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Uranus)',
        orbitalDistance: 'Distance moyenne à Uranus',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une carte en noir et blanc à laquelle on a donné des teintes illustratives. C’est la plus sombre des cinq grandes lunes d’Uranus. La tache claire du bord est le cratère Wunda. Une seule sonde, Voyager 2, l’a visitée, en 1986, et elle n’a presque photographié que le sud : le reste a été comblé par une teinte unie. Ici, le sud est en haut, car c’est le côté de son pôle de rotation.',
      unseenArea: 'presque tout le nord : Voyager 2 n’a presque photographié que le sud. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : Voyager 2, avec l’aimable autorisation de NASA/JPL-Caltech/USGS',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    titania: {
      name: 'Titania',
      sceneLabel: 'Modèle 3D de Titania',
      scaleNote: 'Couches à l’échelle, selon un modèle avec océan.',
      interiorNotes: {
        ocean: 'C’est une couche très salée, restée après le gel du reste. Le sel l’aide à rester liquide bien en dessous de 0 °C.',
        rockyCore: 'C’est de la roche dont les minéraux contiennent de l’eau. Le modèle ne prévoit pas de noyau métallique.',
      },
      layersNote:
        'Personne n’a vérifié qu’elle a un océan. Ces couches sont celles d’un modèle de 2023 où il en reste un, mince et très salé, sous la glace. Qu’il soit encore liquide dépend de facteurs que l’on ne connaît pas encore. La même étude envisage que la chaleur de l’intérieur ait créé plus tard un second océan.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Uranus)',
        orbitalDistance: 'Distance moyenne à Uranus',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une carte en noir et blanc à laquelle on a donné des teintes illustratives. La plus longue faille est Messina Chasmata. Une seule sonde, Voyager 2, l’a visitée, en 1986, et elle n’a presque photographié que le sud : le reste a été comblé par une teinte unie. Ici, le sud est en haut, car c’est le côté de son pôle de rotation.',
      unseenArea: 'presque tout le nord : Voyager 2 n’a presque photographié que le sud. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : Voyager 2, avec l’aimable autorisation de NASA/JPL-Caltech/USGS',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    oberon: {
      name: 'Obéron',
      sceneLabel: 'Modèle 3D d’Obéron',
      scaleNote: 'Couches à l’échelle, selon un modèle avec océan.',
      interiorNotes: {
        ocean: 'C’est une couche très salée, restée après le gel du reste. Le sel l’aide à rester liquide bien en dessous de 0 °C.',
        rockyCore: 'C’est de la roche dont les minéraux contiennent de l’eau. Le modèle ne prévoit pas de noyau métallique.',
      },
      layersNote:
        'Personne n’a vérifié qu’elle a un océan. Ces couches sont celles d’un modèle de 2023 où il en reste un, mince et très salé, sous la glace. Qu’il soit encore liquide dépend de facteurs que l’on ne connaît pas encore. La même étude envisage que la chaleur de l’intérieur ait créé plus tard un second océan.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Uranus)',
        orbitalDistance: 'Distance moyenne à Uranus',
        axialTilt: 'Inclinaison de l’axe par rapport à son orbite (estimée par des modèles)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une carte en noir et blanc à laquelle on a donné des teintes illustratives. Le cratère Hamlet a un fond sombre. Une seule sonde, Voyager 2, l’a visitée, en 1986, et elle n’a presque photographié que le sud : le reste a été comblé par une teinte unie. Ici, le sud est en haut, car c’est le côté de son pôle de rotation.',
      unseenArea: 'presque tout le nord : Voyager 2 n’a presque photographié que le sud. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : Voyager 2, avec l’aimable autorisation de NASA/JPL-Caltech/USGS',
        licence: 'Conditions d’utilisation des images du JPL',
      },
    },
    neptune: {
      name: 'Neptune',
      sceneLabel: 'Modèle 3D de Neptune',
      scaleNote: 'Couches à l’échelle. En réalité, les limites sont peut-être moins nettes.',
      interiorNotes: {
        envelope: 'Les données du haut sont celles du niveau où la pression est de 1 bar, proche de celle de l’air sur Terre.',
        waterLayer: 'Ce n’est ni de la glace ni un océan comme ceux de la Terre, mais de l’eau très chaude et comprimée, mélangée à de l’hydrogène. Le champ magnétique serait créé ici.',
        carbonLayer: 'Elle contient de moins en moins d’hydrogène en profondeur, et se mélange donc très peu.',
        rockyCore: 'D’autres calculs du même auteur donnent un intérieur plus froid.',
      },
      layersNote:
        'L’intérieur de Neptune est très mal connu : une seule sonde, Voyager 2, l’a visitée, en 1989. Ces couches sont celles du même modèle que pour Uranus, où l’eau se sépare des composés de carbone et d’azote. Il est compatible avec la gravité mesurée et pourrait expliquer son étrange champ magnétique, mais d’autres modèles proposent d’autres structures.',
      properties: {
        surfaceGravity: 'Gravité moyenne (là où la pression est de 1 bar)',
        rotationPeriod: 'Période de rotation (mesurée grâce à son champ magnétique)',
      },
      layerProperties: { rockyCore: { thickness: 'Rayon' } },
      imagesNote:
        'Les nuages sont une carte de septembre 2019, aux teintes ajustées à celles que verrait l’œil humain : le bleu intense des anciennes photos venait du contraste accentué. L’extrême nord n’était pas visible et a été complété avec la couleur voisine. Les anneaux sont à leur distance réelle, mais en réalité ils sont si ténus qu’on les verrait à peine ; les plus fins sont aussi dessinés plus larges. Les arcs de l’anneau extérieur, où s’accumule plus de matière, ne sont pas dessinés.',
      unseenArea: 'l’extrême nord, qui n’était pas visible alors. Il a été comblé avec la couleur voisine.',
      images: {
        surface: 'Nuages : télescope Hubble, programme OPAL (NASA, ESA, STScI)',
        colour: 'Couleur : Irwin et al. (2024), MNRAS',
        rings: 'Anneaux : mesures de NASA NSSDCA',
        licence: 'Licence des nuages : CC BY 4.0',
      },
    },
    triton: {
      name: 'Triton',
      sceneLabel: 'Modèle 3D de Triton',
      scaleNote: 'Couches à l’échelle, selon un modèle de l’intérieur.',
      interiorNotes: {
        iceShell: 'Il y a aussi de l’azote gelé en surface.',
        ocean: 'Le modèle fixe la température du haut ; ce n’est pas une mesure.',
      },
      layersNote:
        'Une seule sonde, Voyager 2, l’a visitée, en 1989. Personne n’a confirmé qu’elle a un océan : ces couches sont celles d’un modèle de 2026 sans noyau métallique. Si elle en avait un, l’océan serait plus épais, selon la même étude.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Neptune), en sens inverse de celle de Neptune',
        orbitalDistance: 'Distance moyenne à Neptune',
      },
      layerProperties: {
        rockyCore: { thickness: 'Rayon' },
      },
      imagesNote:
        'C’est une carte de la sonde Voyager 2, aux couleurs adoucies pour les rapprocher de celles de la photo de la NASA. La partie lisse du nord a été complétée : elle n’a pas été photographiée. Le côté opposé a été vu de plus loin et il est plus flou. Triton tourne autour de Neptune en sens inverse des autres grandes lunes : c’est pourquoi elle tourne ici dans l’autre sens.',
      unseenArea: 'le nord. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : Voyager 2, Paul Schenk (LPI), NASA et USGS (domaine public)',
        colour: 'Couleur : mosaïque en couleurs de Voyager 2, NASA',
      },
    },
    pluto: {
      name: 'Pluton',
      sceneLabel: 'Modèle 3D de Pluton',
      scaleNote: 'Couches à l’échelle. L’éventuel océan intérieur n’est pas dessiné.',
      interiorNotes: {
        iceMantle: 'Il y a aussi de l’azote gelé en surface. La température du haut est à mi-chemin entre les extrêmes connus.',
        rockyCore: 'La température du centre vient d’un modèle de son réchauffement au fil du temps.',
      },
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
      unseenArea: 'le sud, plongé dans l’obscurité au passage de New Horizons. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : New Horizons, NASA/JHUAPL/SwRI',
        detail: 'Détail : mosaïque de New Horizons, NASA/JHUAPL/SwRI/LPI et USGS',
        colour: 'Couleur : photo en teintes naturelles de New Horizons, NASA',
        relief: 'Relief : New Horizons, NASA et USGS',
        licence: 'Conditions d’utilisation des contenus de la NASA',
      },
    },
    charon: {
      name: 'Charon',
      sceneLabel: 'Modèle 3D de Charon',
      scaleNote: 'Couches à l’échelle, selon un modèle de l’intérieur.',
      interiorNotes: {
        iceMantle: 'La température du haut est celle utilisée par le modèle, pas une mesure.',
        rockyCore: 'La température du centre vient d’un modèle de son réchauffement au fil du temps.',
      },
      layersNote:
        'Une seule sonde, New Horizons, l’a visitée, en 2015. On pense qu’elle a un noyau rocheux sous un manteau de glace. Elle a pu avoir un océan dans le passé, qui selon ce modèle aurait déjà gelé.',
      properties: {
        rotationPeriod: 'Période de rotation (égale à la période orbitale : elle montre toujours la même face à Pluton)',
        orbitalDistance: 'Distance moyenne à Pluton',
      },
      layerProperties: {
        iceMantle: { thickness: 'Épaisseur approximative', meanDensity: 'Densité de la glace, supposée dans le modèle' },
        rockyCore: { thickness: 'Rayon approximatif', meanDensity: 'Densité moyenne supposée dans le modèle' },
      },
      imagesNote:
        'C’est une carte en noir et blanc de la sonde New Horizons, à laquelle on a donné des teintes illustratives : en réalité, Charon est grise, avec un pôle Nord sombre et rougeâtre. La partie lisse du sud a été complétée : il y faisait nuit au passage de la sonde. Le côté qui n’a pas été vu de près est plus flou. Le relief est exagéré, et absent là où il n’a pas été mesuré.',
      unseenArea: 'le sud, plongé dans l’obscurité au passage de New Horizons. Il a été comblé par une teinte unie.',
      images: {
        surface: 'Surface : New Horizons, NASA/JHUAPL/SwRI/LPI',
        relief: 'Relief : New Horizons, NASA et USGS',
      },
    },
  },
};
