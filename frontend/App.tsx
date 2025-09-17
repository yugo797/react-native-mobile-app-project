import React, { Component, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider } from './src/context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import AuthContext from './src/context/AuthContext';
import 'react-native-gesture-handler';
// screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ChangeFacultyDepartment from './src/screens/ChangeFaxDpt';
//import SubjectsScreen from './src/screens/SubjectsScreen';
import MaterialsScreen from './src/screens/MaterialsScreen';
import UploadMaterialScreen from './src/screens/UploadMaterialsScreen';
import MaterialDetailScreen from './src/screens/MaterialDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { nativeViewGestureHandlerProps } from 'react-native-gesture-handler/lib/typescript/handlers/NativeViewGestureHandler';
import { compatibilityFlags } from 'react-native-screens';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { user, loadingInitial } = useContext(AuthContext);

  if (loadingInitial) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Materials" component={MaterialsScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen
            name="ChangeFacultyDepartment"
            component={ChangeFacultyDepartment}
          />
          <Stack.Screen
            name="UploadMaterial"
            component={UploadMaterialScreen}
          />
          <Stack.Screen
            name="MaterialDetail"
            component={MaterialDetailScreen}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
/*
import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <NewAppScreen
        templateFileName="App.tsx"
        safeAreaInsets={safeAreaInsets}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
*/
