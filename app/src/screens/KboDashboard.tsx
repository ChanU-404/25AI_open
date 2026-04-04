import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { api } from '../lib/api';

type Game = {
  id: string;
  awayTeam: string;
  homeTeam: string;
  awayScore: number;
  homeScore: number;
  status: 'scheduled' | 'live' | 'final' | 'cancelled';
  inningHalf?: 'top' | 'bottom';
  inningNumber?: number;
  topEvent?: string;
};

const statusLabel: Record<Game['status'], string> = {
  scheduled: '예정',
  live: '진행중',
  final: '종료',
  cancelled: '취소',
};

export default function KboDashboard() {
  const [loading, setLoading] = useState(true);
  const [games, setGames] = useState<Game[]>([]);
  const [asOf, setAsOf] = useState('');
  const [category, setCategory] = useState<'avg' | 'hr' | 'era'>('avg');
  const [leaders, setLeaders] = useState<any[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const [g, l] = await Promise.all([api.kboToday(), api.kboLeaders(category)]);
      setGames(g.items || []);
      setAsOf(g.asOf || '');
      setLeaders(l.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [category]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B1220', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#60A5FA" />
        <Text style={{ color: '#9CA3AF', marginTop: 8 }}>KBO 데이터 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0B1220', padding: 16 }}>
      <Text style={{ color: '#E5E7EB', fontWeight: '800', fontSize: 20 }}>KBO 실시간 보드</Text>
      <Text style={{ color: '#9CA3AF', marginTop: 4 }}>기준 시각: {asOf}</Text>

      <Text style={{ color: '#E5E7EB', marginTop: 16, marginBottom: 8, fontWeight: '700' }}>오늘 경기</Text>
      <FlatList
        data={games}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ backgroundColor: '#111827', borderRadius: 12, padding: 12, marginBottom: 10 }}>
            <Text style={{ color: '#E5E7EB', fontWeight: '700' }}>
              {item.awayTeam} {item.awayScore} : {item.homeScore} {item.homeTeam}
            </Text>
            <Text style={{ color: item.status === 'live' ? '#34D399' : '#9CA3AF' }}>
              {statusLabel[item.status]}
              {item.status === 'live' && item.inningNumber ? ` · ${item.inningNumber}회${item.inningHalf === 'top' ? '초' : '말'}` : ''}
            </Text>
            {!!item.topEvent && <Text style={{ color: '#9CA3AF', marginTop: 4 }}>{item.topEvent}</Text>}
          </View>
        )}
      />

      <Text style={{ color: '#E5E7EB', marginTop: 8, marginBottom: 8, fontWeight: '700' }}>리더보드</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
        {(['avg', 'hr', 'era'] as const).map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setCategory(c)}
            style={{
              backgroundColor: category === c ? '#60A5FA' : '#111827',
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: '#fff' }}>{c.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {leaders.map((row) => (
        <Text key={`${row.rank}-${row.player}`} style={{ color: '#E5E7EB', marginBottom: 4 }}>
          {row.rank}위 {row.player} ({row.team}) - {row.value}
        </Text>
      ))}
    </View>
  );
}
