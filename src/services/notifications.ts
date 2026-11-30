
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Настройка отображения уведомлений,
// когда приложение открыто
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

// Получение push-токена устройства
export async function registerForPushNotifications(): Promise<string | null> {
    try {
        // Push-уведомления требуют физическое устройство
        if (!Device.isDevice) {
            console.log('Push-уведомления доступны только на физическом устройстве');
            return null;
        }

        // Проверяем разрешения
        const { status: existingStatus } =
            await Notifications.getPermissionsAsync();

        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } =
                await Notifications.requestPermissionsAsync();

            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Разрешение на уведомления не получено');
            return null;
        }

        // Создаём канал уведомлений Android
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('orders', {
                name: 'Готовность заказов',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#800020',
                sound: 'default',
            });
        }

        // Получаем Project ID из app.json
        const projectId =
            Constants.expoConfig?.extra?.eas?.projectId ??
            Constants.easConfig?.projectId;

        if (!projectId) {
            throw new Error('Не найден Expo Project ID');
        }

        // Получаем уникальный push-токен
        const token = (
            await Notifications.getExpoPushTokenAsync({
                projectId,
            })
        ).data;

        console.log('Expo Push Token:', token);

        return token;
    } catch (error) {
        console.log('Ошибка регистрации push-уведомлений:', error);
        return null;
    }
}
