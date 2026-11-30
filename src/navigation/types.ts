
export type RootStackParamList = {
    Login: undefined;
    Waiter: {
        waiterId: number;
    };
    Cook: undefined;
    Order: {
        tableId: number;
        tableNumber: number;
        waiterId: number;
    };
};
