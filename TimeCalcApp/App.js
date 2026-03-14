import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View, ActivityIndicator } from 'react-native';

import CalculatorScreen from './src/screens/CalculatorScreen';
import ConverterScreen  from './src/screens/ConverterScreen';
import TimerScreen      from './src/screens/TimerScreen';
import HistoryScreen    from './src/screens/HistoryScreen';
import { colors } from './src/utils/theme';
import { initDatabase } from './src/database/db';

const Tab = createBottomTabNavigator();

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initDatabase()
      .then(() => setDbReady(true))
      .catch((e) => {
        console.error('DB init failed:', e);
        setDbReady(true);
      });
  }, []);

  if (!dbReady) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} size="large" />
        <Text style={{ color: colors.textMuted, fontFamily: 'monospace', marginTop: 12, letterSpacing: 2, fontSize: 11 }}>
          INITIALISING DB...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor={colors.bg} />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              borderTopWidth: 1,
              paddingBottom: 6,
              paddingTop: 6,
              height: 64,
            },
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: {
              fontFamily: 'monospace',
              fontSize: 9,
              letterSpacing: 1.5,
              marginTop: 2,
            },
          }}
        >
          <Tab.Screen
            name="Calc"
            component={CalculatorScreen}
            options={{
              tabBarLabel: 'CALC',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⊞</Text>,
            }}
          />
          <Tab.Screen
            name="Convert"
            component={ConverterScreen}
            options={{
              tabBarLabel: 'CONVERT',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⇄</Text>,
            }}
          />
          <Tab.Screen
            name="Timer"
            component={TimerScreen}
            options={{
              tabBarLabel: 'TIMER',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⏱</Text>,
            }}
          />
          <Tab.Screen
            name="History"
            component={HistoryScreen}
            options={{
              tabBarLabel: 'HISTORY',
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⊟</Text>,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
