import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export default function Home({ navigation }: any) {
  return (
    <View style={{flex:1, backgroundColor:'#0B1220', alignItems:'center', justifyContent:'center', gap:12}}>
      <Text style={{color:'#E5E7EB', fontSize:22, fontWeight:'800'}}>예금 AI 어드바이저</Text>
      <TouchableOpacity onPress={()=>navigation.navigate('Chat')} style={{backgroundColor:'#60A5FA', padding:12, borderRadius:12}}>
        <Text style={{color:'#fff', fontWeight:'700'}}>LLM 채팅 상담</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={()=>navigation.navigate('Recommend')} style={{borderColor:'#60A5FA', borderWidth:1, padding:12, borderRadius:12}}>
        <Text style={{color:'#E5E7EB'}}>필터/추천 보기</Text>
      </TouchableOpacity>
    </View>
  );
}
