import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { environment } from '../../../environments/environment';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const router = inject(Router);

  // Only attach the token to requests going to our backend
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const token = localStorage.getItem('teamflow_token');

  // Attach JWT if available
  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status === 401 && token) {
        // Clear authentication data
        localStorage.removeItem('teamflow_token');
        localStorage.removeItem('teamflow_user');

        // Redirect to login
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};