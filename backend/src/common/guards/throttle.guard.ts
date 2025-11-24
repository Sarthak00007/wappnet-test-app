import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // Use user ID if authenticated, otherwise use IP address
    return req.user?.id || req.ip || req.connection?.remoteAddress || 'unknown';
  }

  // Override canActivate to skip throttling (ignore 429 errors)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Skip throttling - always allow requests
    return true;
  }
}
