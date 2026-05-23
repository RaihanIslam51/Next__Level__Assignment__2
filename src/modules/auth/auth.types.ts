export interface RegisterUserDto {
    name: string;
    email: string;
    password?: string; // Controller checks before passing
    role?: 'contributor' | 'maintainer';
}

export interface LoginUserDto {
    email: string;
    password?: string;
}

export interface UserResponse {
    id: number;
    name: string;
    email: string;
    role: string;
    created_at: Date;
    updated_at: Date;
}
