
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from 'react-native';

import {
    getKitchenOrders,
    updateOrderStatus,
    KitchenOrder,
    KitchenOrderStatus,
    getManageDishes,
    updateDishAvailability,
    ManageDish,
} from '../services/api';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Cook'>;

export default function CookScreen({ route, navigation }: Props) {
    const { token } = route.params;

    const [orders, setOrders] = useState<KitchenOrder[]>([]);
    const [dishes, setDishes] = useState<ManageDish[]>([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingOrder, setUpdatingOrder] = useState<number | null>(null);
    const [updatingDish, setUpdatingDish] = useState<number | null>(null);

    // Загрузка заказов
    const loadOrders = async () => {
        try {
            const data = await getKitchenOrders(token);
            setOrders(data);
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось загрузить заказы'
            );
        }
    };

    // Загрузка блюд для стоп-листа
    const loadDishes = async () => {
        try {
            const data = await getManageDishes(token);
            setDishes(data);
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось загрузить меню'
            );
        }
    };

    // Общая загрузка данных
    const loadData = async () => {
        try {
            await Promise.all([
                loadOrders(),
                loadDishes(),
            ]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };


useEffect(() => {
    loadData();
}, []);


useEffect(() => {
    const interval = setInterval(() => {
        loadOrders();
    }, 5000);

    return () => clearInterval(interval);
}, [token]);


    const handleLogout = () => {
        Alert.alert(
            'Выход из аккаунта',
            'Вы действительно хотите выйти?',
            [
                {
                    text: 'Отмена',
                    style: 'cancel',
                },
                {
                    text: 'Выйти',
                    style: 'destructive',
                    onPress: () => navigation.replace('Login'),
                },
            ]
        );
    };

    // Обновление экрана
    const handleRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    // Следующий статус заказа
    const getNextStatus = (
        status: KitchenOrderStatus
    ): KitchenOrderStatus | null => {
        switch (status) {
            case 'Новый':
                return 'Принят кухней';
            case 'Принят кухней':
                return 'Готовится';
            case 'Готовится':
                return 'Готов';
            default:
                return null;
        }
    };

    // Изменение статуса заказа
    const handleStatusChange = async (order: KitchenOrder) => {
        const nextStatus = getNextStatus(order.status);

        if (!nextStatus) return;

        try {
            setUpdatingOrder(order.order_id);

            await updateOrderStatus(
                order.order_id,
                nextStatus,
                token
            );

            await loadOrders();
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось изменить статус заказа'
            );
        } finally {
            setUpdatingOrder(null);
        }
    };

    // Изменение доступности блюда
    const handleDishAvailability = async (dish: ManageDish) => {
        const newAvailability = dish.is_available !== 1;

        const action = newAvailability
            ? 'вернуть в меню'
            : 'добавить в стоп-лист';

        Alert.alert(
            'Изменение доступности',
            `Вы действительно хотите ${action} блюдо «${dish.dish_name}»?`,
            [
                {
                    text: 'Отмена',
                    style: 'cancel',
                },
                {
                    text: 'Подтвердить',
                    onPress: async () => {
                        try {
                            setUpdatingDish(dish.dish_ID);

                            await updateDishAvailability(
                                dish.dish_ID,
                                newAvailability,
                                token
                            );

                            await loadDishes();

                            Alert.alert(
                                'Готово',
                                newAvailability
                                    ? 'Блюдо возвращено в меню'
                                    : 'Блюдо добавлено в стоп-лист'
                            );
                        } catch (error) {
                            Alert.alert(
                                'Ошибка',
                                error instanceof Error
                                    ? error.message
                                    : 'Не удалось изменить доступность'
                            );
                        } finally {
                            setUpdatingDish(null);
                        }
                    },
                },
            ]
        );
    };

    // Название кнопки заказа
    const getButtonTitle = (status: KitchenOrderStatus) => {
        switch (status) {
            case 'Новый':
                return 'Принять заказ';
            case 'Принят кухней':
                return 'Начать готовить';
            case 'Готовится':
                return 'Заказ готов';
            default:
                return '';
        }
    };

    // Цвет статуса заказа
    const getStatusColor = (status: KitchenOrderStatus) => {
        switch (status) {
            case 'Новый':
                return '#B77932';
            case 'Принят кухней':
                return '#8C6D54';
            case 'Готовится':
                return '#A34B32';
            case 'Готов':
                return '#54734B';
            default:
                return '#8C6D54';
        }
    };

    // Форматирование времени
    const formatTime = (date: string) => {
        return new Date(date).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#571A24" />
                <Text style={styles.loadingText}>
                    Загружаем данные...
                </Text>
            </View>
        );
    }

    const availableCount = dishes.filter(
        dish => dish.is_available === 1
    ).length;

    const unavailableCount = dishes.length - availableCount;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerTitle}>
                        <Text style={styles.title}>
                            Граф Суворов
                        </Text>
                        <Text style={styles.subtitle}>
                            Рабочее место повара
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={styles.logoutButton}
                        onPress={handleLogout}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.logoutText}>
                            Выйти
                        </Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.orderCount}>
                    Заказов на кухне: {orders.length}
                </Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#571A24']}
                    />
                }
            >
                {/* УПРАВЛЕНИЕ СТОП-ЛИСТОМ */}

                <View style={styles.menuSection}>
                    <Text style={styles.menuTitle}>
                        Управление меню
                    </Text>

                    <Text style={styles.menuDescription}>
                        Здесь можно временно отключить блюда,
                        которых нет в наличии
                    </Text>

                    <View style={styles.menuStatistics}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>
                                {availableCount}
                            </Text>
                            <Text style={styles.statLabel}>
                                В наличии
                            </Text>
                        </View>

                        <View style={styles.statItem}>
                            <Text style={[
                                styles.statNumber,
                                { color: '#A34B32' },
                            ]}>
                                {unavailableCount}
                            </Text>
                            <Text style={styles.statLabel}>
                                В стоп-листе
                            </Text>
                        </View>
                    </View>

                    {dishes.length === 0 ? (
                        <Text style={styles.emptyText}>
                            Блюда не найдены
                        </Text>
                    ) : (
                        dishes.map((dish) => {
                            const isAvailable =
                                dish.is_available === 1;

                            const isUpdating =
                                updatingDish === dish.dish_ID;

                            return (
                                <View
                                    key={dish.dish_ID}
                                    style={styles.dishCard}
                                >
                                    <View style={styles.dishInfo}>
                                        <Text style={styles.dishName}>
                                            {dish.dish_name}
                                        </Text>

                                        <Text style={styles.categoryName}>
                                            {dish.category_name}
                                        </Text>

                                        <Text
                                            style={[
                                                styles.availabilityText,
                                                {
                                                    color: isAvailable
                                                        ? '#54734B'
                                                        : '#A34B32',
                                                },
                                            ]}
                                        >
                                            {isAvailable
                                                ? '● В наличии'
                                                : '● Нет в наличии'}
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        style={[
                                            styles.availabilityButton,
                                            isAvailable
                                                ? styles.stopButton
                                                : styles.returnButton,
                                            isUpdating && styles.disabledButton,
                                        ]}
                                        onPress={() =>
                                            handleDishAvailability(dish)
                                        }
                                        disabled={isUpdating}
                                    >
                                        {isUpdating ? (
                                            <ActivityIndicator color="#FFFFFF" />
                                        ) : (
                                            <Text style={styles.availabilityButtonText}>
                                                {isAvailable
                                                    ? 'В стоп-лист'
                                                    : 'Вернуть'}
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            );
                        })
                    )}
                </View>

                {/* ЗАКАЗЫ */}

                <Text style={styles.ordersTitle}>
                    Заказы на кухне
                </Text>

                {orders.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyTitle}>
                            Заказов пока нет
                        </Text>
                        <Text style={styles.emptyText}>
                            Новые заказы появятся здесь
                        </Text>
                    </View>
                ) : (
                    orders.map((order) => {
                        const isUpdating =
                            updatingOrder === order.order_id;

                        return (
                            <View
                                key={order.order_id}
                                style={styles.orderCard}
                            >
                                <View style={styles.orderHeader}>
                                    <View>
                                        <Text style={styles.orderNumber}>
                                            Заказ №{order.order_id}
                                        </Text>
                                        <Text style={styles.tableText}>
                                            Столик №{order.table_number}
                                        </Text>
                                    </View>

                                    <View style={styles.timeContainer}>
                                        <Text style={styles.timeText}>
                                            {formatTime(order.created_at)}
                                        </Text>
                                    </View>
                                </View>

                                <View
                                    style={[
                                        styles.statusBadge,
                                        {
                                            backgroundColor: getStatusColor(
                                                order.status
                                            ),
                                        },
                                    ]}
                                >
                                    <Text style={styles.statusText}>
                                        {order.status}
                                    </Text>
                                </View>

                                <View style={styles.divider} />

                                <Text style={styles.sectionTitle}>
                                    Состав заказа
                                </Text>

                                {order.items.map((item) => (
                                    <View
                                        key={item.order_item_id}
                                        style={styles.orderDishRow}
                                    >
                                        <View style={styles.dishInfo}>
                                            <Text style={styles.dishName}>
                                                {item.dish_name}
                                            </Text>

                                            {item.comment ? (
                                                <Text style={styles.comment}>
                                                    Комментарий: {item.comment}
                                                </Text>
                                            ) : null}
                                        </View>

                                        <Text style={styles.quantity}>
                                            × {item.quantity}
                                        </Text>
                                    </View>
                                ))}

                                <View style={styles.divider} />

                                <Text style={styles.waiterText}>
                                    Официант: {order.waiter_login}
                                </Text>

                                {getNextStatus(order.status) && (
                                    <TouchableOpacity
                                        style={[
                                            styles.actionButton,
                                            isUpdating && styles.disabledButton,
                                        ]}
                                        onPress={() =>
                                            handleStatusChange(order)
                                        }
                                        disabled={isUpdating}
                                    >
                                        {isUpdating ? (
                                            <ActivityIndicator color="#FFFFFF" />
                                        ) : (
                                            <Text style={styles.actionButtonText}>
                                                {getButtonTitle(order.status)}
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                )}
                            </View>
                        );
                    })
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2E8DA',
    },
    center: {
        flex: 1,
        backgroundColor: '#F2E8DA',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#8C6D54',
        marginTop: 12,
        fontSize: 16,
    },
    header: {
        backgroundColor: '#571A24',
        paddingTop: 55,
        paddingBottom: 22,
        paddingHorizontal: 20,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        flex: 1,
        alignItems: 'center',
    },
    title: {
        fontSize: 30,
        color: '#F2E8DA',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 16,
        color: '#D8BFA5',
        textAlign: 'center',
        marginTop: 5,
    },
    logoutButton: {
        backgroundColor: '#F2E8DA',
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 5,
        marginLeft: 8,
    },
    logoutText: {
        color: '#571A24',
        fontSize: 12,
        fontWeight: '600',
    },
    orderCount: {
        fontSize: 14,
        color: '#FFFFFF',
        textAlign: 'center',
        marginTop: 15,
    },
    list: {
        padding: 16,
        paddingBottom: 30,
    },

    // СТОП-ЛИСТ

    menuSection: {
        backgroundColor: '#FFFDF9',
        borderRadius: 14,
        padding: 16,
        marginBottom: 22,
        borderWidth: 1,
        borderColor: '#DDCDBB',
    },
    menuTitle: {
        fontSize: 21,
        color: '#571A24',
        fontWeight: 'bold',
    },
    menuDescription: {
        fontSize: 13,
        color: '#8C6D54',
        marginTop: 6,
        lineHeight: 19,
    },
    menuStatistics: {
        flexDirection: 'row',
        backgroundColor: '#F2E8DA',
        borderRadius: 9,
        padding: 12,
        marginTop: 15,
        marginBottom: 12,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#54734B',
    },
    statLabel: {
        fontSize: 12,
        color: '#8C6D54',
        marginTop: 3,
    },
    dishCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: '#E5D8C8',
    },
    dishInfo: {
        flex: 1,
        paddingRight: 8,
    },
    dishName: {
        color: '#3D302A',
        fontSize: 15,
        fontWeight: '600',
    },
    categoryName: {
        color: '#8C6D54',
        fontSize: 12,
        marginTop: 3,
    },
    availabilityText: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 5,
    },
    availabilityButton: {
        minWidth: 105,
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 7,
        alignItems: 'center',
    },
    stopButton: {
        backgroundColor: '#A34B32',
    },
    returnButton: {
        backgroundColor: '#54734B',
    },
    availabilityButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    disabledButton: {
        opacity: 0.6,
    },

    // ЗАКАЗЫ

    ordersTitle: {
        fontSize: 21,
        color: '#571A24',
        fontWeight: 'bold',
        marginBottom: 14,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
    },
    emptyTitle: {
        fontSize: 21,
        color: '#571A24',
        fontWeight: 'bold',
    },
    emptyText: {
        fontSize: 14,
        color: '#8C6D54',
        marginTop: 8,
    },
    orderCard: {
        backgroundColor: '#FFFDF9',
        borderRadius: 14,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#DDCDBB',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderNumber: {
        fontSize: 21,
        color: '#571A24',
        fontWeight: 'bold',
    },
    tableText: {
        fontSize: 16,
        color: '#8C6D54',
        marginTop: 4,
    },
    timeContainer: {
        backgroundColor: '#F2E8DA',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 7,
    },
    timeText: {
        color: '#571A24',
        fontSize: 14,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 7,
        marginTop: 15,
    },
    statusText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#E5D8C8',
        marginVertical: 15,
    },
    sectionTitle: {
        color: '#571A24',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    orderDishRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    comment: {
        color: '#A34B32',
        fontSize: 13,
        marginTop: 4,
    },
    quantity: {
        color: '#571A24',
        fontSize: 16,
        fontWeight: 'bold',
    },
    waiterText: {
        color: '#8C6D54',
        fontSize: 14,
        marginBottom: 15,
    },
    actionButton: {
        backgroundColor: '#571A24',
        paddingVertical: 14,
        borderRadius: 9,
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
});
