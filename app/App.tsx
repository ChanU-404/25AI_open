import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './src/screens/Home';
import Chat from './src/screens/Chat';
import Recommend from './src/screens/Recommend';
import ProductDetail from './src/screens/ProductDetail';
import KboDashboard from './src/screens/KboDashboard';
import KboGameDetail from './src/screens/KboGameDetail';

const Stack = createNativeStackNavigator();
const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: '#0B1220', card: '#111827', text: '#E5E7EB', primary: '#60A5FA' },
};

export default function App() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} options={{ title: 'KBO Monitor' }} />
        <Stack.Screen name="KboDashboard" component={KboDashboard} options={{ title: 'KBO 실시간 보드' }} />
        <Stack.Screen name="KboGameDetail" component={KboGameDetail} options={{ title: '경기 상세' }} />
        <Stack.Screen name="Chat" component={Chat} options={{ title: 'LLM 채팅 상담' }} />
        <Stack.Screen name="Recommend" component={Recommend} options={{ title: '맞춤 추천' }} />
        <Stack.Screen name="ProductDetail" component={ProductDetail} options={{ title: '상품 상세/계산' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
