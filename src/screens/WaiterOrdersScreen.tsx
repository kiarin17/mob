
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
    getWaiterOrders,
    markOrderAsServed,
    completeOrder,
    WaiterOrder,
} from '../services/api';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'WaiterOrders'>;

export default function WaiterOrdersScreen({ route, navigation }: Props) {
    const { token } = route.params;

    const [orders, setOrders] = useState<WaiterOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionOrderId, setActionOrderId] = useState<number | null>(null);

    // Загрузка заказов официанта
    const loadOrders = async (showError = true) => {
        try {
            const data = await getWaiterOrders(token);
            setOrders(data);
        } catch (error) {
            if (showError) {
                Alert.alert(
                    'Ошибка',
                    error instanceof Error
                        ? error.message
                        : 'Не удалось загрузить заказы'
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Отметить заказ как поданный
    const handleMarkAsServed = async (orderId: number) => {
        try {
            setActionOrderId(orderId);

            await markOrderAsServed(orderId, token);
            await loadOrders(false);

            Alert.alert('Успешно', 'Заказ отмечен как поданный');
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось изменить статус заказа'
            );
        } finally {
            setActionOrderId(null);
        }
    };

    // Завершить обслуживание
    const handleCompleteOrder = (orderId: number) => {
        Alert.alert(
            'Завершение обслуживания',
            'Вы действительно хотите завершить обслуживание и освободить столик?',
            [
                {
                    text: 'Отмена',
                    style: 'cancel',
                },
                {
                    text: 'Завершить',
                    onPress: async () => {
                        try {
                            setActionOrderId(orderId);

                            await completeOrder(orderId, token);
                            await loadOrders(false);

                            Alert.alert(
                                'Успешно',
                                'Обслуживание завершено. Столик свободен.'
                            );
                        } catch (error) {
                            Alert.alert(
                                'Ошибка',
                                error instanceof Error
                                    ? error.message
                                    : 'Не удалось завершить обслуживание'
                            );
                        } finally {
                            setActionOrderId(null);
                        }
                    },
                },
            ]
        );
    };

    // Автоматическое обновление при открытии экрана
    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | null = null;
        let isActive = false;

        const startUpdating = () => {
            if (isActive) return;

            isActive = true;

            // Сразу загружаем заказы
            loadOrders();

            // Затем обновляем каждые 5 секунд
            interval = setInterval(() => {
                loadOrders(false);
            }, 5000);
        };

        const stopUpdating = () => {
            isActive = false;

            if (interval) {
                clearInterval(interval);
                interval = null;
            }
        };

        const unsubscribeFocus = navigation.addListener(
            'focus',
            startUpdating
        );

        const unsubscribeBlur = navigation.addListener(
            'blur',
            stopUpdating
        );

        if (navigation.isFocused()) {
            startUpdating();
        }

        return () => {
            stopUpdating();
            unsubscribeFocus();
            unsubscribeBlur();
        };
    }, [navigation, token]);

    // Обновление списка вручную
    const handleRefresh = () => {
        setRefreshing(true);
        loadOrders();
    };

    // Форматирование времени
    const formatTime = (date: string) => {
        return new Date(date).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Цвет статуса
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Новый':
                return '#B77932';
            case 'Принят кухней':
                return '#8C6D54';
            case 'Готовится':
                return '#A34B32';
            case 'Готов':
                return '#54734B';
            case 'Подан':
                return '#54734B';
            case 'Завершён':
                return '#8C6D54';
            default:
                return '#8C6D54';
        }
    };

    // Подсчёт стоимости заказа
    const getOrderTotal = (order: WaiterOrder) => {
        return order.items.reduce(
            (sum, item) => sum + Number(item.price) * item.quantity,
            0
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#571A24" />
                <Text style={styles.loadingText}>
                    Загружаем заказы...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <Text style={styles.backText}>‹ Назад</Text>
                </TouchableOpacity>

                <Text style={styles.title}>Мои заказы</Text>

                <Text style={styles.subtitle}>
                    История и состояние заказов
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
                {orders.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyTitle}>
                            Заказов пока нет
                        </Text>

                        <Text style={styles.emptyText}>
                            Здесь появятся ваши оформленные заказы
                        </Text>
                    </View>
                ) : (
                    orders.map(order => (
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

                                <Text style={styles.timeText}>
                                    {formatTime(order.created_at)}
                                </Text>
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

                            {/* Кнопки управления заказом */}

                            {order.status === 'Готов' && (
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    activeOpacity={0.8}
                                    disabled={actionOrderId === order.order_id}
                                    onPress={() =>
                                        handleMarkAsServed(order.order_id)
                                    }
                                >
                                    <Text style={styles.actionButtonText}>
                                        {actionOrderId === order.order_id
                                            ? 'Обработка...'
                                            : 'Заказ подан'}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {order.status === 'Подан' && (
                                <TouchableOpacity
                                    style={[
                                        styles.actionButton,
                                        styles.completeButton,
                                    ]}
                                    activeOpacity={0.8}
                                    disabled={actionOrderId === order.order_id}
                                    onPress={() =>
                                        handleCompleteOrder(order.order_id)
                                    }
                                >
                                    <Text style={styles.actionButtonText}>
                                        {actionOrderId === order.order_id
                                            ? 'Обработка...'
                                            : 'Завершить обслуживание'}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <Text style={styles.sectionTitle}>
                                Состав заказа
                            </Text>

                            {order.items.map(item => (
                                <View
                                    key={item.order_item_id}
                                    style={styles.dishRow}
                                >
                                    <Text style={styles.dishName}>
                                        {item.dish_name}
                                    </Text>

                                    <Text style={styles.quantity}>
                                        × {item.quantity}
                                    </Text>
                                </View>
                            ))}

                            <View style={styles.divider} />

                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>
                                    Итого
                                </Text>

                                <Text style={styles.totalPrice}>
                                    {getOrderTotal(order).toFixed(2)} ₽
                                </Text>
                            </View>
                        </View>
                    ))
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
    backButton: {
        alignSelf: 'flex-start',
        marginBottom: 12,
    },
    backText: {
        color: '#D8BFA5',
        fontSize: 15,
    },
    title: {
        fontSize: 28,
        color: '#F2E8DA',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 13,
        color: '#D8BFA5',
        textAlign: 'center',
        marginTop: 6,
    },
    list: {
        padding: 16,
        paddingBottom: 30,
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80,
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
        textAlign: 'center',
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
        fontSize: 15,
        color: '#8C6D54',
        marginTop: 4,
    },
    timeText: {
        color: '#8C6D54',
        fontSize: 13,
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
    dishRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    dishName: {
        flex: 1,
        color: '#3D302A',
        fontSize: 14,
    },
    quantity: {
        color: '#571A24',
        fontSize: 15,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        color: '#8C6D54',
        fontSize: 15,
    },
    totalPrice: {
        color: '#571A24',
        fontSize: 19,
        fontWeight: 'bold',
    },
    actionButton: {
        backgroundColor: '#54734B',
        paddingVertical: 13,
        paddingHorizontal: 16,
        borderRadius: 9,
        alignItems: 'center',
        marginTop: 15,
        marginBottom: 15,
    },
    completeButton: {
        backgroundColor: '#571A24',
    },
    actionButtonText: {
        color: '#FFFDF9',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
