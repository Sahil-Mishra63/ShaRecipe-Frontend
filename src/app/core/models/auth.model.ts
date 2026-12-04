export type UserRole = 'USER' | 'RECIPE_CREATOR' | 'ADMIN'

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export interface AuthResponse{
    success: boolean;
    message: string;
    token: string;
    user: AuthUser;
}

export interface RegisterPayload{
    name: string;
    email: string;
    password: string;
    role: 'USER' | 'RECIPE_CREATOR';
}

export interface LoginPayload{
    email: string;
    password: string;
}