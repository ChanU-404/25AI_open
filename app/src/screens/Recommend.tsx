import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, FlatList } from 'react-native';
import { api } from '../lib/api';

export default function Recommend({ navigation }: any) {
  const [termMonths, setTermMonths] = useState<'12'|'24'>('12');
  const [minBaseRate, setMinBaseRate] = useState('2.5');
  const [noCond, setNoCond] = useState(true);
  const [items, setItems] = useState<any[]>([]);

  const load = async () => {
    const res = await api.products({ termMonths:Number(termMonths), minBaseRate:Number(minBaseRate), requireNoConditions:noCond });
    setItems(res.items || []);
  };
  useEffect(()=>{ load(); }, [termMonths, minBaseRate, noCond]);

  const runLLM = async () => {
    const r = await api.recommend({ termMonths:Number(termMonths), minBaseRate:Number(minBaseRate), requireNoConditions:noCond });
    alert('LLM 추천(JSON):\n' + r.content);
  };

  return (
    <View style={{flex:1, padding:16, backgroundColor:'#0B1220'}}>
      <View style={{flexDirection:'row', gap:10, marginBottom:12}}>
        <TouchableOpacity onPress={()=>setTermMonths('12')} style={{padding:8, borderRadius:8, backgroundColor:termMonths==='12'?'#60A5FA':'#111827'}}><Text style={{color:'#fff'}}>12개월</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=>setTermMonths('24')} style={{padding:8, borderRadius:8, backgroundColor:termMonths==='24'?'#60A5FA':'#111827'}}><Text style={{color:'#fff'}}>24개월</Text></TouchableOpacity>
        <Text style={{color:'#9CA3AF', alignSelf:'center'}}>최소금리</Text>
        <TextInput value={minBaseRate} onChangeText={setMinBaseRate} keyboardType="decimal-pad" style={{width:70, backgroundColor:'#111827', color:'#E5E7EB', paddingHorizontal:8, borderRadius:8}} />
        <Text style={{color:'#9CA3AF', alignSelf:'center'}}>조건없음</Text>
        <Switch value={noCond} onValueChange={setNoCond} />
        <TouchableOpacity onPress={runLLM} style={{padding:8, borderRadius:8, backgroundColor:'#34D399'}}><Text style={{color:'#fff'}}>LLM추천</Text></TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it)=>it.id}
        renderItem={({item})=>(
          <TouchableOpacity onPress={()=>navigation.navigate('ProductDetail', {product:item})} style={{backgroundColor:'#111827', padding:12, borderRadius:12, marginBottom:10}}>
            <Text style={{color:'#E5E7EB', fontWeight:'700'}}>{item.bank} · {item.name}</Text>
            <Text style={{color:'#9CA3AF'}}>기본 {item.baseRate}% (최대 {item.maxRate}%) · {item.termMonths}개월</Text>
            <Text style={{color:'#9CA3AF'}}>조건: {item.conditions}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
