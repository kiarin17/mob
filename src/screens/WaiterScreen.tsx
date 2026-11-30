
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
    const { waiterId } = route.params;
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

    // Подсчёт свободных и занятых столиков
    const freeTables = tables.filter(
        table => table.table_status === 'Свободен'
    ).length;

    const busyTables = tables.filter(
        table => table.table_status === 'Занят'
    ).length;

    // Карточка одного столика
    const renderTable = ({ item }: { item: Table }) => {
        const isFree = item.table_status === 'Свободен';

        return (
            <TouchableOpacity
                style={[
                    styles.tableCard,
                    !isFree && styles.busyCard,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                    if (isFree) {
                        navigation.navigate('Order', {
    tableId: item.tables_ID,
    tableNumber: item.table_number,
    waiterId: waiterId,
});
                    } else {
                        Alert.alert(
                            'Столик занят',
                            'Выберите свободный столик'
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
                            {item.table_status}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.seats}>
                        ♧  {item.seats_count} места
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.logo}>Граф Суворов</Text>
                <Text style={styles.subtitle}>
                    РАБОЧЕЕ МЕСТО ОФИЦИАНТА
                </Text>
            </View>

            <View style={styles.titleContainer}>
                <Text style={styles.title}>Столики</Text>
                <Text style={styles.description}>
                    Выберите столик для обслуживания
                </Text>
            </View>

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

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Зал кафе</Text>

                <TouchableOpacity onPress={loadTables}>
                    <Text style={styles.refresh}>Обновить ↻</Text>
                </TouchableOpacity>
            </View>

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
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#B99A66',
        paddingBottom: 20,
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
    titleContainer: {
        marginTop: 25,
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
    },
    seats: {
        fontSize: 12,
        color: '#806D5D',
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
