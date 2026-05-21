import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtGuard extends AuthGuard('jwt') {
  // Invalid or missing token → treat as anonymous (return null, never throw)
  handleRequest<T>(_err: unknown, user: T): T {
    return user ?? (null as T);
  }
}
