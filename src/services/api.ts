const API_URL = 'http://192.168.31.231:3000/api';

export interface Employee {
    id: number;
    login: string;
    role: 'waiter' | 'cook';
}

interface LoginResponse {
    token: string;
    employee: Employee;
}

export async function loginEmployee(
    login: string,
    password: string
): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            login,
            password,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Ошибка авторизации');
    }

    return data;
}