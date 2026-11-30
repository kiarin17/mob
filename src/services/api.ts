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

export interface Table {
    tables_ID: number;
    table_number: number;
    seats_count: number;
    table_status: string;
}

export async function getTables(): Promise<Table[]> {
    const response = await fetch(`${API_URL}/tables`);

    if (!response.ok) {
        throw new Error('Не удалось загрузить столики');
    }

    return await response.json();
}


export interface Category {
    category_ID: number;
    category_name: string;
}

export interface Dish {
    dish_ID: number;
    dish_name: string;
    description: string;
    price: string;
    is_available: number;
    category_ID: number;
    category_name: string;
}

// Получение категорий меню
export async function getCategories(): Promise<Category[]> {
    const response = await fetch(`${API_URL}/menu/categories`);

    if (!response.ok) {
        throw new Error('Не удалось загрузить категории');
    }

    return await response.json();
}

// Получение блюд
export async function getDishes(): Promise<Dish[]> {
    const response = await fetch(`${API_URL}/menu/dishes`);

    if (!response.ok) {
        throw new Error('Не удалось загрузить блюда');
    }

    return await response.json();
}


export interface CreateOrderItem {
    dish_id: number;
    quantity: number;
}

export interface CreateOrderResponse {
    message: string;
    order_id: number;
    table_id: number;
    waiter_id: number;
    status: string;
    total: number;
}

// Создание нового заказа
export async function createOrder(
    tableId: number,
    waiterId: number,
    items: CreateOrderItem[]
): Promise<CreateOrderResponse> {
    const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            table_id: tableId,
            waiter_id: waiterId,
            items,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Не удалось создать заказ');
    }

    return data;
}
