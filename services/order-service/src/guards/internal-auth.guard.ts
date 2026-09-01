import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class InternalAuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const internalSecret = request.headers['x-internal-secret'];
    
    // In production, process.env.INTERNAL_GATEWAY_SECRET should be strictly defined.
    // We use a fallback here for development convenience matching the gateway.
    const expectedSecret = process.env.INTERNAL_GATEWAY_SECRET || 'super_secure_random_string';

    if (!internalSecret || internalSecret !== expectedSecret) {
      throw new UnauthorizedException('Missing or invalid internal API secret');
    }

    return true;
  }
}
