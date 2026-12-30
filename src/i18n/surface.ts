import type { Fidelity } from '../surface/places/place';
import type { PlaceId } from '../surface/places/load';
import { siteUrl } from '../url';
import { DEFAULT_LOCALE, type Locale } from './index';

/** Textos comunes de las páginas para explorar una superficie. Los de cada lugar están en src/surface/places. */
export interface SurfaceTexts {
  /** Botón de la ficha del astro que lleva a esta página. */
  enter: string;
  loading: string;
  start: string;
  pause: string;
  controls: string;
  keys: string;
  run: string;
  jump: string;
  mouse: string;
  escape: string;
  /** Controles en una pantalla táctil. */
  touch: readonly string[];
  /** Nombre de la palanca y del botón de salto para quien usa un lector de pantalla. */
  stick: string;
  jumpButton: string;
  edge: string;
  steep: string;
  stone: string;
  /** Paradas con fotos de las misiones. */
  stop: {
    open: string;
    /** Cómo abrirla mientras se camina con teclado. */
    hint: string;
    metres: string;
    loading: string;
    error: string;
    close: string;
    look: string;
    /** Lo mismo, en una pantalla táctil. */
    touchLook: string;
    info: string;
    details: string;
    source: string;
  };
  gravity: string;
  gravityNote: string;
  /** Donde se vuela en lugar de caminar. */
  fly: {
    start: string;
    keys: string;
    up: string;
    down: string;
    touch: readonly string[];
    stick: string;
    upButton: string;
    downButton: string;
    note: string;
    edge: string;
    stone: string;
    ceiling: string;
  };
  credits: string;
  checked: string;
  terms: string;
  fidelity: Record<Fidelity, { name: string; meaning: string }>;
  framesPerSecond: string;
}

export const surfaceTexts: Record<Locale, SurfaceTexts> = {
  es: {
    enter: 'Explorar superficie',
    loading: 'Cargando el terreno…',
    start: 'Caminar',
    pause: 'Pausa',
    controls: 'Controles',
    keys: 'W A S D o flechas: caminar',
    run: 'Mayúsculas: ir más rápido',
    jump: 'Espacio: saltar',
    mouse: 'Ratón: mirar',
    escape: 'Escape: liberar el cursor',
    touch: ['Palanca de la izquierda: caminar; hasta el borde, ir más rápido', 'Arrastrar por la pantalla: mirar', 'Botón de la derecha: saltar'],
    stick: 'Palanca para caminar',
    jumpButton: 'Saltar',
    edge: 'Fin de la zona: aquí acaba el recorrido.',
    steep: 'Pendiente demasiado fuerte: busca otro camino.',
    stone: 'Una piedra cierra el paso: rodéala.',
    stop: {
      open: 'Ver foto original',
      hint: 'Clic o tecla E: ver la foto',
      metres: 'm',
      loading: 'Cargando la foto…',
      error: 'No se ha podido cargar la foto. Inténtalo de nuevo.',
      close: 'Volver al paseo',
      look: 'Arrastra o usa las flechas para mirar; la rueda acerca.',
      touchLook: 'Arrastra para mirar; separa dos dedos para acercar.',
      info: 'Info',
      details: 'Sobre esta foto',
      source: 'Página de la NASA',
    },
    gravity: 'Gravedad',
    gravityNote: 'Con menos gravedad se salta más alto, se cae más despacio y cuesta más arrancar y frenar. El impulso del salto y el agarre son ilustrativos.',
    fly: {
      start: 'Volar',
      keys: 'W A S D o flechas: avanzar',
      up: 'Espacio: subir',
      down: 'C: bajar',
      touch: ['Palanca de la izquierda: avanzar; hasta el borde, ir más rápido', 'Arrastrar por la pantalla: mirar', 'Botones de la derecha: subir y bajar'],
      stick: 'Palanca para avanzar',
      upButton: 'Subir',
      downButton: 'Bajar',
      note: 'Es tan poca que no se puede caminar: aquí se vuela despacio, con unos propulsores inventados. Si no pulsas nada, caes con la gravedad real, muy lentamente.',
      edge: 'Fin de la zona: aquí acaba el vuelo.',
      stone: 'Una piedra cierra el paso: rodéala o sube.',
      ceiling: 'No se puede subir más.',
    },
    credits: 'Fuentes y licencias',
    checked: 'Fuentes consultadas el',
    terms: 'Condiciones:',
    fidelity: {
      measured: { name: 'Medido', meaning: 'El relieve se midió desde órbita o desde un avión. El detalle a tus pies está recreado.' },
      partial: { name: 'Parcial', meaning: 'Hay datos reales, pero no bastan para caminar: parte del relieve está calculada o recreada.' },
      recreated: { name: 'Recreado', meaning: 'No hay datos con detalle suficiente: el relieve es inventado a partir de lo que se sabe del astro.' },
    },
    framesPerSecond: 'imágenes por segundo',
  },
  en: {
    enter: 'Explore the surface',
    loading: 'Loading the terrain…',
    start: 'Walk',
    pause: 'Pause',
    controls: 'Controls',
    keys: 'W A S D or arrow keys: walk',
    run: 'Shift: go faster',
    jump: 'Space: jump',
    mouse: 'Mouse: look around',
    escape: 'Escape: release the cursor',
    touch: ['Stick on the left: walk; push it to the edge to go faster', 'Drag across the screen: look around', 'Button on the right: jump'],
    stick: 'Walking joystick',
    jumpButton: 'Jump',
    edge: 'Edge of the area: the walk ends here.',
    steep: 'Slope too steep: find another way.',
    stone: 'A stone blocks the way: walk around it.',
    stop: {
      open: 'See original photograph',
      hint: 'Click or E key: see the photograph',
      metres: 'm',
      loading: 'Loading the photograph…',
      error: 'The photograph could not be loaded. Try again.',
      close: 'Back to the walk',
      look: 'Drag or use the arrow keys to look around; the wheel zooms.',
      touchLook: 'Drag to look around; spread two fingers to zoom in.',
      info: 'Info',
      details: 'About this photograph',
      source: 'NASA page',
    },
    gravity: 'Gravity',
    gravityNote: 'With less gravity you jump higher, fall more slowly and find it harder to start and stop. The push of the jump and the grip are illustrative.',
    fly: {
      start: 'Fly',
      keys: 'W A S D or arrow keys: move',
      up: 'Space: go up',
      down: 'C: go down',
      touch: ['Stick on the left: move; push it to the edge to go faster', 'Drag across the screen: look around', 'Buttons on the right: go up and down'],
      stick: 'Movement joystick',
      upButton: 'Up',
      downButton: 'Down',
      note: 'It is so weak that walking is impossible: here you fly slowly, with invented thrusters. If you press nothing, you fall with the real gravity, very slowly.',
      edge: 'Edge of the area: the flight ends here.',
      stone: 'A stone blocks the way: go around it or fly over it.',
      ceiling: 'You cannot go any higher.',
    },
    credits: 'Sources and licences',
    checked: 'Sources checked on',
    terms: 'Terms:',
    fidelity: {
      measured: { name: 'Measured', meaning: 'The relief was measured from orbit or from an aircraft. The detail at your feet is recreated.' },
      partial: { name: 'Partial', meaning: 'There is real data, but not enough to walk on: part of the relief is calculated or recreated.' },
      recreated: { name: 'Recreated', meaning: 'There is no data with enough detail: the relief is invented from what is known about this world.' },
    },
    framesPerSecond: 'frames per second',
  },
  fr: {
    enter: 'Explorer la surface',
    loading: 'Chargement du terrain…',
    start: 'Marcher',
    pause: 'Pause',
    controls: 'Commandes',
    keys: 'Z Q S D (W A S D sur un clavier QWERTY) ou flèches : marcher',
    run: 'Majuscule : aller plus vite',
    jump: 'Espace : sauter',
    mouse: 'Souris : regarder',
    escape: 'Échap : libérer le curseur',
    touch: ['Manette à gauche : marcher ; jusqu’au bord, aller plus vite', 'Glisser sur l’écran : regarder', 'Bouton à droite : sauter'],
    stick: 'Manette pour marcher',
    jumpButton: 'Sauter',
    edge: 'Limite de la zone : la promenade s’arrête ici.',
    steep: 'Pente trop forte : cherchez un autre chemin.',
    stone: 'Une pierre bloque le passage : contournez-la.',
    stop: {
      open: 'Voir la photo originale',
      hint: 'Clic ou touche E : voir la photo',
      metres: 'm',
      loading: 'Chargement de la photo…',
      error: 'La photo n’a pas pu être chargée. Réessayez.',
      close: 'Retour à la promenade',
      look: 'Faites glisser ou utilisez les flèches pour regarder ; la molette rapproche.',
      touchLook: 'Faites glisser pour regarder ; écartez deux doigts pour rapprocher.',
      info: 'Infos',
      details: 'À propos de cette photo',
      source: 'Page de la NASA',
    },
    gravity: 'Gravité',
    gravityNote: 'Avec moins de gravité, on saute plus haut, on retombe plus lentement et il est plus difficile de démarrer et de s’arrêter. L’impulsion du saut et l’adhérence sont illustratives.',
    fly: {
      start: 'Voler',
      keys: 'Z Q S D (W A S D sur un clavier QWERTY) ou flèches : avancer',
      up: 'Espace : monter',
      down: 'C : descendre',
      touch: ['Manette à gauche : avancer ; jusqu’au bord, aller plus vite', 'Glisser sur l’écran : regarder', 'Boutons à droite : monter et descendre'],
      stick: 'Manette pour avancer',
      upButton: 'Monter',
      downButton: 'Descendre',
      note: 'Elle est si faible qu’on ne peut pas marcher : ici, on vole lentement, avec des propulseurs inventés. Si vous n’appuyez sur rien, vous tombez avec la vraie gravité, très lentement.',
      edge: 'Limite de la zone : le vol s’arrête ici.',
      stone: 'Une pierre bloque le passage : contournez-la ou montez.',
      ceiling: 'On ne peut pas monter plus haut.',
    },
    credits: 'Sources et licences',
    checked: 'Sources consultées le',
    terms: 'Conditions :',
    fidelity: {
      measured: { name: 'Mesuré', meaning: 'Le relief a été mesuré depuis l’orbite ou depuis un avion. Le détail à vos pieds est recréé.' },
      partial: { name: 'Partiel', meaning: 'Il existe des données réelles, mais elles ne suffisent pas pour marcher : une partie du relief est calculée ou recréée.' },
      recreated: { name: 'Recréé', meaning: 'Il n’y a pas de données assez détaillées : le relief est inventé à partir de ce que l’on sait de cet astre.' },
    },
    framesPerSecond: 'images par seconde',
  },
};

export function surfaceUrl(locale: Locale, place: PlaceId): string {
  return siteUrl(`${locale === DEFAULT_LOCALE ? '' : `/${locale}`}/${place}/surface/`);
}
