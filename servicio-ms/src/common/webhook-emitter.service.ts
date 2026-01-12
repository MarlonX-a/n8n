import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WebhookEmitterService {
  private readonly logger = new Logger(WebhookEmitterService.name);
  private readonly url = process.env.N8N_WEBHOOK_URL;

  async emit(evento: string, data: any): Promise<void> {
    if (!this.url) {
      this.logger.warn('N8N_WEBHOOK_URL no configurada. Evento no enviado.');
      return;
    }

    try {
      await fetch(this.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evento,
          timestamp: new Date().toISOString(),
          data,
        }),
      });
      this.logger.log(`Webhook emitido: ${evento}`);
    } catch (err: any) {
      this.logger.error(`Error enviando webhook a n8n: ${err?.message || err}`);
    }
  }
}
