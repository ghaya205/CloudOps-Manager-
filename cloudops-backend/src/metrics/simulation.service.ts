import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { MetricsService } from './metrics.service.js';

const INTERVAL_MS = 5000;

@Injectable()
export class SimulationService implements OnModuleDestroy {
  private readonly timers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly metrics: MetricsService,
  ) {}

  running() {
    return { serverIds: [...this.timers.keys()] };
  }

  async start(serverId: string) {
    const server = await this.prisma.server.findUnique({
      where: { id: serverId },
      select: { environment: { select: { name: true } } },
    });
    if (!server) throw new NotFoundException('Server not found');
    if (server.environment.name === 'PRODUCTION') {
      throw new BadRequestException('Production servers cannot be simulated');
    }
    if (!this.timers.has(serverId)) {
      this.timers.set(
        serverId,
        setInterval(() => void this.sample(serverId), INTERVAL_MS),
      );
      await this.sample(serverId);
    }
    return this.running();
  }

  stop(serverId: string) {
    clearInterval(this.timers.get(serverId));
    this.timers.delete(serverId);
    return this.running();
  }

  onModuleDestroy() {
    for (const serverId of this.timers.keys()) this.stop(serverId);
  }

  private async sample(serverId: string) {
    const spike = Math.random() < 0.2;
    const between = (min: number, max: number) =>
      Math.round(min + Math.random() * (max - min));
    try {
      await this.metrics.ingest({
        serverId,
        cpuPercent: spike ? between(91, 99) : between(20, 65),
        ramPercent: spike ? between(86, 96) : between(35, 75),
      });
    } catch {
      this.stop(serverId);
    }
  }
}
