import { Image, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Kicker, MuralHeader } from './Mural';
import { ChapterRule } from './Ornaments';
import { sceneFor } from './scenes';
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
    <View role={Platform.OS === 'web' ? 'navigation' : undefined} style={[s.dock, mobile && s.bottom]}>
      <Frost intensity={34} />
      <View style={[s.bar, mobile && s.smallBar]}>
        {!mobile && (
          <Pressable accessibilityRole="button" style={s.brand} onPress={() => navigate('/')}>
            <View style={s.seal}>
              <Text style={s.sealText}>國醫</Text>
            </View>
            <Text style={s.brandTitle}>国医大师脑病学术传承馆</Text>
          </Pressable>
        )}
        <View accessibilityRole="tablist" accessibilityLabel="主导航" style={[s.tabs, mobile && s.smallBar]}>
          {tabs.map(([icon, short, label, url]) => {
            const active = current === url || current.startsWith(url + '/');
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
                  active && s.active,
                ]}
              >
                <Icon name={icon} size={mobile ? 21 : 18} color={active ? '#ffe0a0' : '#e2e6d8'} />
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
          style={({ pressed }) => [s.action, s.secondary, pressed && s.pressed]}
        >
          <Icon name="library" size={17} />
          <Text style={s.secondaryText}>查文献</Text>
        </Pressable>
      </View>
      <Text style={s.note}>仅供学术研习，不替代临床诊疗</Text>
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
        <Image
          accessible={false}
          source={murals[sceneFor('/masters/' + id)]}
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
        colors={['#0b2426f5', '#0d2726ce', '#07171615', '#07171600']}
        locations={[0, 0.35, 0.63, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['#06181500', '#06181500', '#061815bc', '#061815db']}
        locations={[0, 0.44, 0.79, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

export function Lineages({ navigate, detailed = false }) {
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
                wide && s.wideCard,
                (pressed || hovered) && s.highlight,
              ]}
              onPress={() => navigate('/masters/' + id)}
            >
              <Frost intensity={18} />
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
  dock: {
    ...glass,
    backgroundColor: 'rgba(5,26,25,.51)',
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
    backgroundColor: 'rgba(6,31,29,.53)',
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

  sealText: { color: '#fff2d3', fontSize: 15, fontWeight: '800', fontFamily: serif },
  brandTitle: { fontFamily: serif, fontSize: 20, color: '#fff1d3', fontWeight: '700', letterSpacing: 1 },
  tabs: { ...row, gap: 2 },
  tab: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 7,
  },
  hover: { backgroundColor: '#ffffff0c' },
  active: { ...glass, backgroundColor: '#f5d09429', borderWidth: 1, borderColor: '#ffe1af49' },
  smallTab: { flexDirection: 'column', gap: 3, paddingHorizontal: 0, flex: 1, minHeight: 54 },
  tabText: { color: '#f1f3e9', fontSize: 15, fontWeight: '500' },
  smallLabel: { fontSize: 12, fontWeight: '600' },
  activeText: { color: '#ffdc9e', fontWeight: '700' },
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
  secondary: { ...glass, backgroundColor: '#153f374d', borderColor: '#f9edd576', borderWidth: 1 },
  secondaryText: { color: '#fff4dd', fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.8 },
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
    backgroundColor: 'rgba(22,49,46,.39)',
    borderWidth: 1,
    borderColor: '#d2dfc64f',
  },
  wideCard: { flex: 1 },
  highlight: { backgroundColor: '#33544e88', borderColor: '#f3d9a1' },
  feather: Platform.select({
    web: {
      maskImage: 'linear-gradient(to right,transparent,black 22%)',
      WebkitMaskImage: 'linear-gradient(to right,transparent,black 22%)',
    },
    default: {},
  }),
  scene: { position: 'absolute', width: '100%', height: 176, top: 0, left: 0, overflow: 'hidden' },
  roundArrow: {
    ...glass,
    backgroundColor: '#03191a91',
    width: 30,
    height: 30,
    borderRadius: 16,
    borderColor: '#ffe2a44d',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontSize: 13, letterSpacing: 0.7, fontWeight: '600' },
  name: { fontFamily: serif, color: '#fff1d6', fontSize: 30, fontWeight: '700', letterSpacing: 4 },
  doctrine: { marginTop: 7, color: '#fff3d9', fontFamily: serif, fontSize: 16, lineHeight: 26 },
  details: { gap: 12, paddingTop: 14, marginTop: 15, borderTopColor: '#f5d4ab4d', borderTopWidth: 1 },
  quote: { fontSize: 15, lineHeight: 25, color: '#dae1d4' },
  topics: { color: '#f9dba2', fontSize: 14, lineHeight: 24 },
});
