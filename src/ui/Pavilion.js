import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Kicker, MuralHeader } from './Mural';
import { BackToTop, ChapterRule } from './Ornaments';
import { GlassDock, useGlass } from './Transparency';
import { useScene } from './Gallery';
import { sceneFor } from './scenes';
import { masters, orderedMasterIds } from '../data/catalog';
import { Frost, glass, Icon, liquid, MuralImage, serif } from './art';

const tabs = [
  ['home', '首页', '首页', '/'],
  ['masters', '学脉', '三家学脉', '/masters'],
  ['study', '研习', '研习入口', '/study'],
  ['library', '文献', '文献阁', '/library'],
  ['method', '方法', '研究方法', '/method'],
];

// One moving highlight sits behind the tab labels. Proportional positions survive rotation.
function Selection({ index }) {
  const { reduced, paused } = useScene();
  const shift = useRef(new Animated.Value(index)).current;
  useEffect(() => {
    if (reduced || paused || index < 0) {
      shift.setValue(index);
      return;
    }
    const spring = Animated.spring(shift, {
      toValue: index,
      stiffness: 280,
      damping: 25,
      mass: 0.78,
      useNativeDriver: false,
    });
    spring.start();
    return () => spring.stop();
  }, [index, shift, reduced, paused]);

  if (index < 0) return null;
  const left = shift.interpolate({ inputRange: [0, tabs.length], outputRange: ['0%', '100%'] });
  return <Animated.View pointerEvents="none" style={[s.selection, { left }]} />;
}

export function Navigation({ current, navigate, mobile, progress, top }) {
  const tiny = useWindowDimensions().width < 340;
  const index = tabs.findIndex(([, , , url]) => current === url || current.startsWith(url + '/'));
  return (
    <View
      role={Platform.OS === 'web' ? 'navigation' : undefined}
      style={[s.bar, mobile && s.bottom, tiny && { width: '98%' }]}
    >
      {!mobile && (
        <Pressable accessibilityRole="button" style={s.brand} onPress={() => navigate('/')}>
          <View style={s.seal}>
            <Text style={s.sealText}>國醫</Text>
          </View>
          <Text style={s.brandTitle}>国医大师脑病学术传承馆</Text>
        </Pressable>
      )}
      <GlassDock
        mobile={mobile}
        route={current}
        style={[s.dock, mobile && s.smallDock, tiny && { paddingHorizontal: 2 }]}
      >
        <View style={s.track} accessibilityRole="tablist" accessibilityLabel="主导航">
          <Selection index={index} />
          {tabs.map(([icon, short, label, url], i) => {
            const active = index === i;
            return (
              <Pressable
                key={url}
                accessibilityRole="tab"
                accessibilityLabel={label}
                aria-selected={active}
                accessibilityState={{ selected: active }}
                onPress={() => navigate(url)}
                style={({ pressed, hovered }) => [
                  s.tab,
                  mobile && s.smallTab,
                  (pressed || hovered) && s.hover,
                ]}
              >
                <Icon name={icon} size={mobile ? 21 : 18} color={active ? '#ffe2a8' : '#f5f3df'} />
                <Text style={[s.tabText, mobile && s.smallLabel, active && s.activeText]}>
                  {mobile ? short : label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <BackToTop ref={progress} top={top} />
      </GlassDock>
    </View>
  );
}

export function Frontispiece({ navigate }) {
  const { material, solid } = useGlass();
  const { width } = useWindowDimensions();
  const small = width < 720;
  return (
    <MuralHeader home>
      <Kicker seal="醫">国医大师 · 学术传承馆</Kicker>
      <Text
        accessibilityRole="header"
        role="heading"
        aria-level={1}
        style={[s.title, { fontSize: small ? Math.min(42, width * 0.098) : Math.min(67, width * 0.05) }]}
      >
        脑病学脉研习
      </Text>
      <Text style={[s.sub, width < 360 && { fontSize: 15, letterSpacing: 0 }]}>
        循三家学脉，读医案，辨病机。
      </Text>
      <View style={s.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('/study')}
          style={({ pressed }) => [s.action, s.primary, pressed && s.pressed]}
        >
          <LinearGradient
            colors={['#ffe6b4', '#e9ba74']}
            start={{ x: 0.25, y: 0 }}
            end={{ x: 0.7, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={s.primaryText}>进入研习</Text>
          <Icon name="arrow" size={18} color="#263830" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('/library')}
          style={({ pressed }) => [s.action, s.secondary, material, pressed && s.pressed]}
          {...liquid}
        >
          {!solid && <Frost radius={26} />}
          <Icon name="library" size={17} />
          <Text style={s.secondaryText}>查文献</Text>
        </Pressable>
      </View>
      <View style={s.installRow}>
        <Text style={s.note}>仅供学术研习，不替代临床诊疗</Text>
        {Platform.OS === 'web' && typeof window !== 'undefined' &&
          window.location.hostname !== 'appassets.androidplatform.net' &&
          !window.navigator.standalone && !window.matchMedia('(display-mode: standalone)').matches && (
            <a href="./download.html" style={s.installLink}>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
              </svg>
              手机安装
            </a>
          )}
      </View>
    </MuralHeader>
  );
}

const tones = ['#f4a784', '#97dbcc', '#e9c381'];

function Album({ id, wide }) {
  const { width } = useWindowDimensions();
  const card = wide ? (Math.min(width - 48, 1200) - 32) / 3 : width - (width < 720 ? 28 : 48);
  const size = Math.max(345, Math.min(card * 1.1, 480));
  return (
    <View pointerEvents="none" style={s.scene}>
      <View style={{ position: 'absolute', right: 0, top: 0, width: size, height: size / 2, ...s.feather }}>
        <MuralImage
          accessible={false}
          id={sceneFor('/masters/' + id)}
          size="card"
          style={{ position: 'absolute', right: -size * 0.075, top: 0, width: size, height: size / 2 }}
        />
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          colors={['#102728', '#10272800']}
          style={{ position: 'absolute', width: '34%', height: '100%' }}
        />
      </View>
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        colors={['#0b2426cf', '#0d2726a8', '#07171615', '#07171600']}
        locations={[0, 0.35, 0.63, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['#06181500', '#06181500', '#061815ad', '#061815bc']}
        locations={[0, 0.44, 0.79, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

export function Lineages({ navigate, detailed = false }) {
  const { material, solid } = useGlass();
  const wide = useWindowDimensions().width >= 900;
  return (
    <View style={{ gap: 16 }}>
      {!detailed && (
        <View style={s.heading}>
          <Text accessibilityRole="header" role="heading" aria-level={2} style={s.chapter}>
            三家学脉
          </Text>
          <ChapterRule />
          <Pressable accessibilityRole="button" onPress={() => navigate('/masters')} style={s.all}>
            <Text style={s.allLabel}>对照研读</Text>
            <Icon name="arrow" size={18} />
          </Pressable>
        </View>
      )}
      <View style={[s.cards, wide && s.row]}>
        {orderedMasterIds.map((id, i) => {
          const master = masters[id];
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={Platform.OS === 'web' ? undefined : '进入' + master.name + '学脉'}
              style={({ hovered, pressed }) => [
                s.card,
                material,
                wide && s.wideCard,
                (pressed || hovered) && s.highlight,
              ]}
              onPress={() => navigate('/masters/' + id)}
            >
              {!solid && <Frost intensity={12} />}
              <Album id={id} wide={wide} />
              <View style={s.heading}>
                <Text style={[s.number, { color: tones[i] }]}>
                  卷{['一', '二', '三'][i]}　·　{master.title}
                </Text>
                <View style={s.roundArrow}>
                  <Icon name="open" size={16} color="#ffe9bc" />
                </View>
              </View>
              <Text style={s.name}>{master.name}</Text>
              <Text style={s.doctrine}>{master.doctrine}</Text>
              {detailed && (
                <View style={s.details}>
                  <Text style={s.quote}>{master.quote}</Text>
                  <Text style={s.topics}>{master.signatureTopics.join('　')}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const row = { flexDirection: 'row', alignItems: 'center' };
const seal = {
  backgroundColor: '#aa402e',
  borderColor: '#ec9c76',
  borderWidth: 1,
  borderRadius: 6,
  alignItems: 'center',
  justifyContent: 'center',
};
const s = StyleSheet.create({
  row: { flexDirection: 'row' },
  bar: {
    ...row,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 5,
    alignSelf: 'center',
    maxWidth: 1248,
    width: '100%',
  },
  bottom: {
    flexShrink: 0,
    paddingTop: 6,
    paddingHorizontal: 0,
    paddingBottom: 0,
    marginBottom: Platform.OS === 'web' ? 'calc(10px + env(safe-area-inset-bottom, 0px))' : 10,
    alignSelf: 'center',
    width: '95%',
    maxWidth: 530,
  },
  brand: { ...row, gap: 12, minHeight: 44, borderRadius: 12 },
  seal: { ...seal, width: 38, height: 38 },
  sealText: { color: '#fff2d3', fontSize: 15, fontWeight: '800', fontFamily: serif },
  brandTitle: { fontFamily: serif, fontSize: 20, color: '#fff1d3', fontWeight: '700', letterSpacing: 1 },
  dock: {
    ...row,
    borderRadius: 36,
    padding: 5,
    width: '66%',
    maxWidth: 678,
    overflow: 'hidden',
  },
  smallDock: { width: '100%' },
  track: { ...row, flex: 1 },
  selection: {
    position: 'absolute',
    width: '20%',
    height: '100%',
    borderRadius: 30,
    backgroundColor: 'rgba(255,238,193,.19)',
    ...Platform.select({
      web: {
        backgroundImage:
          'linear-gradient(135deg, rgba(255,254,235,.14),transparent 55%,rgba(250,232,181,.09))',
        boxShadow:
          'inset 0 1px 3px rgba(255,253,225,.22), inset 0 -1px 4px rgba(225,254,244,.12),0 2px 7px rgba(1,14,12,.1)',
      },
    }),
  },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    flexDirection: 'row',
    gap: 6,
  },
  hover: { backgroundColor: '#ffffff10' },
  smallTab: { flexDirection: 'column', gap: 3, minHeight: 54 },
  tabText: { color: '#fff8eb', fontSize: 15, fontWeight: '500' },
  smallLabel: { fontSize: 12, fontWeight: '600' },
  activeText: { color: '#ffe2a4', fontWeight: '700' },
  title: { color: '#fff2d6', fontFamily: serif, letterSpacing: 3, fontWeight: '800' },
  sub: { fontFamily: serif, color: '#f4e5c9', fontSize: 17, lineHeight: 27, letterSpacing: 1 },
  actions: { ...row, gap: 10, flexWrap: 'wrap', marginTop: 10 },
  action: {
    ...row,
    minHeight: 48,
    paddingHorizontal: 15,
    gap: 6,
    borderRadius: 26,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  primary: { backgroundColor: '#f6d299', borderColor: '#fff0ca', borderWidth: 1 },
  primaryText: { color: '#172f29', fontSize: 16, fontWeight: '700' },
  secondary: glass,
  secondaryText: { color: '#fff4dd', fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.8 },
  installRow: { ...row, flexWrap: 'wrap', columnGap: 16 },
  installLink: {
    display: 'flex', alignItems: 'center', gap: 5, textDecoration: 'none',
    color: '#ffda97', minHeight: 44, fontSize: 15, fontWeight: '700', fontFamily: serif,
  },
  note: { fontSize: 12, color: '#e0e7d8', lineHeight: 20 },
  heading: { ...row, justifyContent: 'space-between', gap: 10 },
  chapter: { fontFamily: serif, color: '#fff1d4', fontSize: 27, fontWeight: '700', letterSpacing: 3 },

  all: { ...row, minHeight: 44, gap: 8 },
  allLabel: { color: '#f3d69c', fontSize: 14 },
  cards: { gap: 16 },
  card: {
    overflow: 'hidden',
    borderRadius: 23,
    ...glass,
    padding: 20,
    gap: 9,
  },
  wideCard: { flex: 1 },
  highlight: { transform: [{ translateY: -2 }] },
  feather: Platform.select({
    web: {
      maskImage: 'linear-gradient(to right,transparent,black 22%)',
      WebkitMaskImage: 'linear-gradient(to right,transparent,black 22%)',
    },
    default: {},
  }),
  scene: { position: 'absolute', width: '100%', height: 176, top: 0, left: 0, overflow: 'hidden' },
  roundArrow: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({ web: { filter: 'drop-shadow(0 1px 2px #091716)' } }),
  },
  number: { fontSize: 13, letterSpacing: 0.7, fontWeight: '600' },
  name: { fontFamily: serif, color: '#fff1d6', fontSize: 30, fontWeight: '700', letterSpacing: 4 },
  doctrine: { marginTop: 7, color: '#fff3d9', fontFamily: serif, fontSize: 16, lineHeight: 26 },
  details: { gap: 12, paddingTop: 14, marginTop: 15, borderTopColor: '#f5d4ab4d', borderTopWidth: 1 },
  quote: { fontSize: 15, lineHeight: 25, color: '#dae1d4' },
  topics: { color: '#f9dba2', fontSize: 14, lineHeight: 24 },
});
