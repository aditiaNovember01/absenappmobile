import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { StatusBar } from 'react-native';
import MainTabNavigator from './src/navigation/MainTabNavigator';
import CameraScreen from './src/screens/CameraScreen';
import SuccessScreen from './src/screens/SuccessScreen';
import FaceLivenessScreen from './src/screens/FaceLivenessScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#0f172a' },
          ...TransitionPresets.SlideFromRightIOS
        }}
      >
        <Stack.Screen name="Main" component={MainTabNavigator} />
        <Stack.Screen name="Camera" component={CameraScreen} />
        <Stack.Screen name="Success" component={SuccessScreen} />
        <Stack.Screen name="FaceLiveness" component={FaceLivenessScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
