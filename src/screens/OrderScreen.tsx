
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    TextInput,
} from 'react-native';

import {
    getCategories,
    getDishes,
    createOrder,
} from '../services/api';

import type { Category, Dish } from '../services/api';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Order'>;

// Элемент корзины
interface CartItem {
    dishId: number;
    name: string;
    price: number;
    quantity: number;
    comment: string;
}

export default function OrderScreen({ route, navigation }: Props) {
    const { tableId, tableNumber, waiterId } = route.params;

    const [categories, setCategories] = useState<Category[]>([]);
    const [dishes, setDishes] = useState<Dish[]>([]);

    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const [cart, setCart] = useState<CartItem[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    // Загрузка меню
    const loadMenu = async () => {
        try {
            setError('');

            const categoriesData = await getCategories();
            const dishesData = await getDishes();

            setCategories(categoriesData);
            setDishes(dishesData);

        } catch (err) {
            setError('Не удалось загрузить меню');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMenu();
    }, []);

    // Фильтрация блюд по категории и поисковому запросу
    const filteredDishes = dishes.filter(dish => {
        const matchesCategory =
            selectedCategory === null ||
            dish.category_ID === selectedCategory;

        const query = searchQuery.trim().toLowerCase();

        const matchesSearch =
            dish.dish_name.toLowerCase().includes(query) ||
            (dish.description || '').toLowerCase().includes(query);

        return (
            matchesCategory &&
            matchesSearch &&
            dish.is_available === 1
        );
    });

    // Добавление блюда в корзину
    const addToCart = (dish: Dish) => {
        setCart(previousCart => {
            const existingItem = previousCart.find(
                item => item.dishId === dish.dish_ID
            );

            if (existingItem) {
                return previousCart.map(item =>
                    item.dishId === dish.dish_ID
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [
                ...previousCart,
                {
                    dishId: dish.dish_ID,
                    name: dish.dish_name,
                    price: Number(dish.price),
                    quantity: 1,
                    comment: '',
                },
            ];
        });
    };

    // Изменение количества блюда
    const changeQuantity = (dishId: number, change: number) => {
        setCart(previousCart =>
            previousCart
                .map(item =>
                    item.dishId === dishId
                        ? { ...item, quantity: item.quantity + change }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    };

    // Изменение комментария к блюду
    const changeComment = (dishId: number, comment: string) => {
        setCart(previousCart =>
            previousCart.map(item =>
                item.dishId === dishId
                    ? { ...item, comment }
                    : item
            )
        );
    };

    // Количество блюд в заказе
    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    // Итоговая стоимость
    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // Отправка заказа на сервер
    const handleOrder = async () => {
        if (cart.length === 0) {
            Alert.alert('Корзина пуста', 'Добавьте блюда в заказ');
            return;
        }

        if (sending) return;

        setSending(true);

        try {
            // Подготавливаем список блюд для сервера
            const items = cart.map(item => ({
                dish_id: item.dishId,
                quantity: item.quantity,
                comment: item.comment.trim() || null,
            }));

            // Отправляем заказ на сервер
            const result = await createOrder(
                tableId,
                waiterId,
                items
            );

            // Показываем результат оформления
            Alert.alert(
                'Заказ отправлен!',
                `Заказ № ${result.order_id}\n` +
                `Столик № ${tableNumber}\n` +
                `Статус: ${result.status}\n` +
                `Сумма: ${Number(result.total).toFixed(2)} ₽`,
                [
                    {
                        text: 'Отлично',
                        onPress: () => {
                            setCart([]);
                            navigation.goBack();
                        },
                    },
                ]
            );

        } catch (error) {
            if (error instanceof Error) {
                Alert.alert('Ошибка', error.message);
            } else {
                Alert.alert('Ошибка', 'Не удалось отправить заказ');
            }
        } finally {
            setSending(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Шапка */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.backButton}>← Назад</Text>
                    </TouchableOpacity>

                    <Text style={styles.logo}>Граф Суворов</Text>

                    <Text style={styles.subtitle}>
                        ОФОРМЛЕНИЕ ЗАКАЗА
                    </Text>
                </View>

                {/* Информация о столике */}
                <View style={styles.tableInfo}>
                    <View>
                        <Text style={styles.tableLabel}>ВЫБРАННЫЙ СТОЛИК</Text>
                        <Text style={styles.tableNumber}>
                            № {tableNumber}
                        </Text>
                    </View>

                    <Text style={styles.tableId}>
                        ID: {tableId}
                    </Text>
                </View>

                <Text style={styles.sectionTitle}>Меню</Text>

                {loading ? (
                    <ActivityIndicator
                        size="large"
                        color="#681F2A"
                        style={styles.loader}
                    />
                ) : error ? (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error}</Text>

                        <TouchableOpacity onPress={loadMenu}>
                            <Text style={styles.retry}>Повторить</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        {/* Поиск по меню */}
                        <View style={styles.searchContainer}>
                            <Text style={styles.searchIcon}>⌕</Text>

                            <TextInput
                                style={styles.searchInput}
                                placeholder="Найти блюдо..."
                                placeholderTextColor="#A18B78"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                autoCapitalize="none"
                                returnKeyType="search"
                            />

                            {searchQuery.length > 0 && (
                                <TouchableOpacity
                                    onPress={() => setSearchQuery('')}
                                >
                                    <Text style={styles.clearSearch}>×</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Категории */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.categories}
                        >
                            {/* Все блюда */}
                            <TouchableOpacity
                                style={[
                                    styles.categoryButton,
                                    selectedCategory === null &&
                                        styles.selectedCategory,
                                ]}
                                onPress={() => setSelectedCategory(null)}
                            >
                                <Text
                                    style={[
                                        styles.categoryText,
                                        selectedCategory === null &&
                                            styles.selectedCategoryText,
                                    ]}
                                >
                                    Все блюда
                                </Text>
                            </TouchableOpacity>

                            {categories.map(category => {
                                const isSelected =
                                    selectedCategory === category.category_ID;

                                return (
                                    <TouchableOpacity
                                        key={category.category_ID}
                                        style={[
                                            styles.categoryButton,
                                            isSelected && styles.selectedCategory,
                                        ]}
                                        onPress={() =>
                                            setSelectedCategory(category.category_ID)
                                        }
                                    >
                                        <Text
                                            style={[
                                                styles.categoryText,
                                                isSelected &&
                                                    styles.selectedCategoryText,
                                            ]}
                                        >
                                            {category.category_name}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>

                        {/* Список блюд */}
                        {filteredDishes.map(dish => (
                            <View
                                key={dish.dish_ID}
                                style={styles.dishCard}
                            >
                                <View style={styles.dishInfo}>
                                    <Text style={styles.dishName}>
                                        {dish.dish_name}
                                    </Text>

                                    <Text style={styles.dishDescription}>
                                        {dish.description}
                                    </Text>

                                    <Text style={styles.dishPrice}>
                                        {Number(dish.price).toFixed(0)} ₽
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.addButton}
                                    onPress={() => addToCart(dish)}
                                >
                                    <Text style={styles.addButtonText}>+</Text>
                                </TouchableOpacity>
                            </View>
                        ))}

                        {filteredDishes.length === 0 && (
                            <Text style={styles.emptyText}>
                                Блюда не найдены
                            </Text>
                        )}
                    </>
                )}

                {/* Корзина */}
                <View style={styles.cartSection}>
                    <View style={styles.cartHeader}>
                        <Text style={styles.sectionTitle}>Ваш заказ</Text>

                        <Text style={styles.cartCount}>
                            {totalQuantity} шт.
                        </Text>
                    </View>

                    {cart.length === 0 ? (
                        <Text style={styles.emptyCart}>
                            Вы пока не добавили блюда
                        </Text>
                    ) : (
                        cart.map(item => (
                            <View
                                key={item.dishId}
                                style={styles.cartItem}
                            >
                                <View style={styles.cartItemInfo}>
                                    <Text style={styles.cartItemName}>
                                        {item.name}
                                    </Text>

                                    <Text style={styles.cartItemPrice}>
                                        {(item.price * item.quantity).toFixed(0)} ₽
                                    </Text>

                                    {/* Комментарий к блюду */}
                                    <TextInput
                                        style={styles.commentInput}
                                        placeholder="Комментарий к блюду (необязательно)"
                                        placeholderTextColor="#A18B78"
                                        value={item.comment}
                                        onChangeText={(text) =>
                                            changeComment(item.dishId, text)
                                        }
                                        multiline
                                        maxLength={500}
                                    />
                                </View>

                                <View style={styles.quantityControls}>
                                    <TouchableOpacity
                                        style={styles.quantityButton}
                                        onPress={() =>
                                            changeQuantity(item.dishId, -1)
                                        }
                                    >
                                        <Text style={styles.quantityButtonText}>
                                            −
                                        </Text>
                                    </TouchableOpacity>

                                    <Text style={styles.quantity}>
                                        {item.quantity}
                                    </Text>

                                    <TouchableOpacity
                                        style={styles.quantityButton}
                                        onPress={() =>
                                            changeQuantity(item.dishId, 1)
                                        }
                                    >
                                        <Text style={styles.quantityButtonText}>
                                            +
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}

                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>Итого</Text>

                        <Text style={styles.totalPrice}>
                            {totalPrice.toFixed(0)} ₽
                        </Text>
                    </View>

                    {/* Кнопка отправки заказа */}
                    <TouchableOpacity
                        style={[
                            styles.orderButton,
                            (cart.length === 0 || sending) &&
                                styles.disabledButton,
                        ]}
                        onPress={handleOrder}
                        disabled={cart.length === 0 || sending}
                    >
                        <Text style={styles.orderButtonText}>
                            {sending
                                ? 'Отправка заказа...'
                                : 'Отправить заказ на кухню'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2E8DA',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 55,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#B99A66',
        paddingBottom: 18,
    },
    backButton: {
        position: 'absolute',
        right: 130,
        bottom: 10,
        color: '#8A5A50',
        fontSize: 14,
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
    tableInfo: {
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#B99A66',
        borderRadius: 8,
        padding: 18,
        marginTop: 22,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    tableLabel: {
        color: '#8C6D54',
        fontSize: 10,
        letterSpacing: 1,
    },
    tableNumber: {
        color: '#571A24',
        fontSize: 30,
        fontFamily: 'serif',
        marginTop: 5,
    },
    tableId: {
        color: '#806D5D',
        fontSize: 12,
    },
    sectionTitle: {
        color: '#571A24',
        fontSize: 23,
        fontFamily: 'serif',
        marginTop: 25,
    },
    loader: {
        marginTop: 35,
    },
    errorContainer: {
        alignItems: 'center',
        marginTop: 25,
        gap: 12,
    },
    errorText: {
        color: '#681F2A',
    },
    retry: {
        color: '#8A5A50',
        fontWeight: '600',
    },

    // Поиск
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#B99A66',
        borderRadius: 8,
        paddingHorizontal: 13,
        marginTop: 18,
        marginBottom: 5,
    },
    searchIcon: {
        color: '#8C6D54',
        fontSize: 25,
        marginRight: 9,
    },
    searchInput: {
        flex: 1,
        color: '#571A24',
        fontSize: 14,
        paddingVertical: 12,
    },
    clearSearch: {
        color: '#681F2A',
        fontSize: 25,
        paddingHorizontal: 5,
    },

    categories: {
        marginTop: 15,
        marginBottom: 15,
        flexGrow: 0,
    },
    categoryButton: {
        paddingHorizontal: 18,
        paddingVertical: 11,
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#D8C6AD',
        borderRadius: 6,
        marginRight: 9,
    },
    selectedCategory: {
        backgroundColor: '#681F2A',
        borderColor: '#681F2A',
    },
    categoryText: {
        color: '#806D5D',
        fontSize: 13,
    },
    selectedCategoryText: {
        color: '#FFFFFF',
    },
    dishCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#D8C6AD',
        borderRadius: 8,
        padding: 15,
        marginBottom: 11,
    },
    dishInfo: {
        flex: 1,
        paddingRight: 10,
    },
    dishName: {
        color: '#571A24',
        fontSize: 16,
        fontWeight: '600',
    },
    dishDescription: {
        color: '#806D5D',
        fontSize: 12,
        marginTop: 5,
    },
    dishPrice: {
        color: '#681F2A',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 9,
    },
    addButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#681F2A',
        alignItems: 'center',
        justifyContent: 'center',
    },
    addButtonText: {
        color: '#FFFFFF',
        fontSize: 25,
        lineHeight: 29,
    },
    emptyText: {
        color: '#806D5D',
        textAlign: 'center',
        marginTop: 20,
    },
    cartSection: {
        marginTop: 15,
        backgroundColor: '#FAF6F0',
        borderWidth: 1,
        borderColor: '#B99A66',
        borderRadius: 8,
        padding: 17,
    },
    cartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cartCount: {
        color: '#806D5D',
        fontSize: 13,
    },
    emptyCart: {
        color: '#806D5D',
        fontSize: 13,
        marginTop: 15,
    },
    cartItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: '#E8DCCB',
    },
    cartItemInfo: {
        flex: 1,
        paddingRight: 8,
    },
    cartItemName: {
        color: '#571A24',
        fontSize: 14,
        fontWeight: '600',
    },
    cartItemPrice: {
        color: '#806D5D',
        fontSize: 12,
        marginTop: 5,
    },
    commentInput: {
        backgroundColor: '#F2E8DA',
        borderWidth: 1,
        borderColor: '#D8C6AD',
        borderRadius: 6,
        padding: 10,
        marginTop: 10,
        color: '#571A24',
        fontSize: 12,
        minHeight: 40,
        textAlignVertical: 'top',
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    quantityButton: {
        width: 28,
        height: 28,
        borderRadius: 5,
        backgroundColor: '#E8D8D2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    quantityButtonText: {
        color: '#681F2A',
        fontSize: 20,
    },
    quantity: {
        color: '#571A24',
        fontSize: 15,
        fontWeight: '600',
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#B99A66',
    },
    totalLabel: {
        color: '#571A24',
        fontSize: 17,
        fontWeight: '600',
    },
    totalPrice: {
        color: '#681F2A',
        fontSize: 23,
        fontWeight: '700',
    },
    orderButton: {
        backgroundColor: '#681F2A',
        paddingVertical: 16,
        borderRadius: 7,
        alignItems: 'center',
        marginTop: 20,
    },
    disabledButton: {
        opacity: 0.45,
    },
    orderButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
});
