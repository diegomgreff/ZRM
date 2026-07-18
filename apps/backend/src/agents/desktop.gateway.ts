import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class DesktopGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('DesktopGateway');
  private connectedAgents: Map<string, Socket> = new Map();

  handleConnection(client: Socket) {
    this.logger.log(`Desktop Agent connected: ${client.id}`);
    this.connectedAgents.set(client.id, client);
    // You would typically authenticate the connection here
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Desktop Agent disconnected: ${client.id}`);
    this.connectedAgents.delete(client.id);
  }

  @SubscribeMessage('agent:status')
  handleAgentStatus(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ): void {
    this.logger.log(`Received status from agent ${client.id}:`, data);
  }

  @SubscribeMessage('agent:project_scan')
  handleProjectScan(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ): void {
    this.logger.log(`Received project scan from agent ${client.id}:`, data);
    // Dispatch to Architecture/Requirements Agent for analysis
  }

  // Method to send commands to the desktop agent
  sendCommandToAgent(agentId: string, command: string, payload: any) {
    const agent = this.connectedAgents.get(agentId);
    if (agent) {
      agent.emit(command, payload);
      return true;
    }
    return false;
  }
}
