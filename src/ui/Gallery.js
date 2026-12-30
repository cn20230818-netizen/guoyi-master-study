import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Frost, glass, Icon, liquid, MuralImage, serif } from './art';
import { Surface, useGlass } from './Transparency';
import { paintings } from './scenes';
import Atmosphere from './Atmosphere';
import { Cloud, Lotus } from './Ornaments';

const web = Platform.OS === 'web';
const ids = Object.keys(paintings);
const Scene = createContext(null);
export const useScene = () => useContext(Scene);
const preference = 'guoyi.murals.paused';

function readPaused() {
  try {
    return web && window.localStorage.getItem(preference) === '1';
  } catch {
    return false;
  }
}

export function PaintingProvider({ scene, children }) {
  const [paused, setPaused] = useState(readPaused);
  const [reduced, setReduced] = useState(true);
  const [foreground, setForeground] = useState(true);
  const { solid } = useGlass();
  const [viewing, setViewing] = useState(null);
  const toggle = () => {
    setPaused(!paused);
    if (web) {
      try {
        window.localStorage.setItem(preference, paused ? '0' : '1');
      } catch {
        // Storage may be unavailable in a private web view.
      }
    }
  };
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (alive) setReduced(value);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    const focus = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => {
      alive = false;
      subscription.remove();
      focus?.remove();
    };
  }, []);
  useEffect(() => {
    if (!web || reduced || paused || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const glint = (event) => {
      const control = event.target.closest?.(
        '[role="button"],[role="tab"],[role="link"],[role="radio"],[role="checkbox"]',
      );
      const lens = event.target.closest?.('[data-liquid]');
      for (const node of new Set([lens, control])) {
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        node.style.setProperty('--glint-x', event.clientX - rect.left + 'px');
        node.style.setProperty('--glint-y', event.clientY - rect.top + 'px');
      }
    };
    document.addEventListener('pointermove', glint, { passive: true });
    return () => document.removeEventListener('pointermove', glint);
  }, [reduced, paused]);
  useEffect(() => setViewing(null), [scene]);
  const moving = !paused && !reduced && foreground;
  return (
    <Scene.Provider
      value={{
        scene,
        toggle,
        paused,
        reduced,
        solid,
        open: () => setViewing(scene),
        moving: moving && !viewing,
      }}
    >
      {children}
      {viewing && <Gallery key={viewing} start={viewing} close={() => setViewing(null)} moving={moving} />}
    </Scene.Provider>
  );
}

function Tool({ icon, label, onPress, text, small, standalone }) {
  const { material, solid } = useGlass();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...(standalone ? liquid : {})}
      onPress={onPress}
      style={({ hovered, pressed }) => [
        s.tool,
        standalone && [s.lens, glass, material],
        small && s.compact,
        (hovered || pressed) && s.hover,
      ]}
    >
      {standalone && !solid && <Frost radius={24} />}
      {icon && <Icon name={icon} size={small ? 17 : 20} color="#fff3d8" />}
      {text && <Text style={s.label}>{text}</Text>}
    </Pressable>
  );
}

function MotionButton({ small }) {
  const { toggle, paused, reduced } = useScene();
  return (
    !reduced && (
      <Tool
        small={small}
        icon={paused ? 'play' : 'pause'}
        label={paused ? '播放画面动效' : '暂停画面动效'}
        onPress={toggle}
      />
    )
  );
}

export function PaintingTools() {
  const { open, scene } = useScene();
  const small = useWindowDimensions().width < 720 && scene !== 'pipa';
  return (
    <Surface radius={24} style={[s.lens, s.tools, small ? { left: 14 } : { right: 14 }]}>
      <MotionButton small />
      <Tool
        small
        icon={small ? null : 'expand'}
        text="赏画"
        label={'赏画 · ' + paintings[scene].title}
        onPress={open}
      />
    </Surface>
  );
}

// On the web, one two-axis viewport allows wheel, touch and mouse navigation.
function WebCanvas({ width, height, focus, zoom, children }) {
  const viewport = useRef(null);
  const drag = useRef(null);
  useLayoutEffect(() => {
    const el = viewport.current;
    el.scrollLeft = width * focus - el.clientWidth / 2;
    el.scrollTop = (height - el.clientHeight) / 2;
  }, [width, height, focus, zoom]);
  return (
    <div
      ref={viewport}
      className="painting-view"
      data-zoom={zoom}
      onPointerDown={(e) => {
        if (!zoom || e.pointerType !== 'mouse' || e.button !== 0) return;
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX + el.scrollLeft, y: e.clientY + el.scrollTop };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        e.currentTarget.scrollLeft = drag.current.x - e.clientX;
        e.currentTarget.scrollTop = drag.current.y - e.clientY;
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      {children}
    </div>
  );
}

function Miniatures({ index, change }) {
  return (
    <View style={s.film} accessibilityLabel="画卷选览">
      {[-2, -1, 0, 1, 2].map((offset) => {
        const id = ids[(index + offset + ids.length) % ids.length];
        return (
          <Pressable
            key={id}
            accessibilityLabel={'查看' + paintings[id].title}
            accessibilityRole="button"
            aria-pressed={offset === 0}
            style={[s.mini, !offset && s.current]}
            onPress={() => change(offset)}
          >
            <MuralImage accessible={false} id={id} size="thumb" style={s.detail} />
          </Pressable>
        );
      })}
    </View>
  );
}

function Gallery({ start, close, moving }) {
  const [index, setIndex] = useState(ids.indexOf(start));
  const [zoom, setZoom] = useState(false);
  const scroll = useRef(null);
  const startPoint = useRef(null);
  const { width, height } = useWindowDimensions();
  const [frame, setFrame] = useState({ width, height: Math.max(80, height - 190) });
  const id = ids[index];
  const info = paintings[id];
  const change = (by) => {
    setZoom(false);
    setIndex((current) => (current + by + ids.length) % ids.length);
  };

  useEffect(() => {
    if (!web) return;
    const handleArrow = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        change(event.key === 'ArrowRight' ? 1 : -1);
      }
    };
    document.addEventListener('keydown', handleArrow);
    return () => document.removeEventListener('keydown', handleArrow);
  }, []);

  const wide = height < 490;
  const showStrip = !zoom && height > width / 2 + 460;
  const w = zoom ? Math.max(frame.width * 1.45, frame.height * 2) : Math.min(frame.width, frame.height * 2);
  const h = w / 2;
  const center = () => {
    const x = Math.min(w - frame.width, Math.max(0, w * (info.focus ?? 0.68) - frame.width / 2));
    scroll.current?.scrollTo({ x: Math.max(0, x), y: 0, animated: false });
  };
  const picture = (
    <View style={{ width: w, height: h, overflow: 'hidden' }}>
      <MuralImage id={id} resizeMode="contain" accessibilityLabel={info.alt} style={s.image} />
      <Atmosphere moving={moving} scene={id} />
    </View>
  );
  return (
    <Modal transparent visible onRequestClose={close} accessibilityLabel="敦煌画卷">
      <SafeAreaView style={s.overlay}>
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
          <MuralImage
            accessible={false}
            id={id}
            size="thumb"
            blurRadius={20}
            style={[s.image, { opacity: 0.24 }]}
          />
          <View
            style={{ position: 'absolute', width: 225, height: 83, top: '15%', left: -22, opacity: 0.26 }}
          >
            <Cloud />
          </View>
          <View
            style={{
              position: 'absolute',
              width: 220,
              height: 80,
              bottom: showStrip ? '37%' : '24%',
              right: -22,
              opacity: 0.22,
            }}
          >
            <Cloud flip />
          </View>
        </View>
        <View style={s.top}>
          <Lotus />
          <Text style={s.heading}>{wide ? info.title : '敦煌画卷'}</Text>
          <Text style={s.count}>
            {String(index + 1).padStart(2, '0')} / {ids.length}
          </Text>
          <Tool standalone icon="close" label="关闭画卷" onPress={close} />
        </View>
        <View
          style={s.stage}
          onLayout={(e) => setFrame(e.nativeEvent.layout)}
          onTouchStart={({ nativeEvent }) => {
            const touch = nativeEvent.touches?.[0] ?? nativeEvent;
            startPoint.current = { x: touch.pageX, y: touch.pageY };
          }}
          onTouchCancel={() => {
            startPoint.current = null;
          }}
          onTouchEnd={({ nativeEvent }) => {
            const first = startPoint.current;
            startPoint.current = null;
            if (zoom || !first) return;
            const touch = nativeEvent.changedTouches?.[0] ?? nativeEvent;
            const dx = touch.pageX - first.x;
            if (Math.abs(dx) > Math.max(48, Math.abs(touch.pageY - first.y) * 1.25)) change(dx > 0 ? -1 : 1);
          }}
        >
          {web ? (
            <WebCanvas width={w} height={h} focus={info.focus ?? 0.68} zoom={zoom}>
              {picture}
            </WebCanvas>
          ) : (
            <ScrollView
              key={id + zoom}
              horizontal
              scrollEnabled={zoom}
              ref={scroll}
              onContentSizeChange={center}
              contentContainerStyle={s.track}
              showsHorizontalScrollIndicator={zoom}
            >
              <ScrollView
                scrollEnabled={zoom}
                contentContainerStyle={s.track}
                style={{ width: w, height: frame.height }}
              >
                {picture}
              </ScrollView>
            </ScrollView>
          )}
        </View>
        <View style={[s.bottom, wide && { paddingVertical: 6, gap: 4 }]}>
          {!wide && (
            <Text accessibilityLiveRegion="polite" style={s.title}>
              {info.title}
            </Text>
          )}
          {!wide && <Text style={s.caption}>{info.alt}</Text>}
          {showStrip && <Miniatures index={index} change={change} />}
          <Surface radius={28} style={[s.lens, s.controls]}>
            <Tool icon="left" label="上一幅" onPress={() => change(-1)} />
            <MotionButton />
            <Tool
              icon={zoom ? 'fit' : 'zoom'}
              text={zoom ? '全卷' : '放大'}
              label={zoom ? '查看全卷' : '放大画作'}
              onPress={() => setZoom(!zoom)}
            />
            <Tool icon="right" label="下一幅" onPress={() => change(1)} />
          </Surface>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const row = { flexDirection: 'row', alignItems: 'center', gap: 10 };
const s = StyleSheet.create({
  tools: { ...row, gap: 0, position: 'absolute', top: 14 },
  lens: { overflow: 'hidden', borderRadius: 32 },
  tool: {
    ...row,
    borderRadius: 32,
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    minWidth: 46,
    paddingHorizontal: 14,
  },
  compact: { minHeight: 44, minWidth: 44, paddingHorizontal: 10 },
  label: { color: '#fff2d6', fontFamily: serif, fontWeight: '700', fontSize: 14 },
  hover: { backgroundColor: 'rgba(255,237,186,.16)' },
  overlay: { flex: 1, backgroundColor: '#041112' },
  top: { ...row, paddingHorizontal: 18, paddingVertical: 10 },
  heading: { flex: 1, fontFamily: serif, fontSize: 20, letterSpacing: 2, color: '#ffe1ad' },
  count: { fontSize: 14, color: '#f9dfac', fontVariant: ['tabular-nums'] },
  stage: { flex: 1, overflow: 'hidden' },
  track: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  bottom: { alignItems: 'center', gap: 12, padding: 20, paddingBottom: 28 },
  title: { fontSize: 26, letterSpacing: 5, fontFamily: serif, fontWeight: '700', color: '#ffedc9' },
  caption: { fontSize: 15, lineHeight: 24, color: '#dfdfcd', textAlign: 'center', fontFamily: serif },
  controls: { ...row, gap: 6, padding: 4 },
  film: { ...row, gap: 8, marginVertical: 6, justifyContent: 'center' },
  mini: {
    width: 46,
    height: 46,
    overflow: 'hidden',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fff4d05e',
    opacity: 0.72,
  },
  detail: { position: 'absolute', height: '100%', width: 92, right: 0 },
  current: { borderWidth: 2, borderColor: '#ffdb97', opacity: 1, width: 63, height: 58 },
});
