import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { masters, orderedMasterIds } from '../data/catalog';
import { filterLibrary, library } from '../lib/library';
import { glass, Icon, serif } from './art';

export function Shelf({ preview = false, navigate }) {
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
      <View style={s.heading}>
        <Text accessibilityRole="header" style={s.title}>
          {preview ? '新入馆藏' : '文献阁'}
        </Text>
        {preview ? (
          <Pressable accessibilityRole="button" style={s.more} onPress={() => navigate('/library')}>
            <Text style={s.gold}>全部 {library.length} 条</Text>
            <Icon name="arrow" size={18} />
          </Pressable>
        ) : (
          <Text style={s.caption}>本次增录 {library.filter((item) => item.added).length} 条</Text>
        )}
      </View>
      {!preview && (
        <>
          <Text style={s.caption}>按学脉或关键词查找。题录和摘要供查阅，不能代替全文或临床判断。</Text>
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
          <View style={s.filters}>
            {['', ...orderedMasterIds].map((id) => (
              <Pressable
                key={id}
                accessibilityRole="button"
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
        </>
      )}
      <View style={s.list}>
        {items.map((item) => (
          <Pressable
            key={item.url}
            accessibilityRole="link"
            onPress={() => Linking.openURL(item.url)}
            style={({ pressed, hovered }) => [s.item, (pressed || hovered) && s.hover]}
          >
            <View style={s.copy}>
              <Text style={s.gold}>
                {item.name}　·　{item.kind}
              </Text>
              <Text style={s.name}>{item.title}</Text>
              {!!item.citation && <Text style={s.caption}>{item.citation}</Text>}
              {!preview && <Text style={s.note}>{item.note}</Text>}
              {!preview && !!item.doi && <Text style={s.caption}>DOI {item.doi}</Text>}
            </View>
            <Icon name="open" size={18} />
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
  caption: { fontSize: 14, lineHeight: 22, color: '#bed2ca' },
  inputWrap: {
    ...row,
    ...glass,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#718a80',
    backgroundColor: 'rgba(12,38,37,.86)',
  },
  input: { flex: 1, color: '#fff5dd', fontSize: 16, height: 52 },
  filters: { ...row, maxWidth: 490 },
  filter: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: '#234342',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  selected: { backgroundColor: '#f4d29a' },
  label: { fontSize: 14, color: '#fbedd6' },
  dark: { color: '#182c25', fontWeight: '700' },
  list: {
    ...glass,
    overflow: 'hidden',
    backgroundColor: 'rgba(15,39,38,.86)',
    borderColor: '#51655d',
    borderRadius: 23,
    borderWidth: 1,
  },
  item: { ...row, padding: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#526357' },
  hover: { backgroundColor: 'rgba(248,223,165,.09)' },
  copy: { gap: 6, flex: 1 },
  name: { color: '#fff1d8', fontSize: 18, lineHeight: 27, fontWeight: '700', fontFamily: serif },
  note: { color: '#e8e8d6', fontSize: 15, lineHeight: 24 },
  empty: { padding: 22, alignItems: 'center' },
});
