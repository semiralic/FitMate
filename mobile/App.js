import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/AuthContext';
import { colors } from './src/theme';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import PlansScreen from './src/screens/PlansScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ScanScreen from './src/screens/ScanScreen';
import ExercisesScreen from './src/screens/ExercisesScreen';
import ExerciseDetailScreen from './src/screens/ExerciseDetailScreen';
import GymMapScreen from './src/screens/GymMapScreen';
import MealsScreen from './src/screens/MealsScreen';
import WorkoutsScreen from './src/screens/WorkoutsScreen';
import LogWorkoutScreen from './src/screens/LogWorkoutScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const icons = { Početna: 'home', Vježbe: 'barbell', Treninzi: 'stats-chart', Obroci: 'restaurant', Profil: 'person' };

const headerStyle = {
  headerStyle: { backgroundColor: colors.bg },
  headerShadowVisible: false,
  headerTitleStyle: { fontWeight: '800', color: colors.ink },
  headerTintColor: colors.accent,
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerStyle,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Početna" component={HomeScreen} />
      <Tab.Screen name="Vježbe" component={ExercisesScreen} />
      <Tab.Screen name="Treninzi" component={WorkoutsScreen} />
      <Tab.Screen name="Obroci" component={MealsScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }
  return (
    <Stack.Navigator screenOptions={{ ...headerStyle, headerBackTitle: 'Nazad' }}>
      {user ? (
        <>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen name="Scan" component={ScanScreen} options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="Plans" component={PlansScreen} options={{ title: 'Članarine' }} />
          <Stack.Screen name="GymMap" component={GymMapScreen} options={{ title: 'Mapa teretane' }} />
          <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ title: 'Vježba' }} />
          <Stack.Screen name="LogWorkout" component={LogWorkoutScreen} options={{ title: 'Novi trening' }} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Root />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
