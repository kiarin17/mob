import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function CookScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Граф Суворов</Text>
            <Text style={styles.subtitle}>Рабочее место повара</Text>
            <Text>Здесь будут отображаться заказы кухни</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2E8DA',
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        color: '#571A24',
    },
    subtitle: {
        fontSize: 18,
        color: '#8C6D54',
        marginVertical: 15,
    },
});