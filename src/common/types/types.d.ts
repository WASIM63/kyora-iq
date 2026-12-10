import { User } from '../../modules/user/user.entity';
import { Request } from 'express';

declare module 'express-serve-static-core' {
  export interface Request {
    currentUser?: User;
    user?: User | null;
    session?: {
      userId?: string;
      csrfToken?: string | undefined;
      desireUrl: string;
    };
    requestId?: string;
    flash(type: string, message?: any): any;
  }
}
