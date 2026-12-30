import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { masters, orderedMasterIds } from '../data/catalog';
import { filterLibrary, library } from '../lib/library';
import { ChapterHeader } from './Mural';
import { ChapterRule } from './Ornaments';
import { glass, Icon, serif } from './art';

export function Shelf({ preview = false, navigate }) {
  const { width } = useWindowDimensions();
  const columns = width < 940 ? 1 : preview ? 3 : 2;
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');
  const items = preview
    ? orderedMasterIds.map((id) => library.find((item) => item.masterId === id))
    : filterLibrary(selected, query);
  const reset = () => {
    setSelected('');
    setQuery('');
  };
  return (
    <View style={s.stack}>
      {preview ? (
        <View style={s.heading}>
          <Text accessibilityRole="header" role="heading" aria-level={2} style={s.title}>
            新入馆藏
          </Text>
          <ChapterRule />
          <Pressable accessibilityRole="button" style={s.more} onPress={() => navigate('/library')}>
            <Text style={s.gold}>全部 {library.length} 条</Text>
            <Icon name="arrow" size={18} />
          </Pressable>
        </View>
      ) : (
        <>
          <ChapterHeader
            seal="藏"
            eyebrow={'三家文献 · 本次增录 ' + library.filter((item) => item.added).length + ' 条'}
            title="文献阁"
            description="按学脉或关键词查找。题录和摘要供查阅，不能代替全文或临床判断。"
          />
          <View style={s.inputWrap}>
            <Icon name="search" />
            <TextInput
              accessibilityLabel="检索馆藏"
              style={s.input}
              value={query}
              onChangeText={setQuery}
              placeholderTextColor="#b9c9bf"
              placeholder="题名、病门、作者、年份或 DOI"
              returnKeyType="search"
            />
            {!!query && (
              <Pressable accessibilityRole="button" style={s.more} onPress={() => setQuery('')}>
                <Text style={s.gold}>清除</Text>
              </Pressable>
            )}
          </View>
          <View style={s.toolbar}>
            <View style={s.filters}>
              {['', ...orderedMasterIds].map((id) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  aria-pressed={selected === id}
                  accessibilityState={{ selected: selected === id }}
                  style={[s.filter, selected === id && s.selected]}
                  onPress={() => setSelected(id)}
                >
                  <Text style={[s.label, selected === id && s.dark]}>{id ? masters[id].name : '全部'}</Text>
                </Pressable>
              ))}
            </View>
            <Text accessibilityLiveRegion="polite" style={s.caption}>
              共 {items.length} 条
            </Text>
          </View>
        </>
      )}
      <View style={[s.list, columns > 1 && s.grid]}>
        {items.map((item, index) => (
          <Pressable
            key={item.url}
            accessibilityRole="link"
            onPress={() => Linking.openURL(item.url)}
            style={({ pressed, hovered }) => [
              s.item,
              columns > 1 && { width: columns === 3 ? '32.4%' : '49.3%' },
              (pressed || hovered) && s.hover,
            ]}
          >
            <View style={s.copy}>
              <View style={s.meta}>
                <Text style={s.ordinal}>{String(index + 1).padStart(2, '0')}</Text>
                <Text style={[s.gold, { flexShrink: 1 }]}>
                  {item.name}　·　{item.kind}
                </Text>
                <View style={{ marginLeft: 'auto' }}>
                  <Icon name="open" size={18} />
                </View>
              </View>
              <Text style={s.name}>{item.title}</Text>
              {!!item.citation && <Text style={s.caption}>{item.citation}</Text>}
              {!preview && <Text style={s.note}>{item.note}</Text>}
              {!preview && !!item.doi && <Text style={s.caption}>DOI {item.doi}</Text>}
            </View>
          </Pressable>
        ))}
        {!items.length && (
          <View style={s.empty}>
            <Text style={s.note}>未找到匹配的馆藏，试试其他关键词。</Text>
            <Pressable accessibilityRole="button" style={s.more} onPress={reset}>
              <Text style={s.gold}>重置筛选</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const row = { flexDirection: 'row', alignItems: 'center', gap: 8 };
const s = StyleSheet.create({
  stack: { gap: 14 },
  heading: { ...row, justifyContent: 'space-between' },
  title: { color: '#fff1d4', fontSize: 27, fontFamily: serif, fontWeight: '700', letterSpacing: 3 },
  more: { ...row, minHeight: 44 },
  gold: { color: '#f6d198', fontSize: 14, fontWeight: '500' },
  caption: { fontSize: 14, lineHeight: 22, color: '#e1e9df' },
  inputWrap: {
    ...row,
    ...glass,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#718a80',
    backgroundColor: 'rgba(5,30,31,.51)',
  },
  input: { flex: 1, color: '#fff5dd', fontSize: 16, height: 52 },
  toolbar: { ...row, flexWrap: 'wrap', justifyContent: 'space-between' },
  filters: { ...row, width: '100%', maxWidth: 490 },
  filter: {
    flex: 1,
    borderRadius: 25,
    ...glass,
    borderWidth: 1,
    borderColor: '#f5e8c556',
    backgroundColor: '#0d33347a',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  selected: { backgroundColor: '#f4d29a' },
  label: { fontSize: 14, color: '#fbedd6' },
  dark: { color: '#182c25', fontWeight: '700' },
  list: { gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '1.3%' },
  meta: { ...row, marginBottom: 3 },
  ordinal: {
    fontFamily: serif,
    color: '#ffdda3',
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: '#ffdda34b',
    fontSize: 14,
  },
  item: {
    ...glass,
    padding: 19,
    borderWidth: 1,
    borderColor: '#fff5d54d',
    borderRadius: 21,
    backgroundColor: 'rgba(5,29,31,.49)',
  },
  hover: { backgroundColor: 'rgba(16,52,47,.63)', borderColor: '#ffe7bb99' },
  copy: { gap: 7 },
  name: { color: '#fff1d8', fontSize: 18, lineHeight: 27, fontWeight: '700', fontFamily: serif },
  note: { color: '#e8e8d6', fontSize: 15, lineHeight: 24 },
  empty: {
    ...glass,
    width: '100%',
    borderRadius: 22,
    backgroundColor: '#071f207a',
    padding: 22,
    alignItems: 'center',
  },
});
