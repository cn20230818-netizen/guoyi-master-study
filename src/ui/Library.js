import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { masters, orderedMasterIds } from '../data/catalog';
import { filterLibrary, library } from '../lib/library';
import { ChapterHeader } from './Mural';
import { ChapterRule, Lotus } from './Ornaments';
import { Icon, serif } from './art';
import { Surface } from './Transparency';
import { ReferenceActions, StorageNotice, useReading } from './Reading';

function Record({ item, index, preview, columns }) {
  const width = columns === 3 ? '33.333%' : columns === 2 ? '50%' : '100%';
  return (
    <View style={[s.entry, { width }, index >= columns && s.rule, columns === 1 && s.narrow]}>
      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(item.url)}
        style={({ pressed, hovered }) => [s.copy, (pressed || hovered) && s.hover]}
      >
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
      </Pressable>
      <ReferenceActions item={item} inlineNotice={preview} />
    </View>
  );
}

export function Shelf({ preview = false, navigate }) {
  const { width } = useWindowDimensions();
  const columns = width < 940 ? 1 : preview ? 3 : 2;
  const { bookmarks } = useReading();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const items = preview
    ? orderedMasterIds.map((id) => library.find((item) => item.masterId === id))
    : filterLibrary(selected, query).filter((item) => !savedOnly || bookmarks.includes(item.url));
  if (savedOnly) items.sort((a, b) => bookmarks.indexOf(a.url) - bookmarks.indexOf(b.url));

  const reset = () => {
    setSelected('');
    setQuery('');
    setSavedOnly(false);
  };
  const noBookmarks = savedOnly && bookmarks.length === 0;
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
          <Surface style={s.inputWrap} radius={29}>
            <Icon name="search" />
            <TextInput
              accessibilityLabel="检索馆藏"
              style={s.input}
              value={query}
              onChangeText={setQuery}
              placeholderTextColor="#e0e7db"
              placeholder="题名、病门、作者、年份或 DOI"
              returnKeyType="search"
            />
            {!!query && (
              <Pressable accessibilityRole="button" style={s.more} onPress={() => setQuery('')}>
                <Text style={s.gold}>清除</Text>
              </Pressable>
            )}
          </Surface>
          <View style={s.toolbar}>
            <View style={s.filters}>
              {['', ...orderedMasterIds].map((id) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  aria-pressed={selected === id}
                  accessibilityState={{ selected: selected === id }}
                  style={s.filter}
                  onPress={() => setSelected(id)}
                >
                  <Text style={[s.label, selected === id && s.chosen]}>{id ? masters[id].name : '全部'}</Text>
                  {selected === id && <View style={s.mark} />}
                </Pressable>
              ))}
            </View>
            <View style={[s.counts, width < 800 && s.mobileCounts]}>
              <Text accessibilityLiveRegion="polite" style={s.caption}>
                共 {items.length} 条
              </Text>
              <Pressable
                accessibilityRole="button"
                aria-pressed={savedOnly}
                accessibilityState={{ selected: savedOnly }}
                onPress={() => setSavedOnly(!savedOnly)}
                style={s.more}
              >
                <Icon name="bookmark" size={17} filled={savedOnly} color="#ffdc9d" />
                <Text style={s.gold}>{savedOnly ? '显示全部馆藏' : '我的收藏 · ' + bookmarks.length}</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
      {!preview && <StorageNotice />}
      <Surface style={s.list}>
        {items.map((item, index) => (
          <Record key={item.url} item={item} index={index} columns={columns} preview={preview} />
        ))}
        {!items.length && (
          <View style={s.empty}>
            <Lotus size={44} />
            <Text style={s.note}>
              {noBookmarks
                ? '还没有收藏。点文献下方的「收藏」，便能在这里重读。'
                : '未找到匹配的馆藏，试试其他关键词。'}
            </Text>
            <Pressable accessibilityRole="button" style={s.more} onPress={reset}>
              <Text style={s.gold}>{noBookmarks ? '浏览全部馆藏' : '重置筛选'}</Text>
              <Icon name="arrow" size={16} />
            </Pressable>
          </View>
        )}
      </Surface>
    </View>
  );
}

const row = { flexDirection: 'row', alignItems: 'center', gap: 8 };
const s = StyleSheet.create({
  stack: { gap: 16 },
  heading: { ...row, justifyContent: 'space-between' },
  title: { color: '#fff1d4', fontSize: 27, fontFamily: serif, fontWeight: '700', letterSpacing: 3 },
  more: { ...row, minHeight: 44, minWidth: 44, justifyContent: 'center', borderRadius: 18 },
  gold: { color: '#ffdda5', fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 14, lineHeight: 22, color: '#eaf1e8' },
  inputWrap: {
    ...row,
    paddingHorizontal: 19,
    borderRadius: 29,
    overflow: 'hidden',
  },
  input: { flex: 1, minWidth: 0, color: '#fff5dd', fontSize: 16, height: 54 },
  toolbar: {
    ...row,
    columnGap: 16,
    rowGap: 1,
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginVertical: -5,
  },
  counts: { ...row, gap: 24, justifyContent: 'space-between', paddingHorizontal: 6 },
  mobileCounts: { width: '100%' },
  filters: { ...row, gap: 0, width: '100%', maxWidth: 425 },
  filter: { flex: 1, borderRadius: 25, alignItems: 'center', justifyContent: 'center', minHeight: 46 },
  label: { fontSize: 16, color: '#fff1d9', fontWeight: '600', fontFamily: serif },
  chosen: { color: '#ffda8b', fontWeight: '800' },
  mark: {
    position: 'absolute',
    bottom: 2,
    width: 25,
    height: 3,
    borderRadius: 4,
    backgroundColor: '#ffd799',
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 28,
    overflow: 'hidden',
  },
  entry: { paddingTop: 20, paddingBottom: 10, paddingHorizontal: 21, gap: 5 },
  narrow: { paddingHorizontal: 12 },
  rule: { borderTopWidth: 1, borderTopColor: '#fff0bd38' },
  meta: { ...row, marginBottom: 3 },
  ordinal: {
    fontFamily: serif,
    color: '#ffdda3',
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: '#ffdda34b',
    fontSize: 14,
  },
  copy: { gap: 7, borderRadius: 10 },
  hover: { backgroundColor: '#fff3ca0b' },
  name: { color: '#fff4dd', fontSize: 19, lineHeight: 29, fontWeight: '700', fontFamily: serif },
  note: { color: '#f2f2e3', fontSize: 15, lineHeight: 25 },
  empty: { width: '100%', padding: 28, alignItems: 'center', gap: 12 },
});
