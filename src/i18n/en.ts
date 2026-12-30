import type { Translation } from './types';

export const en: Translation = {
  languageName: 'English',
  description: 'Explore the solar system in 3D: planets, moons and surfaces, with scientific data and cited sources.',
  home: {
    title: 'Astrocosmia — Explore the solar system in 3D',
    introduction: 'Explore the solar system in 3D: planets, moons and surfaces, with scientific data and their sources.',
    introductionLabel: 'Introduction',
    startExploring: 'Start exploring',
    closeIntroduction: 'Close introduction',
  },
  author: {
    by: 'Created by Lucas Gaitan',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    credits: 'Credits and legal notice',
  },
  chooseLanguage: 'Language',
  navigation: 'Solar system bodies',
  toggleNavigation: 'Show or hide the list of bodies',
  dwarfPlanet: 'dwarf planet',
  moons: 'Moons',
  sceneHint: 'Drag in any direction to rotate. Scroll or pinch to zoom.',
  sceneLoading: 'Preparing 3D view…',
  axisHint: 'The line marks the rotation axis, at its real tilt.',
  uprightAxisHint: 'The line marks the rotation axis. It is drawn upright because its tilt is still to be verified.',
  sceneError: 'The 3D model can’t be displayed. Check that WebGL is enabled in your browser.',
  showInterior: 'Show interior',
  showMoons: 'Show moons',
  noMoons: 'It has no known natural moons.',
  moonsHint:
    'The moons start from today’s positions and their motion is sped up, by the same factor for all of them. The direction of the light is illustrative. Tap or point at a moon to see its name.',
  moonList: 'Visible moons',
  openMoon: 'Open its page',
  scale: 'Scale',
  visualScale: 'Visual scale',
  realScale: 'True scale',
  visualScaleNote: 'Sizes and distances adapted',
  realScaleNote:
    'Sizes and distances in their true proportions. A dot marks moons too small to be seen.',
  pause: 'Pause',
  resume: 'Resume',
  imagesTitle: 'Images',
  unseenArea: 'Area without images',
  approximateSurface: 'Approximate surface detail',
  approximateSurfaceNote: 'the finest grain is invented, because the map does not reach that level of detail. The craters are those of the map.',
  pending: 'Awaiting verification',
  uncertaintyUnknown: 'margin of error not stated',
  calculated: 'Calculated: not a figure published by the source',
  calculatedFrom: 'Input data',
  source: 'Source',
  checkedOn: 'Checked on',
  confidenceLabel: 'Confidence',
  confidence: { high: 'high', medium: 'medium', low: 'low' },
  properties: {
    meanRadius: 'Mean radius',
    mass: 'Mass',
    meanDensity: 'Mean density',
    surfaceGravity: 'Surface gravity',
    rotationPeriod: 'Rotation period (relative to the stars)',
    orbitalPeriod: 'Orbital period (relative to the stars)',
    orbitalDistance: 'Mean distance from the Sun',
    axialTilt: 'Axial tilt',
  },
  eccentricity: 'Orbital eccentricity',
  inclination: {
    ecliptic: 'Orbital inclination to Earth’s orbit',
    equator: 'Orbital inclination to the planet’s equator',
    laplace: 'Orbital inclination to its Laplace plane (the average plane it wobbles around)',
  },
  layersTitle: 'Internal layers',
  layers: {
    convectionZone: 'Convection zone',
    radiativeZone: 'Radiative zone',
    fusionCore: 'Core',
    iceShell: 'Outer ice shell',
    ocean: 'Liquid water ocean',
    highPressureIce: 'High-pressure ice',
    lithosphere: 'Lithosphere',
    crust: 'Crust',
    mantle: 'Mantle',
    core: 'Core',
    outerCore: 'Outer core',
    innerCore: 'Inner core',
    molecularHydrogen: 'Molecular hydrogen',
    heliumRain: 'Helium rain',
    metallicHydrogen: 'Metallic hydrogen',
    coreTransition: 'Core transition',
    envelope: 'Hydrogen and helium envelope',
    diluteCore: 'Dilute core',
    waterLayer: 'Water and hydrogen',
    carbonLayer: 'Carbon, nitrogen and hydrogen',
    iceMantle: 'Water-ice mantle',
    rockyCore: 'Rocky core',
    iceRockMix: 'Mix of rock and ice',
    iceInterior: 'Water ice, perhaps with some rock',
    porousRock: 'Rock with many empty spaces',
  },
  layerProperties: { thickness: 'Thickness', meanDensity: 'Mean density' },
  interior: {
    notice: 'Artistic representation based on scientific data. The colours are not real.',
    estimated: 'Estimated structure',
    hint: 'Point at or tap a layer to see its data. Click to keep it open.',
    composition: 'Composition',
    state: 'State',
    temperature: 'Temperature',
    pressure: 'Pressure',
    depth: 'Depth',
    depthNote: 'Calculated from the thicknesses in the fact sheet',
    confidence: 'Confidence level',
    top: 'Top',
    bottom: 'Bottom',
    byMass: 'by mass',
    edge: 'Upper boundary',
    sharp: 'sharp',
    gradual: 'gradual',
    edgeWidth: 'about',
    close: 'Close',
    quality: 'Quality',
    low: 'Low',
    high: 'High',
    magnified: 'Magnified view',
    states: {
      plasma: 'Plasma: gas so hot that its atoms lose electrons',
      solid: 'Solid',
      deformableSolid: 'Hot solid that deforms very slowly',
      partlyMolten: 'Solid with a little magma between the grains',
      liquid: 'Liquid',
      denseFluid: 'Dense fluid: gas turns gradually into liquid',
      metallicFluid: 'Fluid that conducts electricity like a metal',
      conductingFluid: 'Hot fluid that conducts electricity',
      stableFluid: 'Fluid in stable layers that hardly mix',
    },
    substances: {
      hydrogen: 'hydrogen',
      helium: 'helium',
      heavyElements: 'heavier elements',
      silicates: 'silicate rocks',
      ironMagnesiumSilicates: 'iron and magnesium silicates',
      iron: 'iron',
      nickel: 'nickel',
      lightElements: 'lighter elements',
      sulfur: 'sulphur',
      water: 'water',
      carbon: 'carbon',
      nitrogen: 'nitrogen',
      waterIce: 'water ice',
      salts: 'salts',
      hydratedSilicates: 'silicate rocks with water in their minerals',
    },
  },
  bodies: {
    sun: {
      name: 'Sun',
      sceneLabel: '3D model of the Sun',
      scaleNote: 'Layers to scale. The Sun’s atmosphere is not drawn.',
      layersNote:
        'The Sun has no solid surface: what we see is the photosphere, a very thin layer of gas. In the core, hydrogen turns into helium and releases the energy that makes the Sun shine. The edge of the core is not a sharp line, and other sources place it slightly further out. The densities are calculated with a model of the interior that is checked against the Sun’s vibrations.',
      properties: {
        surfaceGravity: 'Gravity at the equator',
        rotationPeriod: 'Rotation period at 16° latitude (shorter at the equator, longer at the poles)',
        orbitalPeriod: 'Orbital period around the centre of the galaxy, in millions of years (Ma)',
        orbitalDistance: 'Distance to the centre of the galaxy',
        axialTilt: 'Axial tilt relative to Earth’s orbit',
      },
      interiorNotes: {
        convectionZone: 'Hot plasma rises and cooler plasma sinks. The temperature at the top is that of the photosphere, the visible surface.',
        radiativeZone: 'Energy crosses it as light, without the plasma rising and sinking.',
        fusionCore: 'Hydrogen turns into helium, which is why there is less hydrogen at the centre.',
      },
      layerProperties: { fusionCore: { thickness: 'Approximate radius' } },
      imagesNote:
        'This map is made from 28 daily pictures taken in May 2024, a very active period: the dark spots are cooler areas that change within days or weeks. The pictures have an artificial orange colour; here the Sun looks almost white, as it does to the naked eye from space. The glow is illustrative and the poles have been filled in. Never look at the Sun without protection.',
      unseenArea: 'the poles, which are seen almost edge-on from Earth. They have been filled with a plain tone.',
      images: { surface: 'Surface: NASA/SDO and the HMI science team', licence: 'SDO image use conditions' },
    },
    mercury: {
      name: 'Mercury',
      sceneLabel: '3D model of Mercury',
      scaleNote: 'Layers to scale. The crust is the thin line at the edge.',
      interiorNotes: {
        crust: 'The temperature at the top is an average: it exceeds 400 °C in sunlight and is extremely cold at night. There is almost no atmosphere: the pressure is at most the one shown.',
        mantle: 'It is solid rock, not lava, and very thin for the size of the planet.',
        core: 'At least its outer part is moving liquid metal, which generates Mercury’s magnetic field. The centre may be solid.',
      },
      layersNote:
        'The core takes up most of the planet. There is evidence that its centre is solid, but its size is poorly known and it is not drawn here.',
      layerProperties: {
        crust: { thickness: 'Mean thickness' },
        mantle: { meanDensity: 'Mean density, crust included' },
        core: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic of satellite images, brightened to make it easier to see. Near the south pole there are dark areas, in shadow or without data. The relief is exaggerated to make it visible.',
      images: { surface: 'Surface: MESSENGER spacecraft, NASA/JHUAPL/Carnegie Science/Arizona State University, Applied Coherent Technology and USGS', relief: 'Relief: Becker et al. (2016), USGS' },
    },
    venus: {
      name: 'Venus',
      sceneLabel: '3D model of Venus',
      scaleNote: 'Layers to scale. The crust is the thin line at the edge.',
      interiorNotes: {
        crust: 'This is the hottest surface of any planet, because of the greenhouse effect of its atmosphere.',
        mantle: 'It is solid rock, not lava. The temperature at the top is the one beneath the rigid part.',
        core: 'It is not known whether it is liquid, solid or both. It is drawn still because Venus does not generate its own magnetic field.',
      },
      layersNote:
        'The interior of Venus is poorly known: these figures come from a simple two-layer model. Another study puts the core radius between 2930 and 4350 km. There could be a solid inner core, which is not drawn here.',
      properties: { rotationPeriod: 'Rotation period (relative to the stars), in the opposite direction to Earth' },
      layerProperties: {
        crust: { thickness: 'Mean thickness' },
        mantle: { meanDensity: 'Mean density from the model, crust included' },
        core: { thickness: 'Approximate radius', meanDensity: 'Mean density assumed in the model' },
      },
      imagesNote:
        'Venus does not look like this from space: thick clouds cover it completely. This map was made with radar, which passes through them, and its colours are artificial. Data are missing in some areas, mostly near the poles. The relief and atmosphere are exaggerated to make them visible.',
      unseenArea: 'some areas, mostly near the poles.',
      images: { surface: 'Surface: Magellan radar, NASA and USGS (public domain)', relief: 'Relief: Magellan altimeter, Ford et al. (1997), USGS' },
    },
    earth: {
      name: 'Earth',
      sceneLabel: '3D model of the Earth',
      scaleNote: 'Layers to scale. The crust is the thin line at the edge.',
      interiorNotes: {
        crust: 'The temperature at the bottom varies a lot from place to place.',
        mantle: 'This is solid rock, not lava. The temperatures are those at depths of 50 and 2,800 km, leaving out the plates, which are colder. Further down it rises quickly to that of the core.',
        outerCore: 'Earth’s magnetic field is generated here.',
        innerCore: 'It is solid, although very hot, because of the enormous pressure.',
      },
      layerProperties: {
        crust: {
          thickness: 'Mean thickness under the continents',
          meanDensity: 'Mean density under the continents',
        },
        innerCore: { thickness: 'Radius' },
      },
      imagesNote:
        'These are mosaics of satellite images, not a live view. The relief, cloud height and atmosphere are exaggerated to make them visible.',
      images: {
        surface: 'Surface: Blue Marble, August 2004 (NASA)',
        clouds: 'Clouds: Blue Marble, 2002 (NASA)',
        relief: 'Relief: GEBCO data (NASA)',
        licence: 'NASA media use conditions',
      },
    },
    moon: {
      name: 'Moon',
      sceneLabel: '3D model of the Moon',
      scaleNote: 'Layers to scale. The crust is the thin line at the edge.',
      interiorNotes: {
        crust: 'The temperature at the top is midway between day and night at the equator, which are very different. There is almost no atmosphere.',
        mantle: 'It is solid rock, not lava.',
        outerCore: 'It is liquid metal. It is drawn still because the Moon no longer has a global magnetic field like Earth’s.',
      },
      layersNote:
        'There may be a partially molten layer between the mantle and the core, which is not drawn here.',
      properties: { orbitalDistance: 'Mean distance from the Earth' },
      layerProperties: {
        crust: { thickness: 'Mean thickness', meanDensity: 'Mean density in the highlands' },
        innerCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a mosaic of satellite images with adjusted natural tones. Near the poles, the image has less detail and no colour. The relief is exaggerated to make it visible.',
      images: {
        surface: 'Surface: LRO spacecraft camera, NASA',
        relief: 'Relief: LOLA altimeter, NASA',
        licence: 'NASA media use conditions',
      },
    },
    mars: {
      name: 'Mars',
      sceneLabel: '3D model of Mars',
      scaleNote: 'Layers to scale. The crust is the thin line at the edge.',
      interiorNotes: {
        crust: 'The temperature at the top is the surface average.',
        mantle: 'It is solid rock, not lava. Next to the core it may be partly molten.',
        core: 'It is liquid metal, perhaps with a solid centre. It is drawn still because Mars no longer generates a global magnetic field.',
      },
      layersNote:
        'The interior of Mars is still being studied, and studies disagree on the size of the core. One from 2025 also detects a solid inner core about 613 km in radius, which is not drawn here.',
      layerProperties: {
        crust: { thickness: 'Mean thickness' },
        core: { thickness: 'Radius' },
      },
      imagesNote:
        'This is an artificially coloured mosaic of satellite images: the tones are approximate. The relief and atmosphere are exaggerated to make them visible.',
      satellitesNote:
        'Phobos and Deimos are drawn as spheres, although they are really irregular. The tones are illustrative, and an area of Deimos without images has been filled in.',
      images: { surface: 'Surface: Viking mosaic, NASA Ames and USGS (public domain)', relief: 'Relief: MOLA altimeter, NASA' },
    },
    phobos: {
      name: 'Phobos',
      sceneLabel: '3D model of Phobos',
      scaleNote: 'Drawn undivided. Its shape comes from a model made from pictures; the cracks and gaps inside are illustrative.',
      interiorNotes: {
        porousRock: 'The temperature at the top is midway between the highest and lowest measured. The pressure at the centre is very low because it is so small.',
      },
      layersNote:
        'Its interior is not known. Its density is low for rock, so it must contain many empty spaces: between 12 and 20% of its volume according to this study, which describes it as fractured but in one piece.',
      properties: {
        surfaceGravity: 'Mean surface gravity, as if it were a sphere',
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Mars)',
        orbitalDistance: 'Mean distance from Mars',
        axialTilt: 'Mean axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        porousRock: { thickness: 'Radius (whole moon)' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative tones. The large crater is Stickney.',
      images: {
        surface: 'Surface: Phil Stooke, from pictures by the Viking orbiters and other spacecraft; USGS and Planetary Data System (public domain)',
        shape: 'Shape: model by Robert Gaskell from Viking orbiter pictures, NASA Planetary Data System',
        licence: 'NASA media use conditions',
      },
    },
    deimos: {
      name: 'Deimos',
      sceneLabel: '3D model of Deimos',
      scaleNote: 'Drawn undivided. Its shape comes from a model made with photographs; the gaps and fragments inside are illustrative.',
      interiorNotes: {
        porousRock: 'The pressure at the centre is very low because it is so small.',
      },
      layersNote:
        'Its interior is not known. Its density is very low for rock, so it must contain many empty spaces: between 23 and 44% of its volume according to this study, which describes it as a loosely held collection of fragments.',
      properties: {
        surfaceGravity: 'Mean surface gravity, as if it were a sphere',
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Mars)',
        orbitalDistance: 'Mean distance from Mars',
      },
      layerProperties: {
        porousRock: { thickness: 'Radius (whole moon)' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative tones. One half was photographed from close up and the other from far away, so it looks blurrier. The USGS service does not state a licence for this map.',
      unseenArea: 'part of the north. JPL’s map leaves it blank; in this one it looks very blurry.',
      images: {
        surface: 'Surface: Viking orbiters. Map by Philip Stooke, with Chris Jongkind and Megan Arntz (2001), published by USGS. Stooke, P., Stooke Small Bodies Maps V3.0. MULTI-SA-MULTI-6-STOOKEMAPS-V3.0. NASA Planetary Data System, 2015',
        shape: 'Shape: model by Peter Thomas from Viking orbiter pictures, NASA/JPL (NAIF)',
        licence: 'NASA media use conditions',
      },
    },
    jupiter: {
      name: 'Jupiter',
      sceneLabel: '3D model of Jupiter',
      scaleNote: 'Layers to scale. The changes are gradual, and their width in the drawing is illustrative.',
      layersNote:
        'Jupiter has no solid surface: the gas gradually turns into liquid. Its core is dilute, mixed with the hydrogen around it. These layers come from one model that fits the Juno spacecraft’s measurements; other models shift the boundaries or add a small compact core.',
      properties: {
        surfaceGravity: 'Mean gravity (where the pressure is 1 bar)',
        rotationPeriod: 'Rotation period (measured from its magnetic field)',
      },
      interiorNotes: {
        molecularHydrogen: 'The data at the top are for the level where the pressure is 1 bar, similar to that of the air on Earth.',
        heliumRain: 'Helium is thought to separate from hydrogen here and fall as droplets.',
        coreTransition: 'The heavy elements increase gradually inwards.',
        diluteCore: 'It has no clear edge: it blends gradually into what surrounds it.',
      },
      layerProperties: { diluteCore: { thickness: 'Radius' } },
      imagesNote:
        'This map was made with images from December 2000. The colours are close to what the human eye would see. What you see are clouds, which change over time. There is less detail near the poles. The planet looks flattened, as it really is.',
      images: {
        surface: 'Clouds: Cassini spacecraft, NASA/JPL/Space Science Institute',
        licence: 'JPL image use conditions',
      },
    },
    io: {
      name: 'Io',
      sceneLabel: '3D model of Io',
      scaleNote: 'Layers to scale. The lithosphere is the thin line at the edge.',
      interiorNotes: {
        lithosphere: 'It is the rigid layer that the volcanoes pierce. The temperature at the bottom is the one estimated for the source of the lava.',
        mantle: 'It is solid rock with a little magma between the grains, not a sea of lava. Jupiter’s tides heat it.',
        core: 'It is assumed to be liquid because the mantle is very hot. It is drawn still because it is not known whether it moves.',
      },
      layersNote:
        'Io is the most volcanically active place in the solar system. These layers come from a model: the size of the core depends on its composition, which is not known. Another study puts its radius between 350 and 900 km.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Jupiter)',
        orbitalDistance: 'Mean distance from Jupiter',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        core: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a mosaic of pictures from the Galileo and Voyager spacecraft. The colours are approximate: to the naked eye, Io would look paler and more yellow. The reddish ring surrounds the volcano Pele. The surface changes with the eruptions, and there is less detail near the poles.',
      unseenArea: 'both poles. The map fills them in from the surrounding terrain.',
      images: { surface: 'Surface: Galileo and Voyager spacecraft, NASA and USGS (public domain)' },
    },
    europa: {
      name: 'Europa',
      sceneLabel: '3D model of Europa',
      scaleNote: 'Layers to scale. The ice is the pale line at the edge.',
      interiorNotes: {
        iceShell: 'The temperature at the top is the calculated average for the whole surface.',
        ocean: 'It stays liquid thanks to heat from the interior and to salt.',
        core: 'The model assumes it is made of iron. It is not known whether it is solid or liquid.',
      },
      layersNote:
        'A salty ocean is thought to lie beneath the ice, but nobody has seen it directly. These layers come from a model with 30 km of ice; the same study also considers a shell only 5 km thick.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Jupiter)',
        orbitalDistance: 'Mean distance from Jupiter',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        core: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic given tones close to those of a natural-colour picture. Some areas were photographed from closer than others, so the edges between pictures are visible. An area near the south pole has been filled in.',
      unseenArea: 'an area near the south pole. It has been filled in from the surrounding terrain.',
      images: {
        surface: 'Surface: Galileo and Voyager spacecraft. Map by Tammy Becker, USGS',
        colour: 'Colour: picture from the Galileo spacecraft, NASA',
      },
    },
    ganymede: {
      name: 'Ganymede',
      sceneLabel: '3D model of Ganymede',
      scaleNote: 'Layers to scale.',
      interiorNotes: {
        iceShell: 'The temperature at the top is midway between the daytime extremes.',
        ocean: 'Under this much pressure, water stays liquid below 0 °C.',
        highPressureIce: 'It is not like freezer ice: the pressure arranges its molecules differently and makes it denser.',
        core: 'It is moving liquid metal: Ganymede is the only moon known to have its own magnetic field.',
      },
      layersNote:
        'This is the largest moon in the solar system, bigger than Mercury. It is thought to have an ocean between two layers of ice: the lower one is solid because of the enormous pressure. These layers come from a model; the thicknesses change with the temperature and saltiness of the water.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Jupiter)',
        orbitalDistance: 'Mean distance from Jupiter',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models, ignoring the ocean)',
      },
      layerProperties: {
        core: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic, brightened and given tones close to those of a natural-colour picture. The edges between pictures with different detail are visible. Some areas near the poles have been filled in.',
      unseenArea: 'areas near both poles. They have been filled in from the surrounding terrain.',
      images: {
        surface: 'Surface: Galileo and Voyager spacecraft, NASA and USGS (public domain)',
        colour: 'Colour: picture from the Galileo spacecraft, NASA',
      },
    },
    callisto: {
      name: 'Callisto',
      sceneLabel: '3D model of Callisto',
      scaleNote: 'Layers to scale, according to a model of the interior.',
      interiorNotes: {
        iceRockMix: 'The ice and rock never fully separated.',
      },
      layersNote:
        'Its interior seems to be only partly separated into layers: beneath the ice and a possible ocean there would be a mix of rock and ice. At the centre there could be a core of rock and iron up to 500–700 km in radius, which is not drawn here.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Jupiter)',
        orbitalDistance: 'Mean distance from Jupiter',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models, ignoring the ocean)',
      },
      layerProperties: {
        iceShell: { thickness: 'Approximate thickness' },
        ocean: { thickness: 'Approximate thickness' },
        iceRockMix: { thickness: 'Approximate radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative tones. It has been brightened a lot: in reality, Callisto is the darkest of Jupiter’s four large moons. The edges between pictures with different detail are visible, and some areas near the poles have been filled in.',
      unseenArea: 'areas near both poles. They have been filled in from the surrounding terrain.',
      images: {
        surface: 'Surface: Galileo and Voyager spacecraft, NASA and USGS (public domain)',
        colour: 'Colour: picture from the Galileo spacecraft, NASA',
      },
    },
    saturn: {
      name: 'Saturn',
      sceneLabel: '3D model of Saturn',
      scaleNote: 'Layers to scale. The core fades out gradually, and the width of that change is illustrative.',
      interiorNotes: {
        envelope: 'The figures at the top are for the level where the pressure is 1 bar, similar to that of the air on Earth. Those at the bottom are approximate.',
        diluteCore: 'It has no clear edge. Its layers are stable: they hardly rise or sink.',
      },
      layersNote:
        'Saturn has no solid surface. Waves in its rings show that the core is dilute: a mixture of ice, rock, hydrogen and helium that fades out at about 60% of the radius. Within the envelope, hydrogen becomes metallic at some depth, which is not drawn here. Other models propose a smaller, compact core.',
      properties: {
        surfaceGravity: 'Mean gravity (where the pressure is 1 bar)',
        rotationPeriod: 'Rotation period (System III; the exact value is debated)',
      },
      layerProperties: { diluteCore: { thickness: 'Radius' } },
      imagesNote:
        'The clouds are a map from August 2025 with approximate colours. The strip along the equator hidden by the rings and the poles have been filled in with neighbouring tones. The rings are a photo from 2008, placed to scale; their transparency is approximate and the faintest ones are missing. The shadow of the rings on the planet is not drawn.',
      unseenArea: 'the strip along the equator hidden by the rings, and the poles. They have been filled with neighbouring tones.',
      images: {
        surface: 'Clouds: Hubble telescope, OPAL programme (NASA, ESA, STScI)',
        rings: 'Rings: Cassini spacecraft, NASA/JPL/Space Science Institute',
        licence: 'Licence of the clouds: CC BY 4.0',
      },
    },
    mimas: {
      name: 'Mimas',
      sceneLabel: '3D model of Mimas',
      scaleNote: 'Layers to scale, according to a model of the interior.',
      interiorNotes: {
        ocean: 'This ocean is inferred from its wobble, not seen.',
      },
      layersNote:
        'Its wobble shows that there is an ocean beneath the ice, which could be very young. The size of the core is poorly known: the midpoint between 82 and 181 km is used here, and the ocean fills what is left.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Approximate radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative, almost grey tones. The large crater is Herschel, almost a third of the moon’s diameter. Near the poles the picture is blurrier.',
      images: {
        surface: 'Surface: Cassini spacecraft, DLR/NASA/JPL/SSI',
        licence: 'JPL image use conditions',
      },
    },
    enceladus: {
      name: 'Enceladus',
      sceneLabel: '3D model of Enceladus',
      scaleNote: 'Layers to scale.',
      interiorNotes: {
        ocean: 'The temperature at the top comes from other models, with thinner and thicker ice than this one.',
        rockyCore: 'The ocean water is in contact with this rock.',
      },
      layersNote:
        'Beneath the ice there is an ocean that surrounds the whole moon. At the south pole, where the ice shell is much thinner, jets of water vapour and ice grains shoot out into space.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative, almost grey tones. In reality, Enceladus is white and very bright. The jets at the south pole are not drawn.',
      images: { surface: 'Surface: Cassini spacecraft. Map by Paul Schenk and William McKinnon (2024), Planetary Data System and USGS' },
    },
    tethys: {
      name: 'Tethys',
      sceneLabel: '3D model of Tethys',
      scaleNote: 'Drawn undivided: its layers are not known.',
      interiorNotes: {
        iceInterior: 'At this temperature, ice is as hard as rock.',
      },
      layersNote:
        'Its interior is not known. Its density is almost that of water ice, so it must contain very little rock.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
      },
      layerProperties: {
        iceInterior: { thickness: 'Radius (whole moon)' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative, almost grey tones. The large crater is Odysseus. Near the poles the picture is blurrier.',
      images: { surface: 'Surface: Cassini spacecraft. Map by Roatsch, Kersten, Hoffmeister and Wählisch, NASA/JPL/Space Science Institute and USGS (public domain)' },
    },
    dione: {
      name: 'Dione',
      sceneLabel: '3D model of Dione',
      scaleNote: 'Layers to scale.',
      interiorNotes: {
        iceShell: 'At this temperature, ice is as hard as rock.',
      },
      layersNote:
        'Its gravity and shape fit an ocean beneath a thick ice shell, but the margins are large and there is no direct proof.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative, almost grey tones. The pale lines are large cracks with walls of ice. Near the poles the picture is blurrier.',
      images: { surface: 'Surface: Cassini and Voyager spacecraft, NASA and USGS (public domain)' },
    },
    rhea: {
      name: 'Rhea',
      sceneLabel: '3D model of Rhea',
      scaleNote: 'Drawn undivided: it does not seem to have well-separated layers.',
      interiorNotes: {
        iceRockMix: 'The temperature at the top is midway between sunlit and shaded areas. About three quarters is thought to be ice.',
      },
      layersNote:
        'Measurements by the Cassini spacecraft fit a mix of ice and rock with little separation into layers, but they also allow a denser core. Its density shows that it has much more ice than rock.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Radius (whole moon)' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative, almost grey tones. The area around the north pole was seen in much less detail.',
      images: { surface: 'Surface: Cassini and Voyager spacecraft. Map by Roatsch, Kersten, Hoffmeister and Wählisch, NASA/JPL/Space Science Institute and USGS (public domain)' },
    },
    titan: {
      name: 'Titan',
      sceneLabel: '3D model of Titan',
      scaleNote: 'Layers to scale, according to a model with an ocean.',
      interiorNotes: {
        iceShell: 'The figures at the top were measured by the Huygens probe where it landed.',
        ocean: 'Under this much pressure, water stays liquid below 0 °C.',
        highPressureIce: 'The pressure arranges its molecules differently and makes it denser than ordinary ice.',
        rockyCore: 'It is rock with water inside its minerals.',
      },
      layersNote:
        'It is not clear that Titan has an ocean. This model, from 2018, includes one; a 2025 study using data from the Cassini spacecraft concludes that there is no global ocean, but ice with layers of slush and small pockets of water. More research is needed to settle it.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
        axialTilt: 'Axial tilt relative to its orbit (measured by the Cassini spacecraft)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is not how Titan looks from space: an orange haze covers it completely. This is a map made with infrared light, which passes through the haze, given a colour similar to that of the haze. The edges between pictures are visible, especially in the north. The glow of the atmosphere is illustrative.',
      images: {
        surface: 'Surface: Cassini spacecraft, NASA/JPL-Caltech/SSI',
        licence: 'JPL image use conditions',
      },
    },
    iapetus: {
      name: 'Iapetus',
      sceneLabel: '3D model of Iapetus',
      scaleNote: 'Drawn undivided: its layers are not known.',
      interiorNotes: {
        iceRockMix: 'It has been suggested that three quarters of it is ice.',
      },
      layersNote:
        'Its interior is not known. Its density shows that it is mostly ice, with some rock. It is more flattened than its current spin would explain: it keeps the shape it had when it was spinning faster.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Saturn)',
        orbitalDistance: 'Mean distance from Saturn',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Radius (whole moon)' },
      },
      imagesNote:
        'This is a black-and-white mosaic given illustrative tones. One half of Iapetus is dark and the other is bright; in reality the contrast is even greater. The straight line along the equator is a mountain ridge. Near the poles the picture is blurrier.',
      images: { surface: 'Surface: Cassini and Voyager spacecraft, NASA and USGS' },
    },
    uranus: {
      name: 'Uranus',
      sceneLabel: '3D model of Uranus',
      scaleNote: 'Layers to scale. The real boundaries may be less sharp.',
      interiorNotes: {
        envelope: 'The figures at the top are for the level where the pressure is 1 bar, similar to that of the air on Earth.',
        waterLayer: 'It is neither ice nor an ocean like those on Earth, but very hot, compressed water mixed with hydrogen. The magnetic field would be generated here.',
        carbonLayer: 'It contains less hydrogen the deeper it is, which is why it hardly mixes.',
        rockyCore: 'Other calculations by the same author give a much smaller core or none, and a colder interior.',
      },
      layersNote:
        'The interior of Uranus is poorly known: only one spacecraft, Voyager 2, has visited it, in 1986. These layers come from a model in which water separates from carbon and nitrogen compounds, like oil from water. It fits the measured gravity and could explain the planet’s strange magnetic field, but other models propose different structures.',
      properties: {
        surfaceGravity: 'Mean gravity (where the pressure is 1 bar)',
        rotationPeriod:
          'Rotation period (measured from its magnetic field), in the opposite direction to Earth',
      },
      layerProperties: { rockyCore: { thickness: 'Radius' } },
      imagesNote:
        'The clouds are a map from December 2021, with tones adjusted to what the human eye would see. The southern hemisphere was not visible then and has been filled in with the colour of the equator. The rings are at their real distance but drawn much wider and brighter: the largest is less than 100 km wide. The two outermost ones are missing. Uranus spins almost on its side, which is why its rings look nearly upright.',
      satellitesNote:
        'Only Voyager 2 has visited these moons, and it photographed little beyond the south: the north has been filled with a plain tone. The tones are illustrative.',
      unseenArea: 'the southern hemisphere, which was not visible then. It has been filled with the colour of the equator.',
      images: {
        surface: 'Clouds: Hubble telescope, OPAL programme (NASA, ESA, STScI)',
        colour: 'Colour: Irwin et al. (2024), MNRAS',
        rings: 'Rings: measurements from NASA NSSDCA',
        licence: 'Licence of the clouds: CC BY 4.0',
      },
    },
    miranda: {
      name: 'Miranda',
      sceneLabel: '3D model of Miranda',
      scaleNote: 'Drawn undivided: its layers are not known.',
      interiorNotes: {
        iceRockMix: 'It is thought to contain similar amounts of ice and rock.',
      },
      layersNote:
        'Its interior is not known. Its density shows that it is mostly ice, with some rock. Its shape suggests that it may have partly separated into layers, but the models in this study cannot explain that without an episode of strong heating caused by tides.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Uranus)',
        orbitalDistance: 'Mean distance from Uranus',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        iceRockMix: { thickness: 'Radius (whole moon)' },
      },
      imagesNote:
        'This is a black-and-white map given illustrative tones. The large grooved areas are called coronae. Only one spacecraft, Voyager 2, has visited it, in 1986, and it photographed little beyond the south: the rest has been filled with a plain tone. South is at the top here, because that is the side of its spin pole.',
      unseenArea: 'almost all of the north: Voyager 2 photographed little beyond the south. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: Voyager 2, courtesy NASA/JPL-Caltech/USGS',
        licence: 'JPL image use conditions',
      },
    },
    ariel: {
      name: 'Ariel',
      sceneLabel: '3D model of Ariel',
      scaleNote: 'Layers to scale, according to a model with an ocean.',
      interiorNotes: {
        ocean: 'It is a very salty layer left behind as the rest froze. Salt helps it stay liquid well below 0 °C.',
        rockyCore: 'It is rock with water inside its minerals. The model does not expect a metal core.',
      },
      layersNote:
        'Nobody has confirmed that it has an ocean. These layers come from a 2023 model in which a thin, very salty one remains beneath the ice. Whether it is still liquid depends on things that are not yet known.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Uranus)',
        orbitalDistance: 'Mean distance from Uranus',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white map given illustrative tones. The long lines are large faults. Only one spacecraft, Voyager 2, has visited it, in 1986, and it photographed little beyond the south: the rest has been filled with a plain tone. South is at the top here, because that is the side of its spin pole.',
      unseenArea: 'almost all of the north: Voyager 2 photographed little beyond the south. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: Voyager 2, courtesy NASA/JPL-Caltech/USGS',
        licence: 'JPL image use conditions',
      },
    },
    umbriel: {
      name: 'Umbriel',
      sceneLabel: '3D model of Umbriel',
      scaleNote: 'Layers to scale, according to a model with an ocean.',
      interiorNotes: {
        ocean: 'It is a very salty layer left behind as the rest froze. Salt helps it stay liquid well below 0 °C.',
        rockyCore: 'It is rock with water inside its minerals. The model does not expect a metal core.',
      },
      layersNote:
        'Nobody has confirmed that it has an ocean. These layers come from a 2023 model in which a thin, very salty one remains beneath the ice. Whether it is still liquid depends on things that are not yet known.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Uranus)',
        orbitalDistance: 'Mean distance from Uranus',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white map given illustrative tones. It is the darkest of the five large moons of Uranus. The bright patch at the edge is the crater Wunda. Only one spacecraft, Voyager 2, has visited it, in 1986, and it photographed little beyond the south: the rest has been filled with a plain tone. South is at the top here, because that is the side of its spin pole.',
      unseenArea: 'almost all of the north: Voyager 2 photographed little beyond the south. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: Voyager 2, courtesy NASA/JPL-Caltech/USGS',
        licence: 'JPL image use conditions',
      },
    },
    titania: {
      name: 'Titania',
      sceneLabel: '3D model of Titania',
      scaleNote: 'Layers to scale, according to a model with an ocean.',
      interiorNotes: {
        ocean: 'It is a very salty layer left behind as the rest froze. Salt helps it stay liquid well below 0 °C.',
        rockyCore: 'It is rock with water inside its minerals. The model does not expect a metal core.',
      },
      layersNote:
        'Nobody has confirmed that it has an ocean. These layers come from a 2023 model in which a thin, very salty one remains beneath the ice. Whether it is still liquid depends on things that are not yet known. The same study suggests that heat from the interior could have created a second ocean later on.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Uranus)',
        orbitalDistance: 'Mean distance from Uranus',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white map given illustrative tones. The longest fault is Messina Chasmata. Only one spacecraft, Voyager 2, has visited it, in 1986, and it photographed little beyond the south: the rest has been filled with a plain tone. South is at the top here, because that is the side of its spin pole.',
      unseenArea: 'almost all of the north: Voyager 2 photographed little beyond the south. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: Voyager 2, courtesy NASA/JPL-Caltech/USGS',
        licence: 'JPL image use conditions',
      },
    },
    oberon: {
      name: 'Oberon',
      sceneLabel: '3D model of Oberon',
      scaleNote: 'Layers to scale, according to a model with an ocean.',
      interiorNotes: {
        ocean: 'It is a very salty layer left behind as the rest froze. Salt helps it stay liquid well below 0 °C.',
        rockyCore: 'It is rock with water inside its minerals. The model does not expect a metal core.',
      },
      layersNote:
        'Nobody has confirmed that it has an ocean. These layers come from a 2023 model in which a thin, very salty one remains beneath the ice. Whether it is still liquid depends on things that are not yet known. The same study suggests that heat from the interior could have created a second ocean later on.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Uranus)',
        orbitalDistance: 'Mean distance from Uranus',
        axialTilt: 'Axial tilt relative to its orbit (estimated with models)',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a black-and-white map given illustrative tones. The crater Hamlet has a dark floor. Only one spacecraft, Voyager 2, has visited it, in 1986, and it photographed little beyond the south: the rest has been filled with a plain tone. South is at the top here, because that is the side of its spin pole.',
      unseenArea: 'almost all of the north: Voyager 2 photographed little beyond the south. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: Voyager 2, courtesy NASA/JPL-Caltech/USGS',
        licence: 'JPL image use conditions',
      },
    },
    neptune: {
      name: 'Neptune',
      sceneLabel: '3D model of Neptune',
      scaleNote: 'Layers to scale. The real boundaries may be less sharp.',
      interiorNotes: {
        envelope: 'The figures at the top are for the level where the pressure is 1 bar, similar to that of the air on Earth.',
        waterLayer: 'It is neither ice nor an ocean like those on Earth, but very hot, compressed water mixed with hydrogen. The magnetic field would be generated here.',
        carbonLayer: 'It contains less hydrogen the deeper it is, which is why it hardly mixes.',
        rockyCore: 'Other calculations by the same author give a colder interior.',
      },
      layersNote:
        'The interior of Neptune is poorly known: only one spacecraft, Voyager 2, has visited it, in 1989. These layers come from the same model as those of Uranus, in which water separates from carbon and nitrogen compounds. It fits the measured gravity and could explain the planet’s strange magnetic field, but other models propose different structures.',
      properties: {
        surfaceGravity: 'Mean gravity (where the pressure is 1 bar)',
        rotationPeriod: 'Rotation period (measured from its magnetic field)',
      },
      layerProperties: { rockyCore: { thickness: 'Radius' } },
      imagesNote:
        'The clouds are a map from September 2019, with tones adjusted to what the human eye would see: the deep blue of older pictures came from enhanced contrast. The far north was not visible then and has been filled in with the neighbouring colour. The rings are at their real distance, but in reality they are so faint that they would hardly be visible; the thinnest ones are also drawn wider. The arcs of the outer ring, where more material gathers, are not drawn.',
      unseenArea: 'the far north, which was not visible then. It has been filled with the neighbouring colour.',
      images: {
        surface: 'Clouds: Hubble telescope, OPAL programme (NASA, ESA, STScI)',
        colour: 'Colour: Irwin et al. (2024), MNRAS',
        rings: 'Rings: measurements from NASA NSSDCA',
        licence: 'Licence of the clouds: CC BY 4.0',
      },
    },
    triton: {
      name: 'Triton',
      sceneLabel: '3D model of Triton',
      scaleNote: 'Layers to scale, according to a model of the interior.',
      interiorNotes: {
        iceShell: 'There is also frozen nitrogen on the surface.',
        ocean: 'The model sets the temperature at the top; it is not a measurement.',
      },
      layersNote:
        'Only one spacecraft, Voyager 2, has visited it, in 1989. Nobody has confirmed that it has an ocean: these layers come from a 2026 model without a metal core. If it had one, the ocean would be thicker, according to the same study.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Neptune), in the opposite direction to Neptune',
        orbitalDistance: 'Mean distance from Neptune',
      },
      layerProperties: {
        rockyCore: { thickness: 'Radius' },
      },
      imagesNote:
        'This is a map from the Voyager 2 spacecraft, with the colours softened to bring them closer to those of the NASA picture. The smooth northern part has been filled in: it was not photographed. The opposite side was seen from further away and is blurrier. Triton orbits Neptune in the opposite direction to the other large moons, which is why it spins the other way here.',
      unseenArea: 'the north. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: Voyager 2, Paul Schenk (LPI), NASA and USGS (public domain)',
        colour: 'Colour: colour mosaic from Voyager 2, NASA',
      },
    },
    pluto: {
      name: 'Pluto',
      sceneLabel: '3D model of Pluto',
      scaleNote: 'Layers to scale. The possible inner ocean is not drawn.',
      interiorNotes: {
        iceMantle: 'There is also frozen nitrogen on the surface. The temperature at the top is midway between the known extremes.',
        rockyCore: 'The temperature at the centre comes from a model of how it has warmed over time.',
      },
      layersNote:
        'Only one spacecraft, New Horizons, has visited it, in 2015. Pluto is thought to have a rocky core under a mantle of water ice, and perhaps a liquid ocean between them. Nobody has measured this directly: these figures are estimates, and the core could also contain a lot of organic matter.',
      properties: {
        rotationPeriod: 'Rotation period (relative to the stars), in the opposite direction to Earth',
      },
      layerProperties: {
        iceMantle: { thickness: 'Approximate thickness', meanDensity: 'Density of ice, assumed in the calculation' },
        rockyCore: { thickness: 'Approximate radius' },
      },
      imagesNote:
        'This is a map from the New Horizons spacecraft, with tones brought closer to what the human eye would see. The smooth southern part has been filled in: it was night there when the spacecraft flew past, so it was not photographed. The side opposite the heart was seen from further away and is blurrier. The relief is exaggerated, and missing where it was not measured. Pluto is a dwarf planet and is strongly tilted: its north pole points downwards.',
      unseenArea: 'the south, which was in darkness when New Horizons flew past. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: New Horizons, NASA/JHUAPL/SwRI',
        detail: 'Detail: New Horizons mosaic, NASA/JHUAPL/SwRI/LPI and USGS',
        colour: 'Colour: natural-colour picture from New Horizons, NASA',
        relief: 'Relief: New Horizons, NASA and USGS',
        licence: 'NASA media use conditions',
      },
    },
    charon: {
      name: 'Charon',
      sceneLabel: '3D model of Charon',
      scaleNote: 'Layers to scale, according to a model of the interior.',
      interiorNotes: {
        iceMantle: 'The temperature at the top is the one used by the model, not a measurement.',
        rockyCore: 'The temperature at the centre comes from a model of how it has warmed over time.',
      },
      layersNote:
        'Only one spacecraft, New Horizons, has visited it, in 2015. It is thought to have a rocky core under a mantle of ice. It may have had an ocean in the past, which according to this model would have frozen by now.',
      properties: {
        rotationPeriod: 'Rotation period (same as the orbital period: it always shows the same side to Pluto)',
        orbitalDistance: 'Mean distance from Pluto',
      },
      layerProperties: {
        iceMantle: { thickness: 'Approximate thickness', meanDensity: 'Density of ice, assumed in the model' },
        rockyCore: { thickness: 'Approximate radius', meanDensity: 'Mean density assumed in the model' },
      },
      imagesNote:
        'This is a black-and-white map from the New Horizons spacecraft given illustrative tones: in reality, Charon is grey, with a dark, reddish north pole. The smooth southern part has been filled in: it was night there when the spacecraft flew past. The side that was not seen up close is blurrier. The relief is exaggerated, and missing where it was not measured.',
      unseenArea: 'the south, which was in darkness when New Horizons flew past. It has been filled with a plain tone.',
      images: {
        surface: 'Surface: New Horizons, NASA/JHUAPL/SwRI/LPI',
        relief: 'Relief: New Horizons, NASA and USGS',
      },
    },
  },
};
