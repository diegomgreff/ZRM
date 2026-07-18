import { Module } from '@nestjs/common';
import { DesktopGateway } from './desktop.gateway';

@Module({
  providers: [DesktopGateway],
  exports: [DesktopGateway],
})
export class AgentsModule {}
