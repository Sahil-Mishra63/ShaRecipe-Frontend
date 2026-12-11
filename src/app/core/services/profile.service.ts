
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

import {
    ProfileResponse,
    UpdateProfilePayload,
    UpdateProfileResponse
} from '../models/auth.model';

@Injectable({
    providedIn: 'root'
})
export class ProfileService {

    private readonly API_URL = `${environment.apiUrl}/profile`;

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) {}

    private getHeaders(): HttpHeaders {
        const token = this.authService.getToken();

        return new HttpHeaders({
            Authorization: `Bearer ${token}`
        });
    }

    getMyProfile(): Observable<ProfileResponse> {
        return this.http.get<ProfileResponse>(
            `${this.API_URL}/me`,
            { headers: this.getHeaders() }
        );
    }

    updateMyProfile(
        payload: UpdateProfilePayload
    ): Observable<UpdateProfileResponse> {
        return this.http.patch<UpdateProfileResponse>(
            `${this.API_URL}/me`,
            payload,
            { headers: this.getHeaders() }
        );
    }

    uploadProfileImage(file: File): Observable<UpdateProfileResponse>{
        const formData = new FormData();

        formData.append('image', file);

        return this.http.post<UpdateProfileResponse>(
            `${this.API_URL}/upload-image`,
            formData,
            {headers: this.getHeaders()}
        );
    }
    
}
