import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
  };
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const authorization = req.headers.authorization;

    if (!authorization) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Invalid authorization header' });
    }

    try {
      const payload = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET!,
      ) as {
        sub: string;
        email?: string;
        type: string;
      };

      if (payload.type !== 'access') {
        return res.status(401).json({ error: 'Invalid access token' });
      }

      req.user = {
        id: payload.sub,
        email: payload.email,
      };

      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }
}