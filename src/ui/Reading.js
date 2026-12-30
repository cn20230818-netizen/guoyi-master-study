import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatReference, readBookmarks, toggleBookmark } from '../lib/reading';
import { Icon } from './art';

const key = 'guoyi.library.bookmarks.v1';
const web = Platform.OS === 'web';
const Clipboard = web ? null : require('expo-clipboard');
const Reading = createContext(null);
export const useReading = () => useContext(Reading);

export function ReadingProvider({ children }) {
  const [bookmarks, setBookmarks] = useState(null);
  const [temporary, setTemporary] = useState(false);
  const [changed, setChanged] = useState(null);
  const pending = useRef(Promise.resolve());
  const current = useRef(null);

  useEffect(() => {
    let alive = true;
    function load(raw) {
      if (!alive) return;
      current.current = readBookmarks(raw);
      setBookmarks(current.current);
    }
    function sync(event) {
      if (event.key === key || event.key === null) load(event.newValue);
    }
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (current.current === null) load(raw);
      })
      .catch(() => {
        if (!alive) return;
        setTemporary(true);
        load(null);
      });
    if (web) window.addEventListener('storage', sync);
    return () => {
      alive = false;
      if (web) window.removeEventListener('storage', sync);
    };
  }, []);

  function toggle(url) {
    if (!current.current) return;
    const next = toggleBookmark(current.current, url);
    setChanged(url);
    current.current = next;
    setBookmarks(next);
    // Serialize rapid taps so a slow write cannot bring back a removed paper.
    pending.current = pending.current
      .then(() =>
        next.length ? AsyncStorage.setItem(key, JSON.stringify(next)) : AsyncStorage.removeItem(key),
      )
      .then(() => setTemporary(false))
      .catch(() => setTemporary(true));
  }

  return (
    <Reading.Provider value={{ bookmarks: bookmarks || [], ready: !!bookmarks, temporary, changed, toggle }}>
      {children}
    </Reading.Provider>
  );
}

export function StorageNotice() {
  const { temporary } = useReading();
  if (!temporary) return null;
  return (
    <Text accessibilityRole="alert" style={s.label}>
      无法保存收藏更改。本次浏览仍可操作，重新打开时可能恢复原来的收藏。
    </Text>
  );
}

export function ReferenceActions({ item, inlineNotice = true }) {
  const { bookmarks, ready, changed, toggle } = useReading();
  const saved = bookmarks.includes(item.url);
  const bookmarkCaption = saved ? '已收藏' : '收藏';
  const [status, setStatus] = useState('');
  const citation = formatReference(item);

  useEffect(() => {
    if (status !== 'copied') return;
    const timeout = setTimeout(() => setStatus(''), 2100);
    return () => clearTimeout(timeout);
  }, [status]);

  const copy = async () => {
    if (status === 'manual') {
      setStatus('');
      return;
    }
    try {
      const success = web
        ? await navigator.clipboard.writeText(citation).then(() => true)
        : await Clipboard.setStringAsync(citation);
      setStatus(success ? 'copied' : 'manual');
    } catch {
      setStatus('manual');
    }
  };
  const caption = status === 'manual' ? '收起题录' : status === 'copied' ? '已复制' : '复制题录';

  return (
    <View style={s.group}>
      <View style={s.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={bookmarkCaption + ' · ' + item.title + (saved ? '，再次按下可取消收藏' : '')}
          accessibilityState={{ selected: saved, disabled: !ready }}
          aria-pressed={saved}
          disabled={!ready}
          onPress={() => toggle(item.url)}
          style={s.action}
        >
          <Icon name="bookmark" size={18} filled={saved} color={saved ? '#ffda92' : '#ffebc6'} />
          <Text style={[s.label, saved && s.accent]}>{bookmarkCaption}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={caption + ' · ' + item.title}
          onPress={copy}
          style={s.action}
        >
          <Icon name={status === 'copied' ? 'check' : 'copy'} size={17} color="#c9eee3" />
          <Text accessibilityLiveRegion="polite" style={s.copy}>
            {caption}
          </Text>
        </Pressable>
      </View>
      {status === 'manual' && (
        <View style={s.manual}>
          <Text style={s.copy}>请选中以下题录，手动复制。</Text>
          <Text selectable style={s.reference}>
            {citation}
          </Text>
        </View>
      )}
      {inlineNotice && changed === item.url && <StorageNotice />}
    </View>
  );
}

const s = StyleSheet.create({
  group: { marginTop: 'auto' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 24, flexWrap: 'wrap' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 2 },
  label: { color: '#ffebc6', fontSize: 14, lineHeight: 22 },
  accent: { color: '#ffda92', fontWeight: '700' },
  copy: { color: '#d5f7ed', fontSize: 14, lineHeight: 22 },
  manual: { gap: 5, paddingVertical: 8 },
  reference: { color: '#fff4df', fontSize: 15, lineHeight: 24 },
});
