import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

// Configuramos el gateway para que permita CORS desde cualquier origen (necesario para móviles y admin)
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: any) {
    console.log(`[Socket] Cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: any) {
    console.log(`[Socket] Cliente desconectado: ${client.id}`);
  }

  // Método para emitir notificaciones a todos los clientes conectados
  broadcastNotification(payload: { title: string; message: string; type?: string; icon?: string }) {
    console.log('[Socket] Emitiendo notificación masiva:', payload.title);
    this.server.emit('new_notification', payload);
  }
}
