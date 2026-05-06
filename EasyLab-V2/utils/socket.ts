import { io } from 'socket.io-client';
import { API_BASE_URL } from '../constants/Config';

// Creamos la instancia del socket conectando a la base de la API
// Usamos websocket como transporte primario para evitar problemas de polling en móviles
export const socket = io(API_BASE_URL, {
    transports: ['websocket'],
    autoConnect: true,
});

// Helper para conectar si el socket está desconectado
export const connectSocket = () => {
    if (!socket.connected) {
        socket.connect();
    }
};

// Helper para desconectar
export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
    }
};

export default socket;
