import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QueuesService } from './queues.service';
import { INGESTION_QUEUE } from './queue.constants';

@Module({
  imports: [
    BullModule.registerQueue({
      name: INGESTION_QUEUE,
    }),
  ],
  providers: [QueuesService],
  exports: [BullModule, QueuesService],
})
export class QueuesModule {}
