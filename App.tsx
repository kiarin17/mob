import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/LoginScreen';
import WaiterScreen from './src/screens/WaiterScreen';
import CookScreen from './src/screens/CookScreen';
import OrderScreen from './src/screens/OrderScreen';

import { RootStackParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="Login"
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                />

                <Stack.Screen
                    name="Waiter"
                    component={WaiterScreen}
                />

                <Stack.Screen
                    name="Cook"
                    component={CookScreen}
                />

                <Stack.Screen
                    name="Order"
                    component={OrderScreen}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}