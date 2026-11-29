import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, NotoSerif_400Regular, NotoSerif_700Bold, } from '@expo-google-fonts/noto-serif';
import { AuthProvider, AuthContext } from './src/context/AuthContext';
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterStep1Screen from './src/screens/RegisterStep1Screen';
import RegisterStep2Screen from './src/screens/RegisterStep2Screen';
import LegalScreen from './src/screens/LegalScreen';
import HomeScreen from './src/screens/HomeScreen';
import MapScreen from './src/screens/MapScreen';
import GuardiansScreen from './src/screens/GuardiansScreen';
import MoreScreen from './src/screens/MoreScreen';
import EvidenceCameraScreen from './src/screens/EvidenceCameraScreen';
import FakeCallScreen from './src/screens/FakeCallScreen';
import HelplinesScreen from './src/screens/HelplinesScreen';
import WellnessHubScreen from './src/screens/WellnessHubScreen';
import CurrentAffairsScreen from './src/screens/CurrentAffairsScreen';
import ArticleDetailScreen from './src/screens/ArticleDetailScreen';
import AlertHistoryScreen from './src/screens/AlertHistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SOSCountdownScreen from './src/screens/SOSCountdownScreen';
import SOSSentScreen from './src/screens/SOSSentScreen';
import { COLORS, FONTS } from './src/utils/theme';
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
// Bottom tab navigator with Home, Map, Guardians, and More
function MainTabs() {
    return (<Tab.Navigator id="MainTabs" screenOptions={({ route }) => ({
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMuted,
            tabBarStyle: { backgroundColor: COLORS.white, height: 62, paddingBottom: 8 },
            headerStyle: { backgroundColor: COLORS.background },
            headerTintColor: COLORS.text,
            headerTitleStyle: { fontFamily: FONTS.bold },
            tabBarIcon: ({ color, size }) => {
                const icons = {
                    Home: 'shield',
                    Map: 'map',
                    Guardians: 'people',
                    More: 'grid',
                };
                return <Ionicons name={icons[route.name]} size={size} color={color}/>;
            },
        })}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false }}/>
      <Tab.Screen name="Map" component={MapScreen} options={{ title: 'Safe Map' }}/>
      <Tab.Screen name="Guardians" component={GuardiansScreen} options={{ title: 'Guardian Network' }}/>
      <Tab.Screen name="More" component={MoreScreen} options={{ title: 'More Tools' }}/>
    </Tab.Navigator>);
}
// Chooses between Auth, Onboarding Step 2, or Main App based on user state
function RootNavigator() {
    const { user, loading } = useContext(AuthContext);
    if (loading) {
        return <SplashScreen />;
    }
    return (<Stack.Navigator id="RootStack" screenOptions={{
            headerStyle: { backgroundColor: COLORS.background },
            headerTintColor: COLORS.text,
            headerTitleStyle: { fontFamily: FONTS.bold },
        }}>
      {!user ? (<>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="Register1" component={RegisterStep1Screen} options={{ headerShown: false }}/>
          <Stack.Screen name="RegisterStep1" component={RegisterStep1Screen} options={{ headerShown: false }}/>
          <Stack.Screen name="Register2" component={RegisterStep2Screen} options={{ headerShown: false }}/>
          <Stack.Screen name="Legal" component={LegalScreen} options={{ title: 'Terms & Privacy' }}/>
        </>) : !user.onboardingDone ? (<Stack.Screen name="RegisterStep2" component={RegisterStep2Screen} options={{ headerShown: false }}/>) : (<>
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }}/>
          <Stack.Screen name="SOSCountdown" component={SOSCountdownScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="SOSSent" component={SOSSentScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="EvidenceCamera" component={EvidenceCameraScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="FakeCall" component={FakeCallScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="Helplines" component={HelplinesScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="WellnessHub" component={WellnessHubScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="CurrentAffairs" component={CurrentAffairsScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="ArticleDetail" component={ArticleDetailScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="AlertHistory" component={AlertHistoryScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="Legal" component={LegalScreen} options={{ title: 'Terms & Privacy' }}/>
        </>)}
    </Stack.Navigator>);
}
// Root component loading Noto Serif fonts and wrapping the app in AuthProvider
export default function App() {
    const [fontsLoaded] = useFonts({
        NotoSerif_400Regular,
        NotoSerif_700Bold,
    });
    if (!fontsLoaded) {
        return <SplashScreen />;
    }
    return (<AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>);
}
