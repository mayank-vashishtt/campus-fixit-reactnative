import React, { useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, AuthContext } from './src/context/AuthContext';
import { ActivityIndicator, View } from 'react-native';

// Screens
import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';
// Student Screens
import HomeScreen from './src/screens/Student/HomeScreen';
import CreateIssueScreen from './src/screens/Student/CreateIssueScreen';
import IssueDetailScreen from './src/screens/Common/IssueDetailScreen';
// Admin Screens
import AdminDashboard from './src/screens/Admin/AdminDashboard';

const Stack = createNativeStackNavigator();

const AppNav = () => {
  const { isLoading, userToken, user } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size={'large'} color="#4F46E5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {userToken !== null ? (
            // Auth Stack
             user?.role === 'admin' ? (
                // Admin Routes
                <Stack.Group>
                    <Stack.Screen name="AdminDashboard" component={AdminDashboard} options={{ title: 'Admin Dashboard' }} />
                </Stack.Group>
             ) : (
                // Student Routes
                <Stack.Group>
                    <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
                    <Stack.Screen name="CreateIssue" component={CreateIssueScreen} options={{ title: 'Raise New Issue' }} />
                    <Stack.Screen name="IssueDetail" component={IssueDetailScreen} options={{ title: 'Issue Details' }} />
                </Stack.Group>
             )
        ) : (
          // Public Stack
          <Stack.Group screenOptions={{headerShown: false}}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <AppNav />
    </AuthProvider>
  );
}
