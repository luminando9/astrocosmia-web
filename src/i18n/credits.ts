import type { LicenceId } from '../credits/licences';
import { siteUrl } from '../url';
import { DEFAULT_LOCALE, type Locale } from './index';

export const creditsUrl = (locale: Locale): string => siteUrl(`${locale === DEFAULT_LOCALE ? '' : `/${locale}`}/credits/`);

interface CreditsTexts {
  title: string;
  description: string;
  author: string;
  project: string;
  projectText: string;
  legal: string;
  legalText: string;
  host: string;
  material: string;
  materialText: string;
  /** Enlaza a las incidencias de GitHub. */
  report: string;
  globes: string;
  globesText: string;
  surfaces: string;
  surfacesText: string;
  tables: string;
  tablesText: string;
  maps: string;
  mapsText: string;
  /** Lo que hay detrás de los mapas de la Tierra, en el orden de `MAPS` en la página. */
  mapItems: readonly string[];
  terrainLicences: string;
  /** Título de la lista plegable con los créditos del relieve. */
  terrainCredits: string;
  /** Enlaza al documento de atribución de Terrain Tiles. */
  terrainDocument: string;
  fonts: string;
  fontsText: string;
  libraries: string;
  librariesText: string;
  inMapLibre: string;
  tools: string;
  licenceTexts: string;
  own: string;
  ownText: string;
  information: string;
  informationText: string;
  /** Fuentes de las cifras de las fichas. */
  figures: string;
  /** Fuentes de las formas, los colores y las descripciones. */
  descriptions: string;
  licences: Record<LicenceId, string>;
}

export const creditsTexts: Record<Locale, CreditsTexts> = {
  es: {
    title: 'Créditos y aviso legal',
    description: 'Autores, licencias y enlaces de las imágenes, los mapas, los datos y las bibliotecas de Astrocosmia.',
    author: 'Autor',
    project: 'Sobre el proyecto',
    projectText: 'Astrocosmia es un proyecto educativo, gratuito y sin fines comerciales. No está afiliado a la NASA, la ESA ni Google, y ninguna de ellas lo respalda.',
    legal: 'Aviso legal',
    legalText: 'Sitio no profesional publicado por Lucas Gaitan.',
    host: 'Alojamiento:',
    material: 'Material de otros autores',
    materialText: 'Las imágenes y los datos se han recortado, reducido, coloreado o convertido para esta web. «Licencia sin confirmar» indica que la fuente no publica ninguna.',
    report: 'Si eres titular de algún contenido y ves un error en su crédito o licencia, abre una incidencia en GitHub y se corregirá o retirará.',
    globes: 'Imágenes y relieve de los astros',
    globesText: 'También se usan en los mapas para elegir un lugar y en los astros que se ven en el cielo de otros.',
    surfaces: 'Superficies: fotos, texturas y modelos de elevación',
    surfacesText: 'Las texturas del suelo que no aparecen aquí se han creado para esta web.',
    tables: 'Tablas de las atmósferas y los interiores',
    tablesText: 'Datos numéricos incluidos en los descensos y los viajes al centro.',
    maps: 'Mapas de la Tierra',
    mapsText: 'Al explorar un lugar de la Tierra o abrir el mapa con zoom, el navegador pide los mapas directamente a OpenFreeMap y a Amazon Web Services.',
    mapItems: [
      'Datos del mapa: calles, edificios, agua y vegetación. © colaboradores de OpenStreetMap',
      'Esquema de las teselas. © OpenMapTiles',
      'Servicio de teselas del mapa: OpenFreeMap, de Zsolt Ero',
      'Estilo del mapa con zoom: OSM Bright, de MapTiler, los colaboradores de OpenMapTiles y Mapbox',
      'Iconos del mapa con zoom: Maki, de Mapbox',
      'Relieve: Terrain Tiles, de Mapzen, con datos de organismos de varios países',
      'Lista de ciudades y sombreado del mapa: Natural Earth, de Tom Patterson, Nathaniel Vaughn Kelso y colaboradores',
    ],
    terrainLicences: 'varía según el país',
    terrainCredits: 'Créditos de los proveedores de datos',
    terrainDocument: 'Documento oficial de atribución de Terrain Tiles',
    fonts: 'Tipos de letra',
    fontsText: 'La web no incluye ningún archivo de tipos de letra: usa los del dispositivo. El mapa con zoom descarga Noto Sans, de los autores del proyecto Noto, desde OpenFreeMap.',
    libraries: 'Bibliotecas',
    librariesText: 'Se envían al navegador:',
    inMapLibre: 'Incluidas dentro de MapLibre GL JS:',
    tools: 'Usadas solo para preparar la web:',
    licenceTexts: 'Texto completo de las licencias',
    own: 'Creado para esta web',
    ownText: 'El icono, la imagen de vista previa, los materiales del interior, las nubes de los descensos, las piedras, y los edificios, árboles y hierba de la Tierra. Lucas Gaitan. La imagen de vista previa muestra los mapas de la Tierra citados arriba.',
    information: 'Fuentes de información',
    informationText: 'De estas obras solo se usan cifras, tonos o descripciones. Cada una conserva sus derechos. La ficha de cada astro indica la fuente de cada cifra.',
    figures: 'Cifras, órbitas y nombres',
    descriptions: 'Aspecto de los astros y modelos',
    licences: {
      publicDomain: 'dominio público',
      open: 'sin restricciones de acceso; se cita a sus autores',
      nasa: 'normas de uso de la NASA',
      jpl: 'normas de uso de JPL',
      sdo: 'normas de uso de SDO, sin derechos de autor',
      msss: 'uso educativo no comercial, según MSSS',
      lroc: 'dominio público, según LROC',
      ccBy: 'CC BY 4.0',
      cc0: 'CC0 1.0',
      polyHaven: 'CC0',
      naip: 'dominio público, citando la fuente',
      prem: 'uso educativo no comercial permitido',
      phobosModel: 'dominio público en Estados Unidos, según la NASA',
      phobosGlobe: 'dominio público en Estados Unidos, según la NASA',
      mimasModel: 'obra del Gobierno de Estados Unidos, según la NASA',
      smallBodies: 'dominio público en Estados Unidos, según la NASA',
      galileo: 'dominio público en Estados Unidos, según la NASA',
      stooke: 'dominio público, citando al autor',
      reference: 'solo información',
      unconfirmed: 'licencia sin confirmar',
    },
  },
  en: {
    title: 'Credits and legal notice',
    description: 'Authors, licences and links for the images, maps, data and libraries used in Astrocosmia.',
    author: 'Author',
    project: 'About the project',
    projectText: 'Astrocosmia is a free, non-commercial, educational project. It is not affiliated with or endorsed by NASA, ESA or Google.',
    legal: 'Legal notice',
    legalText: 'Non-professional site published by Lucas Gaitan.',
    host: 'Hosting:',
    material: 'Material by other authors',
    materialText: 'Images and data have been cropped, reduced, coloured or converted for this site. “Licence not confirmed” means that the source does not state one.',
    report: 'If you are the owner of any content and see an error in its credit or license, please open an issue on GitHub and it will be corrected or removed.',
    globes: 'Images and relief of the bodies',
    globesText: 'They are also used in the maps for choosing a place and for the bodies seen in the sky of others.',
    surfaces: 'Surfaces: photographs, textures and elevation models',
    surfacesText: 'Ground textures not listed here were made for this site.',
    tables: 'Tables for atmospheres and interiors',
    tablesText: 'Numerical data included in the descents and the journeys to the centre.',
    maps: 'Maps of Earth',
    mapsText: 'When you explore a place on Earth or open the zoomable map, your browser requests the maps directly from OpenFreeMap and Amazon Web Services.',
    mapItems: [
      'Map data: streets, buildings, water and vegetation. © OpenStreetMap contributors',
      'Tile schema. © OpenMapTiles',
      'Map tile service: OpenFreeMap, by Zsolt Ero',
      'Style of the zoomable map: OSM Bright, by MapTiler, OpenMapTiles contributors and Mapbox',
      'Icons of the zoomable map: Maki, by Mapbox',
      'Relief: Terrain Tiles, by Mapzen, with data from agencies in several countries',
      'City list and map shading: Natural Earth, by Tom Patterson, Nathaniel Vaughn Kelso and contributors',
    ],
    terrainLicences: 'varies by country',
    terrainCredits: 'Data provider credits',
    terrainDocument: 'Official Terrain Tiles attribution document',
    fonts: 'Fonts',
    fontsText: 'The site includes no font files: it uses those of your device. The zoomable map downloads Noto Sans, by the Noto Project Authors, from OpenFreeMap.',
    libraries: 'Libraries',
    librariesText: 'Sent to the browser:',
    inMapLibre: 'Included in MapLibre GL JS:',
    tools: 'Used only to prepare the site:',
    licenceTexts: 'Full text of the licences',
    own: 'Made for this site',
    ownText: 'The icon, the preview image, the interior materials, the clouds of the descents, the stones, and the buildings, trees and grass on Earth. Lucas Gaitan. The preview image shows the maps of Earth credited above.',
    information: 'Sources of information',
    informationText: 'Only figures, tones or descriptions are taken from these works. Each keeps its own rights. The page of each body gives the source of each figure.',
    figures: 'Figures, orbits and names',
    descriptions: 'Appearance of the bodies and models',
    licences: {
      publicDomain: 'public domain',
      open: 'no access restrictions; authors credited',
      nasa: 'NASA media use conditions',
      jpl: 'JPL image use conditions',
      sdo: 'SDO use conditions, not copyrighted',
      msss: 'non-commercial educational use, under MSSS conditions',
      lroc: 'public domain, according to LROC',
      ccBy: 'CC BY 4.0',
      cc0: 'CC0 1.0',
      polyHaven: 'CC0',
      naip: 'public domain with attribution',
      prem: 'non-commercial educational use allowed',
      phobosModel: 'US public domain, according to NASA',
      phobosGlobe: 'US public domain, according to NASA',
      mimasModel: 'US government work, according to NASA',
      smallBodies: 'US public domain, according to NASA',
      galileo: 'US public domain, according to NASA',
      stooke: 'public domain, credit required',
      reference: 'information only',
      unconfirmed: 'licence not confirmed',
    },
  },
  fr: {
    title: 'Crédits et mentions légales',
    description: 'Auteurs, licences et liens des images, cartes, données et bibliothèques utilisées dans Astrocosmia.',
    author: 'Auteur',
    project: 'À propos du projet',
    projectText: 'Astrocosmia est un projet éducatif, gratuit et non commercial. Il n’est ni affilié à la NASA, à l’ESA ou à Google, ni soutenu par ces organismes.',
    legal: 'Mentions légales',
    legalText: 'Site non professionnel édité par Lucas Gaitan.',
    host: 'Hébergement :',
    material: 'Contenus d’autres auteurs',
    materialText: 'Les images et les données ont été recadrées, réduites, colorées ou converties pour ce site. « Licence non confirmée » signifie que la source n’en indique aucune.',
    report: 'Si vous êtes titulaire d’un contenu et constatez une erreur dans son crédit ou sa licence, ouvrez un ticket sur GitHub : il sera corrigé ou retiré.',
    globes: 'Images et relief des astres',
    globesText: 'Elles servent aussi aux cartes pour choisir un lieu et aux astres visibles dans le ciel des autres.',
    surfaces: 'Surfaces : photos, textures et modèles d’élévation',
    surfacesText: 'Les textures du sol qui ne figurent pas ici ont été créées pour ce site.',
    tables: 'Tables des atmosphères et des intérieurs',
    tablesText: 'Données numériques incluses dans les descentes et les voyages au centre.',
    maps: 'Cartes de la Terre',
    mapsText: 'Quand vous explorez un lieu de la Terre ou ouvrez la carte avec zoom, votre navigateur demande les cartes directement à OpenFreeMap et à Amazon Web Services.',
    mapItems: [
      'Données de la carte : rues, bâtiments, eau et végétation. © les contributeurs d’OpenStreetMap',
      'Schéma des tuiles. © OpenMapTiles',
      'Service de tuiles de la carte : OpenFreeMap, de Zsolt Ero',
      'Style de la carte avec zoom : OSM Bright, de MapTiler, des contributeurs d’OpenMapTiles et de Mapbox',
      'Icônes de la carte avec zoom : Maki, de Mapbox',
      'Relief : Terrain Tiles, de Mapzen, avec des données d’organismes de plusieurs pays',
      'Liste des villes et ombrage de la carte : Natural Earth, de Tom Patterson, Nathaniel Vaughn Kelso et leurs contributeurs',
    ],
    terrainLicences: 'variable selon le pays',
    terrainCredits: 'Crédits des fournisseurs de données',
    terrainDocument: 'Document officiel d’attribution de Terrain Tiles',
    fonts: 'Polices de caractères',
    fontsText: 'Le site ne contient aucun fichier de police : il utilise celles de votre appareil. La carte avec zoom télécharge Noto Sans, des auteurs du projet Noto, depuis OpenFreeMap.',
    libraries: 'Bibliothèques',
    librariesText: 'Envoyées au navigateur :',
    inMapLibre: 'Incluses dans MapLibre GL JS :',
    tools: 'Utilisées seulement pour préparer le site :',
    licenceTexts: 'Texte complet des licences',
    own: 'Créé pour ce site',
    ownText: 'L’icône, l’image d’aperçu, les matériaux de l’intérieur, les nuages des descentes, les pierres, ainsi que les bâtiments, les arbres et l’herbe de la Terre. Lucas Gaitan. L’image d’aperçu montre les cartes de la Terre citées plus haut.',
    information: 'Sources d’information',
    informationText: 'Seuls des chiffres, des teintes ou des descriptions proviennent de ces travaux. Chacun conserve ses droits. La fiche de chaque astre indique la source de chaque chiffre.',
    figures: 'Chiffres, orbites et noms',
    descriptions: 'Aspect des astres et modèles',
    licences: {
      publicDomain: 'domaine public',
      open: 'sans restriction d’accès ; auteurs cités',
      nasa: 'conditions d’utilisation de la NASA',
      jpl: 'conditions d’utilisation du JPL',
      sdo: 'conditions d’utilisation de SDO, sans droits d’auteur',
      msss: 'usage éducatif non commercial, selon MSSS',
      lroc: 'domaine public, selon LROC',
      ccBy: 'CC BY 4.0',
      cc0: 'CC0 1.0',
      polyHaven: 'CC0',
      naip: 'domaine public, en citant la source',
      prem: 'usage éducatif non commercial autorisé',
      phobosModel: 'domaine public aux États-Unis, selon la NASA',
      phobosGlobe: 'domaine public aux États-Unis, selon la NASA',
      mimasModel: 'œuvre du gouvernement des États-Unis, selon la NASA',
      smallBodies: 'domaine public aux États-Unis, selon la NASA',
      galileo: 'domaine public aux États-Unis, selon la NASA',
      stooke: 'domaine public, en citant l’auteur',
      reference: 'information seulement',
      unconfirmed: 'licence non confirmée',
    },
  },
};
