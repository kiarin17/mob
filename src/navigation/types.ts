export type RootStackParamList = {
    Login: undefined;
    Waiter: {
        waiterId: number;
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