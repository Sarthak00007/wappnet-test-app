import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Let Passport handle the token extraction and validation
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    
    if (err || !user) {
      const authHeader = request.headers.authorization;
      console.error('JwtAuthGuard - Authentication failed:', {
        error: err?.message,
        info: info?.message,
        hasAuthHeader: !!authHeader,
        method: request.method,
        url: request.url,
      });
      
      if (info?.message === 'No auth token') {
        throw new UnauthorizedException('No authorization token provided');
      }
      if (info?.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token has expired');
      }
      if (info?.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid token');
      }
      
      throw err || new UnauthorizedException('Authentication failed');
    }
    
    return user;
  }
}
