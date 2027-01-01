import { Module } from '@nestjs/common';
import { MetricsController } from './metrics.controller.js';
import { MailService } from '../mail/mail.service.js';
import { SimulationService } from './simulation.service.js';
import { MetricsService } from './metrics.service.js';

@Module({
  controllers: [MetricsController],
  providers: [MetricsService, SimulationService, MailService],
  exports: [MetricsService],
})
export class MetricsModule {}
