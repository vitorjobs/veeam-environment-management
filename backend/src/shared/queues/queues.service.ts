import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { INGESTION_QUEUE } from './queue.constants';

@Injectable()
export class QueuesService {
  private readonly logger = new Logger(QueuesService.name);

  constructor(
    @InjectQueue(INGESTION_QUEUE)
    private readonly ingestionQueue: Queue,
  ) {
    this.logger.log(`Fila '${INGESTION_QUEUE}' registrada para ingestao futura.`);
  }

  async enqueueIngestionPlaceholder(payload: Record<string, unknown>) {
    return this.ingestionQueue.add('placeholder', payload, {
      removeOnComplete: true,
      removeOnFail: 100,
    });
  }
}
