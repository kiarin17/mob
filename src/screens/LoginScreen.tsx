
import React, { useState } from 'react';
import { loginEmployee } from '../services/api';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

const handleLogin = async () => {
    if (!login.trim() || !password.trim()) {
        alert('Введите логин и пароль');
        return;
    }

    try {
        const data = await loginEmployee(login.trim(), password);

        console.log('Токен:', data.token);
        console.log('Сотрудник:', data.employee);

        if (data.employee.role === 'waiter') {
    navigation.replace('Waiter', {
        waiterId: data.employee.id,
    });
} else if (data.employee.role === 'cook') {
    navigation.replace('Cook');
}

    } catch (error) {
        if (error instanceof Error) {
            alert(error.message);
        } else {
            alert('Не удалось подключиться к серверу');
        }
    }
};

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.card}>

                        {/* Декоративная верхняя линия */}
                        <View style={styles.topDecoration}>
                            <View style={styles.line} />
                            <Text style={styles.ornament}>✦</Text>
                            <View style={styles.line} />
                        </View>

                        {/* Название кафе */}
                        <View style={styles.header}>
                            <Text style={styles.logo}>Граф Суворов</Text>
                            <Text style={styles.subtitle}>
                                ИСТОРИЧЕСКОЕ КАФЕ
                            </Text>
                        </View>

                        <View style={styles.separator}>
                            <View style={styles.line} />
                            <Text style={styles.ornament}>❖</Text>
                            <View style={styles.line} />
                        </View>

                        {/* Приветствие */}
                        <View style={styles.welcome}>
                            <Text style={styles.title}>
                                Добро пожаловать!
                            </Text>
                            <Text style={styles.description}>
                                Войдите в систему сотрудника
                            </Text>
                        </View>

                        {/* Поле логина */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>ЛОГИН</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Введите логин"
                                placeholderTextColor="#A39485"
                                value={login}
                                onChangeText={setLogin}
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>

                        {/* Поле пароля */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>ПАРОЛЬ</Text>

                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    placeholder="Введите пароль"
                                    placeholderTextColor="#A39485"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                />

                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                >
                                    <Text style={styles.showPassword}>
                                        {showPassword ? 'Скрыть' : 'Показать'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Кнопка входа */}
                        <TouchableOpacity
                            style={styles.button}
                            onPress={handleLogin}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.buttonText}>ВОЙТИ</Text>
                        </TouchableOpacity>

                        {/* Нижняя подпись */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                ГРАФ СУВОРОВ · СУЗДАЛЬ
                            </Text>
                        </View>

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#30171A',
    },

    container: {
        flex: 1,
    },

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 22,
        paddingVertical: 30,
    },

    card: {
        backgroundColor: '#F2E8DA',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#B99A66',
        paddingHorizontal: 25,
        paddingVertical: 35,
        maxWidth: 480,
        width: '100%',
        alignSelf: 'center',
    },

    topDecoration: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 25,
    },

    line: {
        height: 1,
        backgroundColor: '#B99A66',
        flex: 1,
    },

    ornament: {
        color: '#A17C43',
        fontSize: 20,
        marginHorizontal: 12,
    },

    header: {
        alignItems: 'center',
    },

    logo: {
        fontSize: 34,
        color: '#571A24',
        fontFamily: 'serif',
        textAlign: 'center',
    },

    subtitle: {
        fontSize: 10,
        color: '#8C6D54',
        letterSpacing: 3,
        marginTop: 8,
    },

    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 28,
    },

    welcome: {
        alignItems: 'center',
        marginBottom: 30,
    },

    title: {
        fontSize: 23,
        color: '#571A24',
        fontFamily: 'serif',
        textAlign: 'center',
    },

    description: {
        color: '#806D5D',
        fontSize: 13,
        marginTop: 9,
    },

    inputGroup: {
        marginBottom: 20,
    },

    label: {
        fontSize: 11,
        fontWeight: '600',
        color: '#571A24',
        letterSpacing: 1.5,
        marginBottom: 9,
    },

    input: {
        height: 52,
        borderWidth: 1,
        borderColor: '#C9B69F',
        borderRadius: 5,
        paddingHorizontal: 15,
        color: '#30171A',
        fontSize: 15,
        backgroundColor: '#FAF6F0',
    },

    passwordContainer: {
        height: 52,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#C9B69F',
        borderRadius: 5,
        backgroundColor: '#FAF6F0',
        paddingHorizontal: 15,
    },

    passwordInput: {
        flex: 1,
        color: '#30171A',
        fontSize: 15,
    },

    showPassword: {
        color: '#8A5A50',
        fontSize: 12,
        marginLeft: 8,
    },

    button: {
        height: 54,
        backgroundColor: '#681F2A',
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        borderWidth: 1,
        borderColor: '#B99A66',
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 2,
    },

    footer: {
        alignItems: 'center',
        marginTop: 28,
    },

    footerText: {
        color: '#A18B75',
        fontSize: 9,
        letterSpacing: 2,
    },
});
