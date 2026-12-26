import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { concatMap, from, mergeMap, Observable } from 'rxjs';
import type { AuthUser } from '../common/interfaces/auth-user.interface.js';
import { PrismaService } from '../prisma/prisma.service.js';

interface AuditedRequest {
  method: string;
  route: { path: string };
  params: Record<string, string>;
  user?: AuthUser;
}

type Named = { id?: unknown; name?: string; message?: string };

const ACTIONS: Record<string, string> = {
  POST: 'create',
  PUT: 'update',
  PATCH: 'update',
  DELETE: 'delete',
};

export function describeChange(method: string, path: string) {
  const parts = path.split('/').filter(Boolean);
  const names = parts.filter((part) => !part.startsWith(':'));
  const last = names[names.length - 1];
  if (['acknowledge', 'resolve', 'comment'].includes(last)) {
    return { resource: names[0], action: last };
  }
  if (names[1] === 'simulation') {
    const action = method === 'POST' ? 'start' : 'pause';
    return { resource: 'simulation', action };
  }
  const resource = names[0] === 'auth' ? 'profile' : last;
  return { resource, action: ACTIONS[method] };
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<AuditedRequest>();
    const { method, user } = request;
    const path = request.route?.path ?? '';
    if (!user || !ACTIONS[method] || path === '/metrics') return next.handle();

    const { resource, action } = describeChange(method, path);
    const targetId = Object.values(request.params ?? {}).pop();

    return from(this.findLabel(method, resource, targetId)).pipe(
      mergeMap((previous) =>
        next.handle().pipe(
          concatMap(async (result) => {
            const body = (result ?? {}) as Named;
            await this.record({
              userId: user.id,
              userName: user.name,
              userEmail: user.email,
              action,
              resource,
              resourceId:
                targetId ?? (typeof body.id === 'string' ? body.id : null),
              label: body.name ?? body.message ?? previous,
            });
            return result;
          }),
        ),
      ),
    );
  }

  private async findLabel(method: string, resource: string, id?: string) {
    if (method !== 'DELETE' || !id) return null;
    const query = { where: { id }, select: { name: true } } as const;
    const lookups: Record<string, () => Promise<{ name: string } | null>> = {
      users: () => this.prisma.user.findUnique(query),
      teams: () => this.prisma.team.findUnique(query),
      projects: () => this.prisma.project.findUnique(query),
      servers: () => this.prisma.server.findUnique(query),
      applications: () => this.prisma.application.findUnique(query),
    };
    try {
      return (await lookups[resource]?.())?.name ?? null;
    } catch {
      return null;
    }
  }

  private async record(data: {
    userId: string;
    userName: string;
    userEmail: string;
    action: string;
    resource: string;
    resourceId: string | null;
    label: string | null;
  }) {
    try {
      await this.prisma.auditLog.create({ data });
    } catch (error) {
      this.logger.error('Could not write the audit log', error);
    }
  }
}
