import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const authHeader = authService.getAuthorizationHeader();

  console.log('Has authentication:', !!authHeader);

  if (authHeader) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: authHeader,
      },
    });

    return next(authReq);
  }

  return next(req);
};
