import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import { masters, orderedMasterIds } from '../data/catalog';
import { Frost, glass, Icon, murals, serif } from './art';

const tabs = [
  ['home', '首页', '首页', '/'],
  ['masters', '学脉', '三家学脉', '/masters'],
  ['study', '研习', '研习入口', '/study'],
  ['library', '文献', '文献阁', '/library'],
  ['method', '方法', '研究方法', '/method'],
];

export function Navigation({ current, navigate, mobile }) {
  return (
    <View style={[s.dock, mobile && s.bottom]}>
      <Frost intensity={55} />
      <View style={[s.bar, mobile && s.smallBar]}>
        {!mobile && (
          <Pressable accessibilityRole="button" style={s.brand} onPress={() => navigate('/')}>
            <View style={s.seal}>
              <Text style={s.sealText}>國醫</Text>
            </View>
            <Text style={s.brandTitle}>国医大师脑病学术传承馆</Text>
          </Pressable>
        )}
        <View style={[s.tabs, mobile && s.smallBar]}>
          {tabs.map(([icon, short, label, url]) => {
            const active = current === url || current.startsWith(url + '/');
            return (
              <Pressable
                key={url}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPress={() => navigate(url)}
                style={({ pressed, hovered }) => [
                  s.tab,
                  mobile && s.smallTab,
                  (pressed || hovered) && s.hover,
                  active && s.active,
                ]}
              >
                {mobile && <Icon name={icon} color={active ? '#ffdb98' : '#d2dcd3'} />}
                <Text style={[s.tabText, mobile && s.smallLabel, active && s.activeText]}>
                  {mobile ? short : label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export function Frontispiece({ navigate }) {
  const { width } = useWindowDimensions();
  const small = width < 720;
  return (
    <View
      style={[
        s.hero,
        small
          ? { minHeight: Math.min(width * 0.72, 356) + 198, padding: 21 }
          : { minHeight: Math.min(width * 0.39, 458), padding: Math.min(60, width * 0.043) },
      ]}
    >
      <View style={[s.panelArt, small && s.smallArt]}>
        <Image accessible={false} source={murals.pipa} style={{ width: '100%', height: '100%' }} />
      </View>
      <LinearGradient
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={small ? { x: 0, y: 1 } : { x: 1, y: 0 }}
        colors={
          small
            ? ['transparent', 'rgba(8,29,26,.03)', '#0b2523', '#0c2420']
            : ['rgba(6,25,24,.84)', 'rgba(6,25,24,.55)', 'transparent', 'transparent']
        }
        locations={small ? [0, 0.29, 0.49, 1] : [0, 0.29, 0.5, 1]}
      />
      <View style={[s.kicker, small && { marginTop: 'auto' }]}>
        <View style={s.smallSeal}>
          <Text style={s.sealText}>醫</Text>
        </View>
        <Text style={s.eyebrow}>国医大师 · 学术传承馆</Text>
      </View>
      <Text
        accessibilityRole="header"
        style={[s.title, { fontSize: small ? Math.min(39, width * 0.097) : Math.min(65, width * 0.049) }]}
      >
        脑病学脉研习
      </Text>
      <Text style={[s.sub, width < 360 && { fontSize: 15, letterSpacing: 0 }]}>循三家学脉，读医案，辨病机。</Text>
      <View style={s.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('/study')}
          style={({ pressed }) => [s.action, s.primary, pressed && s.pressed]}
        >
          <Text style={s.primaryText}>进入研习</Text>
          <Icon name="arrow" size={18} color="#263830" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('/library')}
          style={({ pressed }) => [s.action, s.secondary, pressed && s.pressed]}
        >
          <Icon name="library" size={17} />
          <Text style={s.secondaryText}>查文献</Text>
        </Pressable>
      </View>
      <Text style={s.note}>仅供学术研习，不替代临床诊疗</Text>
    </View>
  );
}

const tones = ['#f4a784', '#97dbcc', '#e9c381'];
const ridges = [
  'M0 95 42 69 53 71 84 42 100 46 139 13 144 23 157 28 160 42 190 63 210 48 240 52V110H0Z',
  'M0 83 Q30 78 58 55T119 48Q141 58 155 41T199 29L240 11V110H0Z',
  'M0 89 45 62 62 65 99 39 110 48 125 48 139 61 160 59 182 38 196 42 214 23 240 37V110H0Z',
];

function Landscape({ index, tone }) {
  return (
    <View style={s.scene} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 240 110" preserveAspectRatio="none">
        <Circle cx={[182, 146, 166][index]} cy={30} r={15} fill={tone} opacity={0.8} />
        <Path d={ridges[index]} fill={tone} fillOpacity={0.18} stroke={tone} strokeOpacity={0.55} />
        <Path
          d={ridges[(index + 1) % 3]}
          transform="translate(8 20)"
          fill={tone}
          fillOpacity={0.22}
          stroke={tone}
          strokeOpacity={0.46}
        />
        <Path d="M4 105Q48 65 127 87T244 64V112H4Z" fill="#0d2220" opacity={0.7} />
        <Path d="M96 32q5-2 8 2 1-5 7-6m-29 1q4-2 6 1 1-4 6-5" fill="none" stroke={tone} />
      </Svg>
    </View>
  );
}

export function Lineages({ navigate, detailed = false }) {
  const wide = useWindowDimensions().width >= 900;
  return (
    <View style={{ gap: 16 }}>
      {!detailed && (
        <View style={s.heading}>
          <Text accessibilityRole="header" style={s.chapter}>
            三家学脉
          </Text>
          <View style={s.rule} />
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
              accessibilityLabel={'进入' + master.name + '学脉'}
              style={({ hovered, pressed }) => [s.card, wide && s.wideCard, (pressed || hovered) && s.highlight]}
              onPress={() => navigate('/masters/' + id)}
            >
              <Frost intensity={24} />
              <Landscape index={i} tone={tones[i]} />
              <View style={s.heading}>
                <Text style={[s.number, { color: tones[i] }]}>
                  卷{['一', '二', '三'][i]}　·　{master.title}
                </Text>
                <Icon name="open" color={tones[i]} />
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
  dock: {
    backgroundColor: 'rgba(7,29,28,.76)',
    borderBottomWidth: 1,
    borderColor: '#ffffff20',
    overflow: 'hidden',
  },
  bottom: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    width: '95%',
    maxWidth: 530,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: '#e7f3d552',
    backgroundColor: 'rgba(14,38,38,.84)',
  },
  bar: {
    ...row,
    justifyContent: 'space-between',
    padding: 16,
    paddingHorizontal: 24,
    alignSelf: 'center',
    maxWidth: 1248,
    width: '100%',
  },
  smallBar: { padding: 3, paddingHorizontal: 3, width: '100%' },
  brand: { ...row, gap: 12, minHeight: 44 },
  seal: { ...seal, width: 38, height: 38 },
  smallSeal: { ...seal, width: 26, height: 26 },
  sealText: { color: '#fff2d3', fontSize: 15, fontWeight: '800', fontFamily: serif },
  brandTitle: { fontFamily: serif, fontSize: 20, color: '#fff1d3', fontWeight: '700', letterSpacing: 1 },
  tabs: { ...row, gap: 2 },
  tab: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    paddingHorizontal: 16,
    gap: 3,
  },
  hover: { backgroundColor: '#ffffff0c' },
  active: { ...glass, backgroundColor: '#e4c79123' },
  smallTab: { paddingHorizontal: 0, flex: 1, minHeight: 54 },
  tabText: { color: '#dde3d7', fontSize: 15 },
  smallLabel: { fontSize: 12 },
  activeText: { color: '#ffdc9e', fontWeight: '700' },
  hero: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e9cf9a66',
    backgroundColor: '#0b2523',
    borderRadius: 28,
    justifyContent: 'center',
    gap: 14,
  },
  panelArt: { position: 'absolute', top: 0, right: 0, width: '100%', aspectRatio: 2 },
  smallArt: { width: '145%', right: '-8%' },
  kicker: { ...row, gap: 10 },
  eyebrow: { fontFamily: serif, fontWeight: '600', fontSize: 15, letterSpacing: 3, color: '#ffdaa6' },
  title: { color: '#fff2d6', fontFamily: serif, letterSpacing: 3, fontWeight: '800' },
  sub: { fontFamily: serif, color: '#f4e5c9', fontSize: 17, lineHeight: 27, letterSpacing: 1 },
  actions: { ...row, gap: 10, flexWrap: 'wrap', marginTop: 10 },
  action: { ...row, minHeight: 48, paddingHorizontal: 15, gap: 6, borderRadius: 26, justifyContent: 'center' },
  primary: { backgroundColor: '#f6d299' },
  primaryText: { color: '#172f29', fontSize: 16, fontWeight: '700' },
  secondary: { ...glass, backgroundColor: '#102a26aa', borderColor: '#f9edd576', borderWidth: 1 },
  secondaryText: { color: '#fff4dd', fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.8 },
  note: { fontSize: 12, color: '#cad4c2', lineHeight: 20 },
  heading: { ...row, justifyContent: 'space-between', gap: 16 },
  chapter: { fontFamily: serif, color: '#fff1d4', fontSize: 27, fontWeight: '700', letterSpacing: 3 },
  rule: { height: 1, flex: 1, backgroundColor: '#efda9a42' },
  all: { ...row, minHeight: 44, gap: 8 },
  allLabel: { color: '#f3d69c', fontSize: 14 },
  cards: { gap: 16 },
  card: {
    overflow: 'hidden',
    borderRadius: 23,
    padding: 22,
    gap: 10,
    backgroundColor: 'rgba(48,78,73,.46)',
    borderWidth: 1,
    borderColor: '#d2dfc64f',
  },
  wideCard: { flex: 1, minHeight: 180 },
  highlight: { backgroundColor: '#33544e', borderColor: '#f3d9a1' },
  scene: { position: 'absolute', width: '53%', height: 82, bottom: 0, right: 0 },
  number: { fontSize: 13, letterSpacing: 1 },
  name: { fontFamily: serif, color: '#fff1d6', fontSize: 30, fontWeight: '700', letterSpacing: 4 },
  doctrine: { color: '#fff3d9', fontFamily: serif, fontSize: 16, lineHeight: 26 },
  details: { gap: 12, paddingBottom: 66 },
  quote: { fontSize: 15, lineHeight: 25, color: '#dae1d4' },
  topics: { color: '#f9dba2', fontSize: 14, lineHeight: 24 },
});
