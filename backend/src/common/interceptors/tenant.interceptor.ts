import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Extract tenant ID from user or request headers
    if (user?.tenantId) {
      request.tenant = { id: user.tenantId };
    } else if (request.headers['x-tenant-id']) {
      request.tenant = { id: request.headers['x-tenant-id'] };
    }

    return next.handle();
  }
}
