'use strict';
const translations = {
 es: {
  map: 'MAPA', mapEvents: 'Mapa de eventos', agenda: 'Agenda', language: 'Idioma',
  skip: 'Saltar a los eventos', mainNav: 'Navegación principal', footerNav: 'Enlaces del pie',
  socialNav: 'Redes sociales de Surf City El Salvador', socialTikTok: 'Surf City El Salvador en TikTok',
  socialX: 'Surf City El Salvador en X', socialFacebook: 'Surf City El Salvador en Facebook',
  socialInstagram: 'Surf City El Salvador en Instagram', socialYouTube: 'Surf City El Salvador en YouTube',
  brandHome: 'Surf City El Salvador, ir al mapa de eventos', openMenu: 'Abrir navegación',
  navigation: 'Navegación del sitio', closeMenu: 'Cerrar navegación',
  searchEvents: 'Buscar eventos', searchBeach: 'Buscar por playa', closeSearch: 'Cerrar búsqueda',
  events: 'Eventos', results: 'Resultados', mapTitle: 'Mapa de eventos de fin de año en la costa de El Salvador',
  mapRegion: 'Mapa de eventos en la costa salvadoreña', agendaTitle: 'Agenda de eventos',
  filters: 'Filtros', closeFilters: 'Cerrar filtros', reset: 'Restablecer', viewEvents: 'Ver eventos',
  filterDate: 'Fecha', filterDepartment: 'Departamento', filterActivities: 'Actividades',
  date: '{day} de diciembre', fullDate: '{days} de diciembre de 2026', shortDate: '{days} DIC',
  and: ' y ', shortAnd: ' Y ', time: 'Horario', place: 'Lugar', activities: 'Actividades',
  askSchedule: 'Consultá el horario con el establecimiento.', reserve: 'Reserva ahora', directions: 'Cómo llegar',
  viewEvent: 'Ver ficha de {venue}: {event}', closeEvent: 'Cerrar ficha', chooseEvent: 'Elegí un evento',
  noResults: 'Ningún evento coincide con tu búsqueda.', showAll: 'Mostrar todos los eventos',
  listUpdated: 'Lista de eventos actualizada.', noEvents: 'No se encontraron eventos.',
  removeFilter: 'Quitar {filter}', listView: 'Ver lista', mapView: 'Ver mapa',
  showList: 'Mostrar lista de eventos', hideList: 'Ocultar lista de eventos',
  fitMap: 'Ver todas las sedes', zoomIn: 'Acercar mapa', zoomOut: 'Alejar mapa',
  north: 'Orientar el mapa al norte', northShort: 'Orientar al norte',
  ocean: 'Océano Pacífico', venueEvents: 'Ver los eventos de {venue}', zoomCluster: 'Acercar al grupo de eventos',
  invitation: 'Invitación', closeInvitation: 'Cerrar invitación', viewPoster: 'Ver afiche de {venue}',
  invitationFor: 'Invitación de {venue} · {event}', enlargePoster: 'Ampliar afiche',
  fitPoster: 'Ajustar afiche a pantalla', mapInformation: 'Información cartográfica',
  closeMapInformation: 'Cerrar información cartográfica',
  mapInfo: 'Mapa interactivo con Mapbox GL JS. La costa procede de Natural Earth. Los límites departamentales son de Highsoft.',
  mapData: 'Las carreteras y cuerpos de agua utilizan datos de colaboradores de OpenStreetMap, disponibles bajo ODbL. El detalle adicional en línea procede de OpenFreeMap y OpenMapTiles.',
  promoBanner: 'Fin de año 2027 en Surf City El Salvador. Ver agenda.', viewAgenda: 'Ver agenda',
  description: 'Explorá las cenas, fiestas y eventos de diciembre de 2026 en la costa de El Salvador. Ubicá cada sede y consultá su programa.'
 },
 en: {
  map: 'MAP', mapEvents: 'Event map', agenda: 'Events', language: 'Language',
  skip: 'Skip to events', mainNav: 'Main navigation', footerNav: 'Footer links',
  socialNav: 'Surf City El Salvador social media', socialTikTok: 'Surf City El Salvador on TikTok',
  socialX: 'Surf City El Salvador on X', socialFacebook: 'Surf City El Salvador on Facebook',
  socialInstagram: 'Surf City El Salvador on Instagram', socialYouTube: 'Surf City El Salvador on YouTube',
  brandHome: 'Surf City El Salvador, go to the event map', openMenu: 'Open navigation',
  navigation: 'Site navigation', closeMenu: 'Close navigation',
  searchEvents: 'Search events', searchBeach: 'Search by beach', closeSearch: 'Close search',
  events: 'Events', results: 'Results', mapTitle: 'Year-end event map on the coast of El Salvador',
  mapRegion: 'Event map on the Salvadoran coast', agendaTitle: 'Event calendar',
  filters: 'Filters', closeFilters: 'Close filters', reset: 'Reset', viewEvents: 'View events',
  filterDate: 'Date', filterDepartment: 'Department', filterActivities: 'Activities',
  date: 'December {day}', fullDate: 'December {days}, 2026', shortDate: '{days} DEC',
  and: ' and ', shortAnd: ' & ', time: 'Time', place: 'Location', activities: 'Activities',
  askSchedule: 'Ask the venue for the schedule.', reserve: 'Book now', directions: 'Get directions',
  viewEvent: 'View event at {venue}: {event}', closeEvent: 'Close event details', chooseEvent: 'Choose an event',
  noResults: 'No events match your search.', showAll: 'Show all events',
  listUpdated: 'Event list updated.', noEvents: 'No events found.',
  removeFilter: 'Remove {filter}', listView: 'List view', mapView: 'Map view',
  showList: 'Show event list', hideList: 'Hide event list',
  fitMap: 'Show all venues', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
  north: 'Point the map north', northShort: 'Point north',
  ocean: 'Pacific Ocean', venueEvents: 'View events at {venue}', zoomCluster: 'Zoom in on the event group',
  invitation: 'Invitation', closeInvitation: 'Close invitation', viewPoster: 'View poster for {venue}',
  invitationFor: 'Invitation for {venue} · {event}', enlargePoster: 'Enlarge poster',
  fitPoster: 'Fit poster to screen', mapInformation: 'Map information',
  closeMapInformation: 'Close map information',
  mapInfo: 'Interactive map powered by Mapbox GL JS. Coastline data comes from Natural Earth. Department boundaries come from Highsoft.',
  mapData: 'Roads and bodies of water use data from OpenStreetMap contributors, available under ODbL. Additional online detail comes from OpenFreeMap and OpenMapTiles.',
  promoBanner: 'New Year 2027 in Surf City El Salvador. View events.', viewAgenda: 'View events',
  description: 'Explore dinners, parties and events in December 2026 on the coast of El Salvador. Find each venue and discover its programme.'
 }
};
const englishTags = {
 'Cena': 'Dinner', 'Música en vivo': 'Live music', 'DJ': 'DJ',
 'Fuegos artificiales': 'Fireworks', 'Actividades familiares': 'Family activities'
};
const englishEvents = {
 astra: {
  event: 'New Year’s Eve dinner and dancing',
  fullTitle: 'Celebrate New Year’s Eve with dinner and dancing',
  place: 'Stay at ASTRA and enjoy dinner and dancing at Bahía del Sol.',
  details: 'Dinner and dancing at Hotel Bahía del Sol with Alfonso y su Banda Láser and a fireworks show.'
 },
 pargos: {
  event: 'Marea Nueva', fullTitle: 'Marea Nueva', area: 'El Tunco Beach', time: '7:00 p.m.',
  details: 'A toast, a fireworks show and live music by Combo Latino.'
 },
 casa: {
  event: 'New Year’s Eve by the Sea', fullTitle: 'New Year’s Eve Dinner / New Year’s Eve by the Sea',
  area: 'San Blas Beach',
  details: 'A three-course dinner, selected wines, live music, a rooftop party and a midnight toast with Champagne Lanson.'
 },
 rooftop: {
  event: 'The First Sunrise 2027', fullTitle: 'The First Sunrise 2027 – Golden Beginning',
  time: 'Doors open at 11:59 p.m.', place: 'Peña Blanca Beach, La Libertad', area: 'Peña Blanca Beach',
  details: 'A fireworks show and the Sunrise lineup.'
 },
 nawi: {
  event: 'Your 2027 begins in Mizata', fullTitle: 'New Year’s Eve – Your 2027 begins in Mizata',
  time: 'Dinner at 8:00 p.m.; entry from 5:00 p.m. to 12:30 a.m.',
  place: 'Mizata Beach, La Libertad', area: 'Mizata Beach',
  details: 'A toast, Sparkles & wishes, a fire performance, midnight fireworks and a live DJ set. Dress code: White Affair. Ages 18 and over.'
 },
 'nawi-24': {
  event: 'Christmas Eve dinner in Mizata', fullTitle: 'This Christmas Eve, your table is in Mizata',
  time: 'Dinner at 8:00 p.m.; entry from 5:00 p.m. to 12:30 a.m.',
  place: 'Mizata Beach, La Libertad', area: 'Mizata Beach',
  details: 'Christmas Eve dinner at shared tables by the sea, with a live DJ. Ages 18 and over.'
 },
 decameron: {
  event: 'Year-end celebrations', fullTitle: 'Year-end celebrations', area: 'Los Cóbanos Beach',
  details: 'Themed decorations, batucada percussion, DJ music, a ballet show, a live orchestra, a neon-themed party and a countdown.'
 },
 'decameron-24': {
  event: 'Christmas Eve in Salinitas', fullTitle: 'Christmas Eve at Royal Decameron Salinitas', area: 'Los Cóbanos Beach',
  details: 'Decameron Experience yoga, Sunset Party, a children’s character parade, a Christmas parade, gift-giving, karaoke night and a nightclub.'
 },
 garten: {
  event: 'New Year’s Eve Dinner', fullTitle: 'New Year’s Eve Dinner', area: 'El Zonte Beach',
  details: 'Live music, a midnight toast and fireworks.'
 },
 nantal: {
  event: 'Holiday Dinner', fullTitle: 'Holiday Dinner – a special dinner by the sea',
  time: '7:00 p.m. to midnight', place: 'Inside Palo Verde Sustainable Hotel', area: 'El Zonte Beach',
  details: 'A special dinner by the sea. Limited seating.'
 },
 acantilados: {
  event: 'The Brightest Night', fullTitle: 'The Brightest Night – see out the year by the sea',
  area: 'Km 41½, Litoral Highway',
  details: 'A buffet dinner, live music by Los Alfaro, a light show and a midnight toast.'
 },
 atami: {
  event: 'New Year’s Eve party', fullTitle: 'New Year’s Eve party', time: '7:00 p.m. to 2:00 a.m.',
  details: 'Live music, a carnival atmosphere, a buffet dinner and a midnight toast.'
 },
 bonita: {
  event: 'New Year’s Eve by the sea', fullTitle: 'New Year’s Eve – celebrate by the sea',
  time: 'From 8:00 p.m.', place: 'El Tunco Beach', area: 'El Tunco Beach',
  details: 'A special dinner, a DJ, surprises, fireworks, a light show and a carnival.'
 }
};
let language = 'es';
try {
 if (localStorage.getItem('surf-city-language') === 'en') language = 'en';
} catch {}
function t(key, values = {}) {
 const text = translations[language][key] ?? translations.es[key] ?? key;
 return text.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}
function tagLabel(tag) {
 return language === 'en' ? englishTags[tag] ?? tag : tag;
}
function localizedEvent(event) {
 return language === 'en' ? {...event, ...englishEvents[event.id]} : event;
}
function storeLanguage(next) {
 language = next === 'en' ? 'en' : 'es';
 try { localStorage.setItem('surf-city-language', language); } catch {}
}
