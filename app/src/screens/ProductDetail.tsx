import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { api } from '../lib/api';

export default function ProductDetail({ route, navigation }: any) {
  const { product } = route.params;
  const [principal, setPrincipal] = useState('10000000');
  const [mode, setMode] = useState<'단리(만기일시지급)'|'월복리'>('단리(만기일시지급)');
  const [result, setResult] = useState<any>(null);

  const calc = async () => {
    const r = await api.calc({ productId: product.id, principal: Number(principal), mode });
    setResult(r.output);
  };

  return (
    <View style={{flex:1, padding:16, backgroundColor:'#0B1220'}}>
      <View style={{backgroundColor:'#111827', padding:12, borderRadius:12}}>
        <Text style={{color:'#E5E7EB', fontWeight:'700'}}>{product.bank} · {product.name}</Text>
        <Text style={{color:'#9CA3AF'}}>기본 {product.baseRate}% (최대 {product.maxRate}%) · {product.termMonths}개월</Text>
        <Text style={{color:'#9CA3AF'}}>조건: {product.conditions}</Text>
      </View>

      <View style={{marginTop:12, backgroundColor:'#111827', padding:12, borderRadius:12}}>
        <Text style={{color:'#E5E7EB', marginBottom:6}}>원금(원)</Text>
        <TextInput value={principal} onChangeText={setPrincipal} keyboardType="number-pad" style={{backgroundColor:'#1F2937', color:'#E5E7EB', padding:8, borderRadius:8}} />
        <View style={{flexDirection:'row', gap:8, marginTop:10}}>
          <TouchableOpacity onPress={()=>setMode('단리(만기일시지급)')} style={{padding:8, borderRadius:8, backgroundColor:mode==='단리(만기일시지급)'?'#60A5FA':'#1F2937'}}><Text style={{color:'#fff'}}>단리</Text></TouchableOpacity>
          <TouchableOpacity onPress={()=>setMode('월복리')} style={{padding:8, borderRadius:8, backgroundColor:mode==='월복리'?'#60A5FA':'#1F2937'}}><Text style={{color:'#fff'}}>월복리</Text></TouchableOpacity>
        </View>
        <TouchableOpacity onPress={calc} style={{marginTop:10, padding:10, borderRadius:10, backgroundColor:'#34D399'}}><Text style={{color:'#fff', textAlign:'center', fontWeight:'700'}}>만기 금액 계산</Text></TouchableOpacity>

        {result && (
          <View style={{marginTop:10}}>
            <Text style={{color:'#E5E7EB'}}>세전 이자: {Math.round(result.grossInterest).toLocaleString()}원</Text>
            <Text style={{color:'#E5E7EB'}}>세금: {Math.round(result.tax).toLocaleString()}원</Text>
            <Text style={{color:'#E5E7EB', fontWeight:'700'}}>세후 수령: {Math.round(result.net).toLocaleString()}원</Text>
          </View>
        )}
      </View>
    </View>
  );
}
