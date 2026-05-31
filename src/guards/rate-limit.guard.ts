import { ThrottlerGuard } from '@nestjs/throttler';
import { Injectable, ExecutionContext } from '@nestjs/common';

@Injectable()
export class CustomRateLimitGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const user = req.user;
    if (user?.plan === 'premium') {
      return `${user.id}-premium`;
    }
    return req.ip;
  }

  protected async getLimit(context: ExecutionContext): Promise<number> {
    const req = context.switchToHttp().getRequest();
    const user = req.user;
    
    if (user?.plan === 'premium') return 500;
    if (user?.isVerified) return 100;
    return 20;
  }
}