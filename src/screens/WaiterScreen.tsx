
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';

import { getTables, Table } from '../services/api';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Waiter'>;

export default function WaiterScreen({ route, navigation }: Props) {
    const { waiterId, token } = route.params;

    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Загрузка столиков с сервера
    const loadTables = async () => {
        try {
            setError('');
            setLoading(true);

            const data = await getTables();
            setTables(data);
        } catch (err) {
            setError('Не удалось загрузить столики');
        } finally {
            setLoading(false);
        }
    };

    // Выполняется при открытии экрана
    useEffect(() => {
        loadTables();
    }, []);

    // Выход из аккаунта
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

    // Подсчёт столиков
    const freeTables = tables.filter(
        table => table.table_status === 'Свободен'
    ).length;

    const busyTables = tables.filter(
        table => table.table_status === 'Занят'
    ).length;

    // Карточка одного столика
    const renderTable = ({ item }: { item: Table }) => {
        const isFree = item.table_status === 'Свободен';

        // Проверяем, закреплён ли столик за текущим официантом
        const isMyTable =
            item.waiter_id !== null &&
            Number(item.waiter_id) === Number(waiterId);

        // Можно выбрать свободный столик или свой занятый
        const canSelect = isFree || isMyTable;

        return (
            <TouchableOpacity
                style={[
                    styles.tableCard,
                    !isFree && styles.busyCard,
                    isMyTable && styles.myTableCard,
                    !canSelect && styles.disabledCard,
                ]}
                activeOpacity={canSelect ? 0.8 : 1}
                onPress={() => {
                    if (canSelect) {
                        navigation.navigate('Order', {
                            tableId: item.tables_ID,
                            tableNumber: item.table_number,
                            waiterId: waiterId,
                        });
                    } else {
                        Alert.alert(
                            'Столик занят',
                            'Этот столик закреплён за другим официантом'
                        );
                    }
                }}
            >
                <View style={styles.cardHeader}>
                    <Text style={styles.tableNumber}>
                        № {item.table_number}
                    </Text>

                    <View
                        style={[
                            styles.status,
                            isFree ? styles.freeStatus : styles.busyStatus,
                        ]}
                    >
                        <Text
                            style={[
                                styles.statusText,
                                !isFree && styles.busyStatusText,
                            ]}
                        >
                            {isFree ? 'Свободен' : 'Занят'}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.seats}>
                        ♧  {item.seats_count} места
                    </Text>

                    {isMyTable && (
                        <Text style={styles.myTableText}>
                            Ваш столик
                        </Text>
                    )}

                    {!canSelect && (
                        <Text style={styles.otherWaiterText}>
                            Другой официант
                        </Text>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Шапка приложения */}
            <View style={styles.header}>
                <View style={styles.headerTitle}>
                    <Text style={styles.logo}>Граф Суворов</Text>
                    <Text style={styles.subtitle}>
                        РАБОЧЕЕ МЕСТО ОФИЦИАНТА
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.8}
                >
                    <Text style={styles.logoutText}>Выйти</Text>
                </TouchableOpacity>
            </View>

            {/* Переход к заказам */}
            <TouchableOpacity
                style={styles.ordersButton}
                activeOpacity={0.8}
                onPress={() =>
                    navigation.navigate('WaiterOrders', { token })
                }
            >
                <Text style={styles.ordersButtonText}>
                    Мои заказы →
                </Text>
            </TouchableOpacity>

            {/* Заголовок раздела */}
            <View style={styles.titleContainer}>
                <Text style={styles.title}>Столики</Text>
                <Text style={styles.description}>
                    Выберите столик для обслуживания
                </Text>
            </View>

            {/* Статистика */}
            <View style={styles.statistics}>
                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{freeTables}</Text>
                    <Text style={styles.statLabel}>Свободно</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{busyTables}</Text>
                    <Text style={styles.statLabel}>Занято</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{tables.length}</Text>
                    <Text style={styles.statLabel}>Всего</Text>
                </View>
            </View>

            {/* Заголовок списка */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Зал кафе</Text>

                <TouchableOpacity onPress={loadTables}>
                    <Text style={styles.refresh}>Обновить ↻</Text>
                </TouchableOpacity>
            </View>

            {/* Список столиков */}
            {loading ? (
                <ActivityIndicator
                    size="large"
                    color="#681F2A"
                    style={styles.loader}
                />
            ) : error ? (
                <View style={styles.messageContainer}>
                    <Text style={styles.errorText}>{error}</Text>

                    <TouchableOpacity onPress={loadTables}>
                        <Text style={styles.refresh}>Повторить</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={tables}
                    renderItem={renderTable}
                    keyExtractor={item => item.tables_ID.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.tableRow}
                    contentContainerStyle={styles.list}
                    refreshing={loading}
                    onRefresh={loadTables}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            Столики не найдены
                        </Text>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2E8DA',
        paddingHorizontal: 20,
        paddingTop: 55,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#B99A66',
        paddingBottom: 20,
    },
    headerTitle: {
        flex: 1,
        alignItems: 'center',
    },
    logo: {
        fontSize: 29,
        color: '#571A24',
        fontFamily: 'serif',
    },
    subtitle: {
        fontSize: 9,
        letterSpacing: 2,
        color: '#8C6D54',
        marginTop: 6,
    },
    logoutButton: {
        backgroundColor: '#681F2A',
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 5,
        marginLeft: 8,
    },
    logoutText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    ordersButton: {
        backgroundColor: '#681F2A',
        paddingVertical: 14,
        borderRadius: 7,
        alignItems: 'center',
        marginTop: 18,
        marginBottom: 5,
    },
    ordersButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
    },
    titleContainer: {
        marginTop: 20,
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        color: '#571A24',
        fontFamily: 'serif',
    },
    description: {
        fontSize: 13,
        color: '#806D5D',
        marginTop: 5,
    },
    statistics: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 25,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#D8C6AD',
        borderRadius: 7,
        paddingVertical: 15,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 25,
        color: '#571A24',
        fontWeight: '600',
    },
    statLabel: {
        fontSize: 11,
        color: '#806D5D',
        marginTop: 4,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 19,
        color: '#571A24',
        fontFamily: 'serif',
    },
    refresh: {
        color: '#8A5A50',
        fontSize: 13,
    },
    list: {
        paddingBottom: 30,
    },
    tableRow: {
        gap: 12,
        marginBottom: 12,
    },
    tableCard: {
        flex: 1,
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#B99A66',
        borderRadius: 8,
        padding: 14,
        minHeight: 115,
        justifyContent: 'space-between',
    },
    busyCard: {
        backgroundColor: '#E8D8D2',
        borderColor: '#8A5A50',
    },
    myTableCard: {
        borderColor: '#54734B',
        borderWidth: 2,
    },
    disabledCard: {
        opacity: 0.65,
    },
    cardHeader: {
        gap: 10,
    },
    tableNumber: {
        fontSize: 23,
        color: '#571A24',
        fontFamily: 'serif',
    },
    status: {
        alignSelf: 'flex-start',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 4,
    },
    freeStatus: {
        backgroundColor: '#E5E8D9',
    },
    busyStatus: {
        backgroundColor: '#681F2A',
    },
    statusText: {
        fontSize: 11,
        color: '#526044',
    },
    busyStatusText: {
        color: '#FFFFFF',
    },
    cardFooter: {
        marginTop: 12,
        gap: 5,
    },
    seats: {
        fontSize: 12,
        color: '#806D5D',
    },
    myTableText: {
        fontSize: 11,
        color: '#54734B',
        fontWeight: '700',
    },
    otherWaiterText: {
        fontSize: 11,
        color: '#681F2A',
    },
    loader: {
        marginTop: 50,
    },
    messageContainer: {
        alignItems: 'center',
        marginTop: 40,
        gap: 15,
    },
    errorText: {
        color: '#681F2A',
    },
    emptyText: {
        textAlign: 'center',
        color: '#806D5D',
        marginTop: 30,
    },
});
