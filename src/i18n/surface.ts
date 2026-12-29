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
  /** Qué es real y qué está recreado en el suelo cercano. */
  closeUp: string;
  illustrative: string;
  elevation: string;
  photo: string;
  selfPortrait: string;
  panorama: string;
  route: string;
  licence: string;
  /** Condiciones de las fotos de Curiosity; le siguen los enlaces. */
  photoLicence: string;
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
    notice: 'Relieve: medido. Suelo cercano: recreado a partir de fotos. Color: ajustado.',
    edge: 'Fin de la zona: aquí acaba el recorrido.',
    steep: 'Pendiente demasiado fuerte: busca otro camino.',
    credits: 'Fuentes y licencias',
    place:
      'Murray Buttes, cráter Gale. Curiosity pasó por aquí en 2016. Se puede recorrer un cuadrado de 480 por 480 metros, a escala real y sin exagerar el relieve.',
    resolution:
      'El relieve tiene una altura por metro, pero no distingue formas de menos de unos 4 metros. Cada píxel de la foto tomada desde órbita son 25 centímetros. Nada de eso se ha exagerado ni completado.',
    closeUp:
      'De cerca, esa foto no basta. La arena, la grava y la roca que ves a tus pies son texturas hechas con trozos de una foto de Curiosity tomada en Murray Buttes. Se colocan según la pendiente y el brillo de la foto orbital, y su relieve se estima. La forma de las placas de roca y sus grietas es inventada. El conjunto se parece al suelo real, pero ninguna grieta ni piedra está en su sitio exacto.',
    illustrative:
      'La foto orbital es en blanco y negro. Su color y el de las texturas se toman de la panorámica de Curiosity, que la NASA ajustó para que se vea como con la luz de la Tierra. En Marte, a simple vista, no se vería igual. El cielo y la bruma son provisionales. Las sombras grandes son las del momento en que se tomó la foto orbital. Al este se ve a lo lejos la unión entre dos mediciones, con un escalón que no existe.',
    elevation: 'Relieve: «MSL Gale Merged DEM 1m», de Parker y Calef (2016). NASA, JPL-Caltech, Universidad de Arizona y USGS',
    photo: 'Foto: «MSL Gale Merged Orthophoto Mosaic 25cm», de Calef y Parker (2016). NASA, JPL-Caltech, Universidad de Arizona y USGS',
    selfPortrait: 'Texturas del suelo: autorretrato de Curiosity en Murray Buttes (PIA20844). NASA/JPL-Caltech/MSSS',
    panorama: 'Tonos: panorámica de Curiosity en Murray Buttes (PIA20840). NASA/JPL-Caltech/MSSS',
    route: 'Punto de partida: recorrido de Curiosity, NASA/JPL-Caltech',
    licence: 'Los dos mapas son de uso libre; el USGS pide citar a sus autores. Consultados el',
    photoLicence: 'Las fotos de Curiosity se pueden usar citando su origen; para un uso comercial hace falta permiso de MSSS. Condiciones:',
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
    notice: 'Relief: measured. Nearby ground: recreated from photographs. Colour: adjusted.',
    edge: 'Edge of the area: the walk ends here.',
    steep: 'Slope too steep: find another way.',
    credits: 'Sources and licences',
    place:
      'Murray Buttes, Gale crater. Curiosity drove through here in 2016. You can explore a square of 480 by 480 metres, at real scale and without exaggerating the relief.',
    resolution:
      'The relief has one height per metre, but it cannot show shapes smaller than about 4 metres. Each pixel of the photograph taken from orbit covers 25 centimetres. None of this has been exaggerated or filled in.',
    closeUp:
      'Up close, that photograph is not enough. The sand, gravel and rock at your feet are textures made from pieces of a photograph Curiosity took at Murray Buttes. They are placed according to the slope and the brightness of the orbital photograph, and their relief is estimated. The shape of the rock slabs and their cracks is invented. The result looks like the real ground, but no crack or stone is in its exact place.',
    illustrative:
      'The orbital photograph is black and white. Its colour and that of the textures come from the Curiosity panorama, which NASA adjusted to look as it would under light on Earth. It would not look the same to the naked eye on Mars. The sky and the haze are provisional. The large shadows are those of the moment the orbital photograph was taken. In the distance to the east you can see the join between two measurements, with a step that does not exist.',
    elevation: 'Relief: “MSL Gale Merged DEM 1m”, by Parker and Calef (2016). NASA, JPL-Caltech, University of Arizona and USGS',
    photo: 'Photograph: “MSL Gale Merged Orthophoto Mosaic 25cm”, by Calef and Parker (2016). NASA, JPL-Caltech, University of Arizona and USGS',
    selfPortrait: 'Ground textures: Curiosity self-portrait at Murray Buttes (PIA20844). NASA/JPL-Caltech/MSSS',
    panorama: 'Tones: Curiosity panorama at Murray Buttes (PIA20840). NASA/JPL-Caltech/MSSS',
    route: 'Starting point: Curiosity traverse, NASA/JPL-Caltech',
    licence: 'Both maps are free to use; the USGS asks for the authors to be credited. Checked on',
    photoLicence: 'The Curiosity photographs may be used if their source is credited; commercial use needs permission from MSSS. Terms:',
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
    notice: 'Relief : mesuré. Sol proche : recréé à partir de photos. Couleur : ajustée.',
    edge: 'Limite de la zone : la promenade s’arrête ici.',
    steep: 'Pente trop forte : cherchez un autre chemin.',
    credits: 'Sources et licences',
    place:
      'Murray Buttes, cratère Gale. Curiosity est passé par ici en 2016. On peut parcourir un carré de 480 mètres sur 480, à l’échelle réelle et sans exagérer le relief.',
    resolution:
      'Le relief comporte une hauteur par mètre, mais il ne distingue pas les formes de moins de 4 mètres environ. Chaque pixel de la photo prise depuis l’orbite couvre 25 centimètres. Rien de cela n’a été exagéré ni complété.',
    closeUp:
      'De près, cette photo ne suffit pas. Le sable, le gravier et la roche à vos pieds sont des textures faites avec des morceaux d’une photo prise par Curiosity à Murray Buttes. Elles sont placées selon la pente et la luminosité de la photo orbitale, et leur relief est estimé. La forme des plaques de roche et de leurs fissures est inventée. L’ensemble ressemble au vrai sol, mais aucune fissure ni pierre n’est à sa place exacte.',
    illustrative:
      'La photo orbitale est en noir et blanc. Sa couleur et celle des textures viennent du panorama de Curiosity, que la NASA a ajusté pour le montrer comme sous la lumière de la Terre. À l’œil nu, sur Mars, on ne le verrait pas ainsi. Le ciel et la brume sont provisoires. Les grandes ombres sont celles du moment où la photo orbitale a été prise. Au loin, à l’est, on voit la jonction entre deux mesures, avec une marche qui n’existe pas.',
    elevation: 'Relief : « MSL Gale Merged DEM 1m », de Parker et Calef (2016). NASA, JPL-Caltech, université de l’Arizona et USGS',
    photo: 'Photo : « MSL Gale Merged Orthophoto Mosaic 25cm », de Calef et Parker (2016). NASA, JPL-Caltech, université de l’Arizona et USGS',
    selfPortrait: 'Textures du sol : autoportrait de Curiosity à Murray Buttes (PIA20844). NASA/JPL-Caltech/MSSS',
    panorama: 'Tons : panorama de Curiosity à Murray Buttes (PIA20840). NASA/JPL-Caltech/MSSS',
    route: 'Point de départ : parcours de Curiosity, NASA/JPL-Caltech',
    licence: 'Les deux cartes sont libres d’utilisation ; l’USGS demande de citer leurs auteurs. Consultées le',
    photoLicence: 'Les photos de Curiosity peuvent être utilisées en citant leur source ; un usage commercial demande l’autorisation de MSSS. Conditions :',
    framesPerSecond: 'images par seconde',
  },
};

export function surfaceUrl(locale: Locale): string {
  return `${locale === DEFAULT_LOCALE ? '' : `/${locale}`}/mars/surface/`;
}
