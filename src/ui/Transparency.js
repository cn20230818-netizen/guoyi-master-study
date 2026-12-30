import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { defaultLevel, levelFromStorage, levelKey, materialFor } from '../lib/transparency';
import { Frost, glass, Icon, liquid } from './art';

const web = Platform.OS === 'web';
const NativeSlider = web ? null : require('@react-native-community/slider').default;
const Material = createContext(null);
export const useGlass = () => useContext(Material);

function initialLevel() {
  try {
    if (web) return levelFromStorage(window.localStorage.getItem(levelKey));
  } catch {
    // Private browsing may restrict local storage.
  }
  return defaultLevel;
}

export function GlassProvider({ children }) {
  const [level, setLevel] = useState(initialLevel);
  const [temporary, setTemporary] = useState(false);
  const [solid, setSolid] = useState(false);
  const edited = useRef(false);
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    if (web) {
      const match = window.matchMedia('(prefers-reduced-transparency: reduce)');
      const update = () => setSolid(match.matches);
      const sync = (event) => {
        if (event.key === levelKey || event.key === null) setLevel(levelFromStorage(event.newValue));
      };
      const restore = (event) => {
        if (event.persisted && !edited.current) setLevel(initialLevel());
      };
      update();
      match.addEventListener?.('change', update);
      window.addEventListener('storage', sync);
      window.addEventListener('pageshow', restore);
      return () => {
        match.removeEventListener?.('change', update);
        window.removeEventListener('storage', sync);
        window.removeEventListener('pageshow', restore);
      };
    }
    let alive = true;
    AsyncStorage.getItem(levelKey)
      .then((raw) => {
        if (alive && !edited.current) setLevel(levelFromStorage(raw));
      })
      .catch(() => {
        if (alive) setTemporary(true);
      });
    if (Platform.OS === 'ios') {
      AccessibilityInfo.isReduceTransparencyEnabled().then((enabled) => {
        if (alive) setSolid(enabled);
      });
    }
    const subscription =
      Platform.OS === 'ios' && AccessibilityInfo.addEventListener('reduceTransparencyChanged', setSolid);
    return () => {
      alive = false;
      if (subscription) subscription.remove();
    };
  }, []);

  const adjust = (next) => {
    edited.current = true;
    setLevel(next);
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(levelKey, String(next)))
      .then(() => {
        edited.current = false;
        setTemporary(false);
      })
      .catch(() => setTemporary(true));
  };

  const { alpha, blur } = materialFor(solid ? 0 : level);
  const filter = 'saturate(142%) blur(' + blur.toFixed(2) + 'px)';
  const material = {
    backgroundColor: 'rgba(5,27,29,' + alpha + ')',
    ...(web && { backdropFilter: filter, WebkitBackdropFilter: filter }),
  };
  return (
    <Material.Provider value={{ level, adjust, temporary, material, solid, alpha }}>
      {children}
    </Material.Provider>
  );
}

// Controls use a clear curved edge. Reading sections share just one diffusing layer.
export function Surface({ children, style, radius, plain = false, ...props }) {
  const { material, level, solid } = useGlass();
  if (plain)
    return (
      <View style={style} {...props}>
        {children}
      </View>
    );
  return (
    <View {...(radius ? liquid : {})} style={[glass, s.surface, style, material]} {...props}>
      {!solid && <Frost radius={radius} intensity={Math.round(6 + (100 - level) * 0.26)} />}
      {children}
    </View>
  );
}

function Adjuster({ close, mobile }) {
  const { level, adjust, temporary, solid } = useGlass();
  const range = useRef(null);
  useEffect(() => {
    if (!web) return;
    range.current?.focus({ preventScroll: true });
  }, []);

  return (
    <View
      style={[s.adjust, mobile && s.tall]}
      {...(web && {
        onKeyDown: (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            close();
          }
        },
      })}
    >
      {solid ? (
        <Text style={s.message}>系统已开启「降低透明度」</Text>
      ) : (
        <>
          <View style={s.readout}>
            <Text style={s.label}>{temporary ? '仅本次' : '通透度'}</Text>
            <Text style={s.value}>{level}%</Text>
          </View>
          {web ? (
            <input
              ref={range}
              className="glass-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value={level}
              aria-label="玻璃通透度"
              aria-valuetext={level + '%'}
              style={{ '--position': level + '%' }}
              onChange={(event) => adjust(Number(event.target.value))}
            />
          ) : (
            <NativeSlider
              style={s.slider}
              accessibilityLabel="玻璃通透度"
              minimumValue={0}
              maximumValue={100}
              step={1}
              value={level}
              minimumTrackTintColor="#ffdf9d"
              maximumTrackTintColor="#ffffff6b"
              onValueChange={adjust}
            />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`重置，恢复默认通透度 ${defaultLevel}%`}
            onPress={() => adjust(defaultLevel)}
            style={s.action}
          >
            <Text style={s.reset}>重置</Text>
          </Pressable>
        </>
      )}
      <Pressable ref={solid ? range : undefined} accessibilityRole="button" onPress={close} style={s.action}>
        <Text style={s.done}>完成</Text>
      </Pressable>
    </View>
  );
}

export function GlassDock({ children, style, mobile, route }) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef(null);
  useEffect(() => setEditing(false), [route]);
  const close = () => {
    setEditing(false);
    if (web) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  return (
    <Surface radius={34} style={style}>
      <View style={[s.controls, editing && s.hidden]}>
        {children}
        <Pressable
          ref={trigger}
          accessibilityRole="button"
          accessibilityLabel="调光，调节玻璃通透度"
          onPress={() => setEditing(true)}
          style={[s.trigger, mobile && s.vertical]}
        >
          <Icon name="light" size={mobile ? 20 : 18} color="#fff1d2" />
          <Text style={[s.triggerText, mobile && s.label]}>调光</Text>
        </Pressable>
      </View>
      {editing && <Adjuster close={close} mobile={mobile} />}
    </Surface>
  );
}

const row = { flexDirection: 'row', alignItems: 'center', flex: 1 };
const s = StyleSheet.create({
  surface: { overflow: 'hidden' },
  controls: row,
  hidden: { display: 'none' },
  trigger: {
    flexDirection: 'row',
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    width: 70,
    borderRadius: 22,
  },
  vertical: { flexDirection: 'column', gap: 4, width: 44, minHeight: 54 },
  triggerText: { fontSize: 14, fontWeight: '500', color: '#fff3d4' },
  adjust: { ...row, minHeight: 44, gap: 5, paddingHorizontal: 6 },
  tall: { minHeight: 54 },
  label: { fontSize: 12, fontWeight: '600', color: '#fff4dc' },
  slider: { flex: 1, height: 44 },
  readout: { alignItems: 'center', gap: 2, width: 52 },
  value: { fontSize: 15, color: '#ffdda6', fontWeight: '700', fontVariant: ['tabular-nums'] },
  message: { color: '#fff4dc', fontSize: 14, flex: 1, paddingHorizontal: 12 },
  action: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  reset: { color: '#fff8e9', fontSize: 14 },
  done: { color: '#ffdda6', fontSize: 15, fontWeight: '700' },
});
