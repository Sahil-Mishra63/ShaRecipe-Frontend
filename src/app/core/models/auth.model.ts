
export type UserRole = 'USER' | 'RECIPE_CREATOR' | 'ADMIN';

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    profileImage?: string;
}

export interface ProfileUser {
    _id: string;
    name: string;
    email: string;
    role: UserRole;
    profileImage: string;
    dietaryPreferences: string[];
    allergies: string[];
    isBlocked: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ProfileResponse {
    success: boolean;
    user: ProfileUser;
}

export interface UpdateProfilePayload {
    name?: string;
    dietaryPreferences?: string[];
    allergies?: string[];
}

export interface UpdateProfileResponse {
    success: boolean;
    message: string;
    user: ProfileUser;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token: string;
    user: AuthUser;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    role: 'USER' | 'RECIPE_CREATOR';
}

export interface LoginPayload {
    email: string;
    password: string;
}
