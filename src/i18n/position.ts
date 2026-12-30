import type { Locale } from './index';

type Side = 'north' | 'south' | 'east' | 'west';
type Eight<T> = readonly [T, T, T, T, T, T, T, T];

/** Lo que el panel escribe mientras se camina. */
export interface PositionWords {
  sides: Record<Side, string>;
  /** Los ocho puntos de la brújula desde el norte, hacia el este. */
  points: Eight<string>;
  /** Hacia dónde se está desde el inicio, en el mismo orden. */
  towards: Eight<string>;
  atStart: string;
  fold: string;
  unfold: string;
  copied: string;
  copyError: string;
}

/** Textos del panel que dice dónde se está, y de la llegada. */
export interface PositionTexts {
  title: string;
  continent: string;
  country: string;
  region: string;
  feature: string;
  site: string;
  hemisphere: string;
  north: string;
  south: string;
  /** Ni región ni accidente con nombre de la UAI. */
  unnamed: string;
  near: (name: string) => string;
  informal: (name: string) => string;
  latitude: string;
  longitude: string;
  altitude: string;
  /** `sea`, solo para las alturas de Meteor Crater, medidas en NAVD88. Mapzen no documenta su referencia: `level`. */
  from: { sea: string; level: string; mola: string; ellipsoid: string; start: string; radius: (kilometres: string) => string };
  heading: string;
  start: string;
  rough: string;
  margin: (size: string, estimated: boolean) => string;
  copy: string;
  globe: string;
  map: string;
  mapStart: string;
  mapStop: string;
  keys: readonly string[];
  /** En «Fuentes y licencias», antes de los nombres. */
  names: string;
  arriving: string;
  skip: string;
  words: PositionWords;
  descent: {
    planet: string;
    depth: string;
    below: (kilometres: string) => string;
    above: (kilometres: string) => string;
    systemThree: string;
    pending: string;
  };
}

export const positionTexts: Record<Locale, PositionTexts> = {
  es: {
    title: 'Dónde estás',
    continent: 'Continente',
    country: 'País',
    region: 'Región',
    feature: 'Accidente',
    site: 'Sitio',
    hemisphere: 'Hemisferio',
    north: 'Norte',
    south: 'Sur',
    unnamed: 'Sin nombre oficial',
    near: (name) => `Cerca de ${name}`,
    informal: (name) => `«${name}» no es un nombre oficial.`,
    latitude: 'Latitud',
    longitude: 'Longitud',
    altitude: 'Altitud',
    from: {
      sea: 'sobre el nivel del mar (NAVD88)',
      level: 'sobre el nivel del mar',
      mola: 'desde el nivel cero de Marte (MOLA)',
      ellipsoid: 'desde el elipsoide de referencia',
      start: 'desde el punto de inicio',
      radius: (kilometres) => `desde la esfera de ${kilometres} km de radio`,
    },
    heading: 'Rumbo',
    start: 'Inicio a',
    rough: 'Posición orientativa',
    margin: (size, estimated) => `Margen: ${size}${estimated ? ', estimado' : ''}`,
    copy: 'Copiar coordenadas',
    globe: 'Globo con un punto en el lugar',
    map: 'Mapa de la zona, con el norte arriba, sus límites y tu posición',
    mapStart: 'Inicio',
    mapStop: 'Foto',
    keys: ['M: plegar el panel de posición', 'K: copiar coordenadas'],
    names: 'Nombres oficiales de la UAI:',
    arriving: 'Llegando a',
    skip: 'Saltar',
    words: {
      sides: { north: 'N', south: 'S', east: 'E', west: 'O' },
      points: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
      towards: ['al norte', 'al nordeste', 'al este', 'al sudeste', 'al sur', 'al sudoeste', 'al oeste', 'al noroeste'],
      atStart: 'Estás en el inicio',
      fold: 'Plegar el panel de posición',
      unfold: 'Desplegar el panel de posición',
      copied: 'Coordenadas copiadas',
      copyError: 'No se han podido copiar',
    },
    descent: {
      planet: 'Planeta',
      depth: 'Profundidad',
      below: (kilometres) => `${kilometres} km bajo el nivel de 1 bar`,
      above: (kilometres) => `0 km: faltan ${kilometres} km para el nivel de 1 bar`,
      systemThree: 'Sistema III',
      pending: 'Pendiente de verificar',
    },
  },
  en: {
    title: 'Where you are',
    continent: 'Continent',
    country: 'Country',
    region: 'Region',
    feature: 'Feature',
    site: 'Site',
    hemisphere: 'Hemisphere',
    north: 'Northern',
    south: 'Southern',
    unnamed: 'No official name',
    near: (name) => `Near ${name}`,
    informal: (name) => `“${name}” is not an official name.`,
    latitude: 'Latitude',
    longitude: 'Longitude',
    altitude: 'Altitude',
    from: {
      sea: 'above sea level (NAVD88)',
      level: 'above sea level',
      mola: 'from the zero level of Mars (MOLA)',
      ellipsoid: 'from the reference ellipsoid',
      start: 'from the starting point',
      radius: (kilometres) => `from the sphere of ${kilometres} km radius`,
    },
    heading: 'Heading',
    start: 'From start',
    rough: 'Approximate position',
    margin: (size, estimated) => `Margin: ${size}${estimated ? ', estimated' : ''}`,
    copy: 'Copy coordinates',
    globe: 'Globe with a dot at the site',
    map: 'Map of the area, north up, with its limits and your position',
    mapStart: 'Start',
    mapStop: 'Photograph',
    keys: ['M: fold the position panel', 'K: copy coordinates'],
    names: 'Official IAU names:',
    arriving: 'Arriving at',
    skip: 'Skip',
    words: {
      sides: { north: 'N', south: 'S', east: 'E', west: 'W' },
      points: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
      towards: ['to the north', 'to the northeast', 'to the east', 'to the southeast', 'to the south', 'to the southwest', 'to the west', 'to the northwest'],
      atStart: 'You are at the start',
      fold: 'Fold the position panel',
      unfold: 'Unfold the position panel',
      copied: 'Coordinates copied',
      copyError: 'They could not be copied',
    },
    descent: {
      planet: 'Planet',
      depth: 'Depth',
      below: (kilometres) => `${kilometres} km below the 1 bar level`,
      above: (kilometres) => `0 km: ${kilometres} km to go to the 1 bar level`,
      systemThree: 'System III',
      pending: 'Pending verification',
    },
  },
  fr: {
    title: 'Où vous êtes',
    continent: 'Continent',
    country: 'Pays',
    region: 'Région',
    feature: 'Relief',
    site: 'Site',
    hemisphere: 'Hémisphère',
    north: 'Nord',
    south: 'Sud',
    unnamed: 'Sans nom officiel',
    near: (name) => `Près de ${name}`,
    informal: (name) => `« ${name} » n’est pas un nom officiel.`,
    latitude: 'Latitude',
    longitude: 'Longitude',
    altitude: 'Altitude',
    from: {
      sea: 'au-dessus du niveau de la mer (NAVD88)',
      level: 'au-dessus du niveau de la mer',
      mola: 'depuis le niveau zéro de Mars (MOLA)',
      ellipsoid: 'depuis l’ellipsoïde de référence',
      start: 'depuis le point de départ',
      radius: (kilometres) => `depuis la sphère de ${kilometres} km de rayon`,
    },
    heading: 'Cap',
    start: 'Départ à',
    rough: 'Position indicative',
    margin: (size, estimated) => `Marge : ${size}${estimated ? ', estimée' : ''}`,
    copy: 'Copier les coordonnées',
    globe: 'Globe avec un point sur le site',
    map: 'Carte de la zone, nord en haut, avec ses limites et votre position',
    mapStart: 'Départ',
    mapStop: 'Photo',
    keys: ['M : replier le panneau de position', 'K : copier les coordonnées'],
    names: 'Noms officiels de l’UAI :',
    arriving: 'Arrivée à',
    skip: 'Passer',
    words: {
      sides: { north: 'N', south: 'S', east: 'E', west: 'O' },
      points: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
      towards: ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'],
      atStart: 'Vous êtes au départ',
      fold: 'Replier le panneau de position',
      unfold: 'Déplier le panneau de position',
      copied: 'Coordonnées copiées',
      copyError: 'Impossible de les copier',
    },
    descent: {
      planet: 'Planète',
      depth: 'Profondeur',
      below: (kilometres) => `${kilometres} km sous le niveau de 1 bar`,
      above: (kilometres) => `0 km : encore ${kilometres} km jusqu’au niveau de 1 bar`,
      systemThree: 'Système III',
      pending: 'À vérifier',
    },
  },
};

/** El nombre del sitio es lo que va detrás de los dos puntos en el título de su página. */
export function siteName(title: string): string {
  const name = title.slice(title.indexOf(':') + 1).trim();
  return name.charAt(0).toUpperCase() + name.slice(1);
}
