import Constants from 'expo-constants';

// Automatically detect the computer's current Wi-Fi/hotspot IP from Expo Go
const hostUri =
  Constants.expoConfig?.hostUri ||
  Constants.manifest2?.extra?.expoGo?.debuggerHost;
const localHost = hostUri ? hostUri.split(':')[0] : '10.90.182.115';

// Backend API base URL.
// Before building the final production APK, replace with your Render HTTPS URL.
export const API_BASE_URL = `http://${localHost}:5000/api`;
