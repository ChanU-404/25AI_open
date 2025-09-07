import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { api } from '../lib/api';

type Msg = { role:'user'|'assistant'; content:string };

export default function Chat() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { role:'assistant', content:'안녕하세요! 예금 조건을 적어주세요. (예: "12개월, 조건없음, 2.5% 이상")' }
  ]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!q.trim() || loading) return;
    const userMsg: Msg = { role:'user', content:q.trim() };
    setMsgs((m)=>[...m, userMsg]);
    setQ(''); setLoading(true);
    try {
      const r = await api.ask(userMsg.content);
      const a: Msg = { role:'assistant', content: r.answer || '(응답없음)' };
      setMsgs((m)=>[...m, a]);
    } catch (e:any) {
      setMsgs((m)=>[...m, { role:'assistant', content: `에러: ${e.message}` }]);
    } finally { setLoading(false); }
  };

  const Item = ({item}:{item:Msg}) => (
    <View style={{alignSelf:item.role==='user'?'flex-end':'flex-start', maxWidth:'85%', backgroundColor:item.role==='user'?'#2563EB':'#111827', marginVertical:6, padding:10, borderRadius:10}}>
      <Text style={{color:'#fff', lineHeight:20}}>{item.content}</Text>
    </View>
  );

  return (
    <View style={{flex:1, padding:16, backgroundColor:'#0B1220'}}>
      <FlatList data={msgs} renderItem={Item} keyExtractor={(_,i)=>String(i)} />
      <View style={{flexDirection:'row', gap:8, marginTop:8}}>
        <TextInput value={q} onChangeText={setQ} placeholder="질문 입력" placeholderTextColor="#9CA3AF"
          style={{flex:1, backgroundColor:'#1F2937', color:'#E5E7EB', padding:10, borderRadius:10}} />
        <TouchableOpacity onPress={send} style={{backgroundColor:'#60A5FA', paddingHorizontal:14, borderRadius:10, justifyContent:'center'}}>
          <Text style={{color:'#fff', fontWeight:'700'}}>{loading?'전송중':'전송'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
