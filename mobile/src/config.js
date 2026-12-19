import Constants from 'expo-constants';

// 1) start-mobile.ps1 postavlja EXPO_PUBLIC_API_URL na IP računara (najpouzdanije).
// 2) Ako nije postavljen, uzima se IP sa kojeg Expo servira aplikaciju.
const host = Constants.expoConfig?.hostUri?.split(':')[0];
export const API_URL = process.env.EXPO_PUBLIC_API_URL || `http://${host || 'localhost'}:8000`;
