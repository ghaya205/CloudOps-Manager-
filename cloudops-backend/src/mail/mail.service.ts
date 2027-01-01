import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport?: Transporter;
  private readonly from: string;
  private readonly appUrl: string;

  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const host = config.get<string>('SMTP_HOST');
    if (host) {
      this.transport = createTransport({
        host,
        port: Number(config.get('SMTP_PORT') ?? 1025),
        connectionTimeout: 5000,
      });
    }
    this.from = config.get<string>('MAIL_FROM') ?? 'alerts@cloudops.local';
    this.appUrl = config.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
  }

  async sendAlert(severity: string, message: string) {
    if (!this.transport) return;
    try {
      const users = await this.prisma.user.findMany({
        where: { active: true, role: { in: ['ADMIN', 'DEVOPS'] } },
        select: { email: true },
      });
      await Promise.all(
        users.map(({ email }) =>
          this.transport!.sendMail({
            from: this.from,
            to: email,
            subject: `[${severity}] ${message}`,
            text: `${message}\n\nOpen the incident: ${this.appUrl}/incidents`,
          }),
        ),
      );
    } catch (error) {
      this.logger.error('Could not send the alert email', error);
    }
  }
}
