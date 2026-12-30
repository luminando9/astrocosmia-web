import type { Locale } from '../i18n';
import { siteUrl } from '../url';

export const systemUrl = (lang: Locale) => siteUrl(lang === 'es' ? '/system/' : `/${lang}/system/`);
export const labels = {
  es: {
    warning: 'Órbitas ampliadas · avance solar ÷ 40',
    title: 'Sistema solar', galaxy: 'Vía Láctea', solar: 'Sol', visual: 'Vista ampliada', linear: 'Distancias a escala',
    pause: 'Pausar', play: 'Reproducir', now: 'Hoy', reset: 'Centrar', rate: 'días/s', model: 'Cómo se calcula',
    tip: 'Arrastra para girar · Rueda o ± para acercar', speed: 'Velocidad del Sol', trails: 'Estelas', names: 'Nombres',
    note: 'La cámara sigue al Sol. Las estelas muestran posiciones pasadas en el marco elegido. En la Vía Láctea aproximamos el avance del Sol por una recta durante estos años. Su órbita galáctica completa es curva.',
    scale: 'Los astros se dibujan más grandes. La vista ampliada comprime las órbitas exteriores y divide el avance solar por 40 para distinguir las vueltas. Elige distancias a escala para comparar los recorridos reales.',
    data: 'Posiciones aproximadas según JPL, con el baricentro Tierra-Luna para la Tierra. La velocidad galáctica adoptada sigue a Astropy. El análisis de Gaia DR3 de 2026 estima el movimiento local y la rotación de la galaxia por separado. Las estrellas del fondo son ilustrativas.',
  },
  en: {
    warning: 'Expanded orbits · solar travel ÷ 40',
    title: 'Solar System', galaxy: 'Milky Way', solar: 'Sun', visual: 'Expanded view', linear: 'True distances',
    pause: 'Pause', play: 'Play', now: 'Today', reset: 'Reset view', rate: 'days/s', model: 'About the model',
    tip: 'Drag to rotate · Wheel or ± to zoom', speed: 'Solar speed', trails: 'Trails', names: 'Names',
    note: 'The camera follows the Sun. Trails show past positions in the chosen frame. We approximate solar motion in the Milky Way as a straight line over these years. The full Galactic orbit is curved.',
    scale: 'Bodies are enlarged. Expanded view compresses the outer orbits and divides solar travel by 40 to reveal the loops. Choose true distances to compare actual paths.',
    data: 'Approximate JPL positions use the Earth–Moon barycentre for Earth. Galactic velocity follows Astropy. The 2026 Gaia DR3 analysis estimates local motion and Galactic rotation separately. Background stars are illustrative.',
  },
  fr: {
    warning: 'Orbites agrandies · trajet solaire ÷ 40',
    title: 'Système solaire', galaxy: 'Voie lactée', solar: 'Soleil', visual: 'Vue agrandie', linear: 'Distances à l’échelle',
    pause: 'Pause', play: 'Lecture', now: 'Aujourd’hui', reset: 'Recentrer', rate: 'jours/s', model: 'Le modèle',
    tip: 'Glisser pour tourner · Molette ou ± pour zoomer', speed: 'Vitesse du Soleil', trails: 'Traînées', names: 'Noms',
    note: 'La caméra suit le Soleil. Les traînées montrent les positions passées dans le référentiel choisi. Sur ces quelques années, le mouvement du Soleil dans la Voie lactée est assimilé à une droite. Son orbite galactique complète est courbe.',
    scale: 'Les astres sont agrandis. La vue agrandie comprime les orbites extérieures et divise le déplacement solaire par 40 pour révéler les boucles. Choisissez les distances à l’échelle pour comparer les trajectoires réelles.',
    data: 'Les positions approchées du JPL utilisent le barycentre Terre-Lune pour la Terre. La vitesse galactique suit Astropy. L’analyse de Gaia DR3 de 2026 distingue le mouvement local de la rotation galactique. Les étoiles du fond sont illustratives.',
  },
};
