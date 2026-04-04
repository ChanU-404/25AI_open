import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { api } from '../lib/api';

export default function KboGameDetail({ route }: any) {
  const gameId = route?.params?.gameId as string;
  const [game, setGame] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [mode, setMode] = useState<'sse+polling' | 'polling-only'>('polling-only');

  const streamUrl = useMemo(() => api.kboStreamUrl(gameId), [gameId]);

  const load = async () => {
    const res = await api.kboGameDetail(gameId);
    setGame(res.game);
    setDetail(res.detail);
  };

  useEffect(() => {
    let timer: any;
    let es: any;

    const start = async () => {
      await load();

      if (typeof (globalThis as any).EventSource === 'function') {
        setMode('sse+polling');
        es = new (globalThis as any).EventSource(streamUrl);
        es.onmessage = () => load();
      }

      timer = setInterval(load, 10000);
    };

    start();

    return () => {
      if (timer) clearInterval(timer);
      if (es && es.close) es.close();
    };
  }, [gameId, streamUrl]);

  if (!game) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B1220', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#9CA3AF' }}>경기 정보를 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0B1220', padding: 16 }}>
      <Text style={{ color: '#E5E7EB', fontSize: 22, fontWeight: '800' }}>
        {game.awayTeam} {game.awayScore} : {game.homeScore} {game.homeTeam}
      </Text>
      <Text style={{ color: '#9CA3AF', marginTop: 6 }}>
        {game.status} · {game.stadium} · 실시간 모드: {mode}
      </Text>

      <Text style={{ color: '#E5E7EB', marginTop: 16, marginBottom: 8, fontWeight: '700' }}>라인스코어</Text>
      {(detail?.lineScore || []).map((row: any) => (
        <Text key={row.inning} style={{ color: '#E5E7EB', marginBottom: 2 }}>
          {row.inning}회 - 원정 {row.away} : 홈 {row.home}
        </Text>
      ))}

      <Text style={{ color: '#E5E7EB', marginTop: 16, marginBottom: 8, fontWeight: '700' }}>이벤트 타임라인</Text>
      {(detail?.events || []).map((ev: any) => (
        <View key={ev.sequenceNo} style={{ backgroundColor: '#111827', borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <Text style={{ color: '#E5E7EB', fontWeight: '700' }}>#{ev.sequenceNo} {ev.inningNumber}회 {ev.inningHalf === 'top' ? '초' : '말'}</Text>
          <Text style={{ color: '#9CA3AF', marginTop: 3 }}>{ev.text}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
