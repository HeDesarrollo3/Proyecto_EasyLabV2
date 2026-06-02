/**
 * Archivo de Configuración Centralizada para EasyLab
 * --------------------------------------------------
 * Este archivo centraliza todas las IPs, URLs de servicios y recursos externos.
 * Para pasar a PRODUCCIÓN, solo debes cambiar las constantes en este archivo.
 */

// --- 1. CONFIGURACIÓN DEL SERVIDOR (API) ---
// IP Local para desarrollo (NestJS en puerto 3000)
// RECUERDA: Cambiar a la URL de producción cuando el backend esté en la nube.

// export const API_BASE_URL = 'http://192.168.40.94:3000';
export const API_BASE_URL = 'http://192.168.11.14:3000';


// --- 2. SERVICIOS DE MAPAS (OpenStreetMap / Photon) ---
export const MAP_SERVICES = {
    // Servicio de Reverse Geocoding (Coordenadas -> Dirección)
    NOMINATIM_URL: 'https://nominatim.openstreetmap.org',

    // Servicio de Búsqueda de Direcciones (Autocompletado)
    PHOTON_URL: 'https://photon.komoot.io',

    // Capas visuales del Mapa (Tiles)
    TILE_URL_TEMPLATE: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

    // User Agent requerido para las peticiones de OpenStreetMap
    USER_AGENT: 'EasyLabApp/2.0'
};

// --- 3. RECURSOS COMPARTIDOS (IMÁGENES Y ASSETS) ---
// Centralizamos las URLs de imágenes para que si cambian en la nube, solo se editen aquí.
export const APP_ASSETS = {
    // Logotipo de la App (Nuevo Logo 'H' Local)
    LOGO_CIRCULAR: require('../assets/loading-logo.png'),


    // Imagen de portada para Login/Registro
    AUTH_BANNER: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC0zFWij-Iu8zzgxbJVdIo2H8gptA8hv1xT7h5HX0HjsWcHHIAGoHYyxRQN4sTJnYyZvO-hDNKvuPlcuzuVkpr6K-mM6ssGPHGC6Asxvj95jUY89b36jQgxZkCEAAHV_4b4Si52nEIi__lchnt0k8eQAtIij6dKkG6fm_hacp0UTpYJZ4FyUiOsXOYw5y2ZrereaTpI08j_o4YuST5lxcGyKD5kbFy1e9Pq1VzPnG20kCDJw7bfHRMSAgKL8_UBlvVCveAob0ynbVUp',

    // Banners Promocionales
    BANNER_CHECKUP: 'https://lh3.googleusercontent.com/aida-public/AB6AXuArUZC5eiqfmgTmfiNaAiRqgfBscBjGohR3E9CL40z-JqXmtBPJ9-nQnhLZV9h3up2p6lqpCy-aGcBsWRNRzECumMn4jhAth5-b1LmqVe1N2PnJXQhxgqRhQuu5z7QCLlNul1gqylobMaJ6vNdlNVT7w7BvWM-UCthXeY0DI_EZ-XBz8phY-QgY48r4d1V5M0Iixf2YXrbd3TxZjLrpGLCKxlVAgpg6La_ElQEgOnaJRs0582vrdrLO2n3ZFB3GmTtTw41BrcNQJf8b',
    BANNER_DONATION: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJT5l21AqoWvDeKAsGwnI_me2aUZqfo3vDMNKX6vpWrvq09FEtXNmbJuzT7Q_326Ul1P0yaVMqsOV83Zyore3XRFbzdtbFDnRsckGkisxAxl-IiRE0ox7CmrxwI87hvGxJpsbOxWX5rIu8zJ3PVklet9d14M3DyTGUZa51bVnBUYwK8s-yx1BVbzyP8e6TGgz4haUINAirDZUhkNg6u0lzAJ1x0nl3rj9wa_-qAkJeu77BZLixF6X7nZNaJRJEGXyshksDNPjMoqfk',


    
    // // Imagen de portada para Login/Registro
    // AUTH_BANNER: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC0zFWij-Iu8zzgxbJVdIo2H8gptA8hv1xT7h5HX0HjsWcHHIAGoHYyxRQN4sTJnYyZvO-hDNKvuPlcuzuVkpr6K-mM6ssGPHGC6Asxvj95jUY89b36jQgxZkCEAAHV_4b4Si52nEIi__lchnt0k8eQAtIij6dKkG6fm_hacp0UTpYJZ4FyUiOsXOYw5y2ZrereaTpI08j_o4YuST5lxcGyKD5kbFy1e9Pq1VzPnG20kCDJw7bfHRMSAgKL8_UBlvVCveAob0ynbVUp',
    
    // // Banners Promocionales
    // BANNER_CHECKUP: 'https://lh3.googleusercontent.com/aida-public/AB6AXuArUZC5eiqfmgTmfiNaAiRqgfBscBjGohR3E9CL40z-JqXmtBPJ9-nQnhLZV9h3up2p6lqpCy-aGcBsWRNRzECumMn4jhAth5-b1LmqVe1N2PnJXQhxgqRhQuu5z7QCLlNul1gqylobMaJ6vNdlNVT7w7BvWM-UCthXeY0DI_EZ-XBz8phY-QgY48r4d1V5M0Iixf2YXrbd3TxZjLrpGLCKxlVAgpg6La_ElQEgOnaJRs0582vrdrLO2n3ZFB3GmTtTw41BrcNQJf8b',
    // BANNER_DONATION: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJT5l21AqoWvDeKAsGwnI_me2aUZqfo3vDMNKX6vpWrvq09FEtXNmbJuzT7Q_326Ul1P0yaVMqsOV83Zyore3XRFbzdtbFDnRsckGkisxAxl-IiRE0ox7CmrxwI87hvGxJpsbOxWX5rIu8zJ3PVklet9d14M3DyTGUZa51bVnBUYwK8s-yx1BVbzyP8e6TGgz4haUINAirDZUhkNg6u0lzAJ1x0nl3rj9wa_-qAkJeu77BZLixF6X7nZNaJRJEGXyshksDNPjMoqfk',
    

    // Icono placeholder para el mapa
    MAP_PLACEHOLDER: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC0zFWij-Iu8zzgxbJVdIo2H8gptA8hv1xT7h5HX0HjsWcHHIAGoHYyxRQN4sTJnYyZvO-hDNKvuPlcuzuVkpr6K-mM6ssGPHGC6Asxvj95jUY89b36jQgxZkCEAAHV_4b4Si52nEIi__lchnt0k8eQAtIij6dKkG6fm_hacp0UTpYJZ4FyUiOsXOYw5y2ZrereaTpI08j_o4YuST5lxcGyKD5kbFy1e9Pq1VzPnG20kCDJw7bfHRMSAgKL8_UBlvVCveAob0ynbVUp',

    // Logos locales para cargadores y splash
    LOADING_LOGO: require('../assets/loading-logo.png')
};
