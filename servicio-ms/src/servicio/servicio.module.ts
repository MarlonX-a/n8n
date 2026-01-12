import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Servicio } from './servicio.entity';
import { ServicioService } from './servicio.service';
import { ServicioController } from './servicio.controller';
import { WebhookEmitterService } from '../common/webhook-emitter.service';


@Module({
  imports: [TypeOrmModule.forFeature([Servicio])],
  providers: [ServicioService, WebhookEmitterService],
  controllers: [ServicioController],
  exports: [ServicioService],
})
export class ServicioModule {}