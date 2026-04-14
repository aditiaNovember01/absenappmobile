import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/HomeScreen';
import RegisterPegawaiScreen from '../screens/RegisterPegawaiScreen';

import DataPegawaiScreen from '../screens/DataPegawaiScreen';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home';
          if (route.name === 'Beranda') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Registrasi') {
            iconName = focused ? 'person-add' : 'person-add-outline';
          } else if (route.name === 'Pegawai') {
            iconName = focused ? 'people' : 'people-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
          elevation: 10,
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowRadius: 10
        },
        headerStyle: {
          backgroundColor: '#ffffff',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#f1f5f9'
        },
        headerTintColor: '#0f172a',
        headerTitleStyle: {
          fontWeight: 'bold',
        }
      })}
    >
      <Tab.Screen name="Beranda" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Pegawai" component={DataPegawaiScreen} options={{ title: 'Data Pegawai' }} />
      <Tab.Screen name="Registrasi" component={RegisterPegawaiScreen} options={{ title: 'Registrasi Pegawai' }} />
    </Tab.Navigator>
  );
}
