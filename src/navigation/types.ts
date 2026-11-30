
export type RootStackParamList = {
    Login: undefined;

    Waiter: {
        waiterId: number;
        token: string;
    };

    WaiterOrders: {
        token: string;
    };

    Cook: {
        token: string;
    };

    Order: {
        tableId: number;
        tableNumber: number;
        waiterId: number;
    };
};
