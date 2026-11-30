
const API_URL = 'http://192.168.31.231:3000/api';

// ==============================
// АВТОРИЗАЦИЯ
// ==============================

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


// ==============================
// СТОЛИКИ
// ==============================

export interface Table {
    tables_ID: number;
    table_number: number;
    seats_count: number;
    table_status: string;
    waiter_id: number | null;
}

export async function getTables(): Promise<Table[]> {
    const response = await fetch(`${API_URL}/tables`);

    if (!response.ok) {
        throw new Error('Не удалось загрузить столики');
    }

    return await response.json();
}


// ==============================
// МЕНЮ
// ==============================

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


// ==============================
// УПРАВЛЕНИЕ СТОП-ЛИСТОМ
// ==============================

export interface ManageDish extends Dish {
    is_available: number;
}

// Получение всех блюд для управления стоп-листом
export async function getManageDishes(
    token: string
): Promise<ManageDish[]> {
    const response = await fetch(`${API_URL}/menu/manage`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Не удалось загрузить список блюд'
        );
    }

    return data;
}

// Изменение доступности блюда
export async function updateDishAvailability(
    dishId: number,
    isAvailable: boolean,
    token: string
) {
    const response = await fetch(
        `${API_URL}/menu/${dishId}/availability`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                is_available: isAvailable,
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Не удалось изменить доступность блюда'
        );
    }

    return data;
}


// ==============================
// СОЗДАНИЕ ЗАКАЗА
// ==============================

export interface CreateOrderItem {
    dish_id: number;
    quantity: number;
    comment: string | null;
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


// ==============================
// СТАТУСЫ ЗАКАЗОВ
// ==============================

// Статусы, используемые на кухне
export type KitchenOrderStatus =
    | 'Новый'
    | 'Принят кухней'
    | 'Готовится'
    | 'Готов';

// Статусы, используемые официантом
export type WaiterOrderStatus =
    | KitchenOrderStatus
    | 'Подан'
    | 'Завершён';


// ==============================
// ЗАКАЗЫ ДЛЯ ПОВАРА
// ==============================

export interface KitchenOrderItem {
    order_item_id: number;
    dish_id: number;
    dish_name: string;
    quantity: number;
    price: string | number;
    comment: string | null;
}

export interface KitchenOrder {
    order_id: number;
    table_id: number;
    table_number: number;
    waiter_id: number;
    waiter_login: string;
    cook_id: number | null;
    created_at: string;
    status: KitchenOrderStatus;
    items: KitchenOrderItem[];
}

// Получение заказов для повара
export async function getKitchenOrders(
    token: string
): Promise<KitchenOrder[]> {
    const response = await fetch(`${API_URL}/orders/kitchen`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Не удалось загрузить заказы');
    }

    return data.orders;
}

// Изменение статуса заказа поваром
export async function updateOrderStatus(
    orderId: number,
    status: KitchenOrderStatus,
    token: string
) {
    const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Не удалось изменить статус заказа');
    }

    return data;
}


// ==============================
// ЗАКАЗЫ ДЛЯ ОФИЦИАНТА
// ==============================

export interface WaiterOrderItem {
    order_item_id: number;
    dish_id: number;
    dish_name: string;
    quantity: number;
    price: string | number;
    comment: string | null;
}

export interface WaiterOrder {
    order_id: number;
    table_id: number;
    table_number: number;
    created_at: string;
    updated_at: string | null;
    status: WaiterOrderStatus;
    items: WaiterOrderItem[];
}

// Получение заказов текущего официанта
export async function getWaiterOrders(
    token: string
): Promise<WaiterOrder[]> {
    const response = await fetch(`${API_URL}/orders`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Не удалось загрузить заказы'
        );
    }

    return data.orders;
}


// ==============================
// ОБСЛУЖИВАНИЕ ЗАКАЗА
// ==============================

// Отметить заказ как поданный
export async function markOrderAsServed(
    orderId: number,
    token: string
) {
    const response = await fetch(
        `${API_URL}/orders/${orderId}/served`,
        {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Не удалось отметить заказ как поданный'
        );
    }

    return data;
}

// Завершить обслуживание и освободить столик
export async function completeOrder(
    orderId: number,
    token: string
) {
    const response = await fetch(
        `${API_URL}/orders/${orderId}/complete`,
        {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Не удалось завершить обслуживание'
        );
    }

    return data;
}


 
// ==============================
// PUSH-УВЕДОМЛЕНИЯ
// ==============================

// Регистрация push-токена официанта на сервере
export async function registerPushToken(
    pushToken: string,
    token: string
) {
    const response = await fetch(`${API_URL}/push/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            pushToken,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Не удалось зарегистрировать push-токен'
        );
    }

    return data;
}
