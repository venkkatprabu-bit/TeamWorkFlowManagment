
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ProfileResponse {
  message: string;
  user: UserProfile;
}

export interface UpdateProfileRequest {
  name: string;
  email: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(
      `${this.apiUrl}/profile`
    );
  }

  updateProfile(data: UpdateProfileRequest): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(
      `${this.apiUrl}/profile`,
      data
    );
  }

  changePassword(data: ChangePasswordRequest): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/change-password`,
      data
    );
  }
}
