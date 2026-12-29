import { DEFAULT_LOCALE, type Locale } from './index';

/** Textos de la página para caminar por Marte. */
export interface SurfaceTexts {
  title: string;
  description: string;
  sceneLabel: string;
  /** Botón de la ficha de Marte que lleva a esta página. */
  enter: string;
  back: string;
  loading: string;
  start: string;
  controls: string;
  keys: string;
  run: string;
  mouse: string;
  escape: string;
  keyboardNeeded: string;
  /** Aviso permanente sobre los datos. */
  notice: string;
  edge: string;
  steep: string;
  credits: string;
  place: string;
  resolution: string;
  illustrative: string;
  elevation: string;
  photo: string;
  route: string;
  licence: string;
  framesPerSecond: string;
}

export const surfaceTexts: Record<Locale, SurfaceTexts> = {
  es: {
    title: 'Superficie de Marte: Murray Buttes',
    description: 'Paseo en 3D por Murray Buttes, en el cráter Gale de Marte, con relieve medido desde órbita.',
    sceneLabel: 'Terreno 3D de Murray Buttes, en Marte',
    enter: 'Caminar por la superficie',
    back: 'Volver a Marte',
    loading: 'Cargando el terreno…',
    start: 'Caminar',
    controls: 'Controles',
    keys: 'W A S D o flechas: caminar',
    run: 'Mayúsculas: ir más rápido',
    mouse: 'Ratón: mirar',
    escape: 'Escape: liberar el cursor',
    keyboardNeeded: 'Para caminar hace falta un teclado. En una pantalla táctil, arrastra para mirar.',
    notice: 'Relieve medido desde órbita. El detalle cercano es aproximado.',
    edge: 'Fin de la zona: aquí acaba el recorrido.',
    steep: 'Pendiente demasiado fuerte: busca otro camino.',
    credits: 'Fuentes y licencias',
    place:
      'Murray Buttes, cráter Gale. Curiosity pasó por aquí en 2016. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
    resolution:
      'El relieve tiene una altura por metro, pero no distingue formas de menos de unos 4 metros. Cada píxel de la foto son 25 centímetros. No se ha añadido ningún detalle.',
    illustrative:
      'La foto es en blanco y negro: el tono rojizo es ilustrativo. El cielo y la bruma son provisionales. Las sombras de la foto son las del momento en que se tomó. Al este se ve a lo lejos la unión entre dos mediciones, con un escalón que no existe.',
    elevation: 'Relieve: «MSL Gale Merged DEM 1m», de Parker y Calef (2016). NASA, JPL-Caltech, Universidad de Arizona y USGS',
    photo: 'Foto: «MSL Gale Merged Orthophoto Mosaic 25cm», de Calef y Parker (2016). NASA, JPL-Caltech, Universidad de Arizona y USGS',
    route: 'Punto de partida: recorrido de Curiosity, NASA/JPL-Caltech',
    licence: 'Los dos mapas son de uso libre; el USGS pide citar a sus autores. Consultados el',
    framesPerSecond: 'imágenes por segundo',
  },
  en: {
    title: 'Surface of Mars: Murray Buttes',
    description: '3D walk through Murray Buttes, in Gale crater on Mars, with relief measured from orbit.',
    sceneLabel: '3D terrain of Murray Buttes, on Mars',
    enter: 'Walk on the surface',
    back: 'Back to Mars',
    loading: 'Loading the terrain…',
    start: 'Walk',
    controls: 'Controls',
    keys: 'W A S D or arrow keys: walk',
    run: 'Shift: go faster',
    mouse: 'Mouse: look around',
    escape: 'Escape: release the cursor',
    keyboardNeeded: 'You need a keyboard to walk. On a touch screen, drag to look around.',
    notice: 'Relief measured from orbit. Close-up detail is approximate.',
    edge: 'Edge of the area: the walk ends here.',
    steep: 'Slope too steep: find another way.',
    credits: 'Sources and licences',
    place:
      'Murray Buttes, Gale crater. Curiosity drove through here in 2016. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
    resolution:
      'The relief has one height per metre, but it cannot show shapes smaller than about 4 metres. Each pixel of the photograph covers 25 centimetres. No detail has been added.',
    illustrative:
      'The photograph is black and white: the reddish tone is illustrative. The sky and the haze are provisional. The shadows in the photograph are those of the moment it was taken. In the distance to the east you can see the join between two measurements, with a step that does not exist.',
    elevation: 'Relief: “MSL Gale Merged DEM 1m”, by Parker and Calef (2016). NASA, JPL-Caltech, University of Arizona and USGS',
    photo: 'Photograph: “MSL Gale Merged Orthophoto Mosaic 25cm”, by Calef and Parker (2016). NASA, JPL-Caltech, University of Arizona and USGS',
    route: 'Starting point: Curiosity traverse, NASA/JPL-Caltech',
    licence: 'Both maps are free to use; the USGS asks for the authors to be credited. Checked on',
    framesPerSecond: 'frames per second',
  },
  fr: {
    title: 'Surface de Mars : Murray Buttes',
    description: 'Promenade en 3D à Murray Buttes, dans le cratère Gale sur Mars, avec un relief mesuré depuis l’orbite.',
    sceneLabel: 'Terrain 3D de Murray Buttes, sur Mars',
    enter: 'Marcher sur la surface',
    back: 'Retour à Mars',
    loading: 'Chargement du terrain…',
    start: 'Marcher',
    controls: 'Commandes',
    keys: 'Z Q S D (W A S D sur un clavier QWERTY) ou flèches : marcher',
    run: 'Majuscule : aller plus vite',
    mouse: 'Souris : regarder',
    escape: 'Échap : libérer le curseur',
    keyboardNeeded: 'Il faut un clavier pour marcher. Sur un écran tactile, faites glisser pour regarder.',
    notice: 'Relief mesuré depuis l’orbite. Le détail proche est approximatif.',
    edge: 'Limite de la zone : la promenade s’arrête ici.',
    steep: 'Pente trop forte : cherchez un autre chemin.',
    credits: 'Sources et licences',
    place:
      'Murray Buttes, cratère Gale. Curiosity est passé par ici en 2016. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
    resolution:
      'Le relief comporte une hauteur par mètre, mais il ne distingue pas les formes de moins de 4 mètres environ. Chaque pixel de la photo couvre 25 centimètres. Aucun détail n’a été ajouté.',
    illustrative:
      'La photo est en noir et blanc : le ton rougeâtre est illustratif. Le ciel et la brume sont provisoires. Les ombres de la photo sont celles du moment de la prise de vue. Au loin, à l’est, on voit la jonction entre deux mesures, avec une marche qui n’existe pas.',
    elevation: 'Relief : « MSL Gale Merged DEM 1m », de Parker et Calef (2016). NASA, JPL-Caltech, université de l’Arizona et USGS',
    photo: 'Photo : « MSL Gale Merged Orthophoto Mosaic 25cm », de Calef et Parker (2016). NASA, JPL-Caltech, université de l’Arizona et USGS',
    route: 'Point de départ : parcours de Curiosity, NASA/JPL-Caltech',
    licence: 'Les deux cartes sont libres d’utilisation ; l’USGS demande de citer leurs auteurs. Consultées le',
    framesPerSecond: 'images par seconde',
  },
};

export function surfaceUrl(locale: Locale): string {
  return `${locale === DEFAULT_LOCALE ? '' : `/${locale}`}/mars/surface/`;
}
