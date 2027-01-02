
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  user: User & {
    created_at: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {

  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  // Register a new user
  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      data
    );
  }

  // Login an existing user
  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      data
    ).pipe(
      tap(response => {
        localStorage.setItem('teamflow_token', response.token);
        localStorage.setItem(
          'teamflow_user',
          JSON.stringify(response.user)
        );
      })
    );
  }

  // Logout the current user
  logout(): void {
    localStorage.removeItem('teamflow_token');
    localStorage.removeItem('teamflow_user');
  }

  // Get the stored JWT
  getToken(): string | null {
    return localStorage.getItem('teamflow_token');
  }

  // Get the currently stored user
  getCurrentUser(): User | null {
    const user = localStorage.getItem('teamflow_user');
    return user ? JSON.parse(user) as User : null;
  }

  // Check whether a user is logged in
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
