import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';

@Injectable()
export class CsrfService {
  generateToken() {
    return randomBytes(32).toString('hex');
  }

  validateToken(tokenA: string, tokenB: string) {
    return tokenA === tokenB;
  }
}
