import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export default function Home({ navigation }: any) {
  return (
    <View style={{ flex: 1, backgroundColor: '#0B1220', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20 }}>
      <Text style={{ color: '#E5E7EB', fontSize: 22, fontWeight: '800' }}>KBO Monitor + 예금 AI</Text>

      <TouchableOpacity onPress={() => navigation.navigate('KboDashboard')} style={{ backgroundColor: '#34D399', padding: 12, borderRadius: 12, width: '100%' }}>
        <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center' }}>KBO 실시간 대시보드</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Chat')} style={{ backgroundColor: '#60A5FA', padding: 12, borderRadius: 12, width: '100%' }}>
        <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center' }}>LLM 채팅 상담</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Recommend')} style={{ borderColor: '#60A5FA', borderWidth: 1, padding: 12, borderRadius: 12, width: '100%' }}>
        <Text style={{ color: '#E5E7EB', textAlign: 'center' }}>필터/추천 보기</Text>
      </TouchableOpacity>
    </View>
  );
}
