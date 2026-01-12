import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comentario } from './comentario.entity';
import { Idempotencia } from './idempotencia.entity';
import { ComentarioService } from './comentario.service';
import { ComentarioController } from './comentario.controller';
import { WebhookEmitterService } from '../common/webhook-emiter.service';


@Module({
  imports: [TypeOrmModule.forFeature([Comentario, Idempotencia])],
  providers: [ComentarioService, WebhookEmitterService],
  controllers: [ComentarioController],
})
export class ComentarioModule {}
