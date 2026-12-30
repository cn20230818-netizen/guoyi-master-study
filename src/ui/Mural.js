import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Frost, glass, MuralImage, serif } from './art';
import { useGlass } from './Transparency';
import { paintings } from './scenes';
import { PaintingTools, useScene } from './Gallery';
import Atmosphere from './Atmosphere';
import { Cloud, Corner } from './Ornaments';

const full = { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' };
const rightward = { x: 1, y: 0 };

export function Backdrop() {
  const { scene, solid } = useScene();
  if (!scene || solid) return null;
  const { tone } = paintings[scene];
  return (
    <View
      testID="scene-backdrop"
      style={[StyleSheet.absoluteFill, { backgroundColor: tone, overflow: 'hidden' }]}
      pointerEvents="none"
    >
      <MuralImage accessible={false} id={scene} style={[full, { opacity: 0.68 }]} />
      <LinearGradient colors={['#0415162b', '#0318166b', '#051a1b9e']} style={StyleSheet.absoluteFill} />
      <View style={s.marginCloud}>
        <Cloud filled />
      </View>
      <View style={s.baseCloud}>
        <Cloud flip filled />
      </View>
    </View>
  );
}

export function MuralHeader({ children, home = false, study = false }) {
  const { width } = useWindowDimensions();
  const { scene, moving } = useScene();
  const { material, alpha, solid } = useGlass();
  const { tone, focus = 0.67 } = paintings[scene];
  const narrow = width < 720;
  const frame = Math.min(width - (narrow ? 28 : 48), study ? 900 : 1200);
  const depth = narrow ? Math.min(frame * (home ? 0.72 : 0.59), home ? 360 : 285) : 0;
  const minHeight = narrow ? 0 : home ? Math.max(368, frame * 0.395) : Math.max(243, frame * 0.26);
  const artWidth = narrow
    ? Math.max(frame, depth * 2)
    : Math.max(minHeight * 2, frame * (home ? 0.97 : 0.72));
  const shift = narrow
    ? Math.min(artWidth - frame, Math.max(0, artWidth * focus - frame * 0.5))
    : artWidth - frame;
  const art = { width: artWidth, height: artWidth / 2, left: -shift };
  const inset = narrow ? 21 : Math.min(frame * 0.047, 60);

  return (
    <View
      style={[
        s.hero,
        material,
        {
          minHeight,
          backgroundColor:
            tone +
            Math.round(alpha * 255)
              .toString(16)
              .padStart(2, '0'),
        },
      ]}
    >
      {!solid && <Frost intensity={Math.round(6 + alpha * 26)} />}
      <View
        key={scene}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        {...(Platform.OS === 'web' && moving ? { dataSet: { mural: 'enter' } } : {})}
      >
        <View style={[s.artwork, art, narrow ? s.softBase : s.softEdge]}>
          <MuralImage accessible={false} id={scene} style={full} />
          <Atmosphere moving={moving} scene={scene} />
          <LinearGradient
            start={{ x: 0, y: 0 }}
            end={narrow ? { x: 0, y: 1 } : rightward}
            colors={narrow ? [tone + '00', tone + '00', tone + '72', tone] : [tone, tone + '83', tone + '00']}
            locations={narrow ? [0, 0.55, 0.93, 1] : [0, 0.18, 0.46]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        {narrow && (
          <LinearGradient
            colors={[tone + '00', tone + 'a0', tone + '60', tone + '18']}
            locations={[0, 0.32, 0.66, 1]}
            style={[StyleSheet.absoluteFill, { top: depth * 0.53 }]}
          />
        )}
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={narrow ? { x: 0, y: 1 } : rightward}
          colors={
            narrow
              ? ['#04171500', '#05161600', '#03151661', '#06171831']
              : ['#04161963', '#06181749', '#05161900']
          }
          locations={narrow ? [0, 0.3, 0.6, 1] : [0, 0.28, 0.55]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      {(!narrow || home) && <Corner />}
      <Corner opposite />
      {narrow && (
        <View pointerEvents="none" style={s.tail}>
          <Cloud flip />
        </View>
      )}
      <View
        style={[
          s.copy,
          {
            width: narrow ? '100%' : home ? '55%' : '53%',
            paddingHorizontal: inset,
            paddingRight: narrow ? inset : 0,
            paddingTop: narrow ? depth * (home ? 0.86 : 0.84) : 38,
            paddingBottom: narrow ? 24 : 38,
          },
        ]}
      >
        {children}
      </View>
      <PaintingTools />
    </View>
  );
}

export function Kicker({ seal, children }) {
  return (
    <View style={s.kicker}>
      <View style={s.seal}>
        <Text style={s.sealText}>{seal}</Text>
      </View>
      <Text style={s.eyebrow}>{children}</Text>
    </View>
  );
}

export function ChapterHeader({ seal, eyebrow, title, description, children }) {
  const { width } = useWindowDimensions();
  const size = width < 720 ? Math.min(34, (width - 78) / (title.length + 0.6)) : Math.min(48, width * 0.043);
  return (
    <MuralHeader>
      <Kicker seal={seal}>{eyebrow}</Kicker>
      <Text accessibilityRole="header" role="heading" aria-level={1} style={[s.title, { fontSize: size }]}>
        {title}
      </Text>
      <Text style={s.description}>{description}</Text>
      {children}
    </MuralHeader>
  );
}

const s = StyleSheet.create({
  hero: {
    ...glass,
    overflow: 'hidden',
    borderRadius: 32,
    justifyContent: 'center',
  },
  artwork: { position: 'absolute', top: 0, overflow: 'hidden' },
  tail: { position: 'absolute', right: -16, bottom: 15, width: 155, height: 64, opacity: 0.18 },
  softBase: Platform.select({
    web: {
      maskImage: 'linear-gradient(black 56%,transparent)',
      WebkitMaskImage: 'linear-gradient(black 56%,transparent)',
    },
    default: {},
  }),
  softEdge: Platform.select({
    web: {
      maskImage: 'linear-gradient(to right,transparent,black 26%)',
      WebkitMaskImage: 'linear-gradient(to right,transparent,black 26%)',
    },
    default: {},
  }),
  copy: { gap: 13, alignItems: 'flex-start' },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  seal: {
    backgroundColor: '#a84230',
    borderColor: '#efab7e',
    borderWidth: 1,
    borderRadius: 6,
    width: 27,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealText: { color: '#fff2d3', fontSize: 16, fontWeight: '800', fontFamily: serif },
  eyebrow: {
    flexShrink: 1,
    fontFamily: serif,
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 2,
    color: '#ffdda6',
  },
  title: { fontFamily: serif, fontWeight: '800', color: '#fff2d8', letterSpacing: 1.4 },
  description: { fontFamily: serif, color: '#f9edd6', fontSize: 16, lineHeight: 27, letterSpacing: 0.4 },
  marginCloud: {
    position: 'absolute',
    width: '39%',
    left: '-6%',
    top: '30%',
    aspectRatio: 2.8,
    opacity: 0.42,
  },
  baseCloud: {
    position: 'absolute',
    width: '35%',
    right: '-4%',
    bottom: '9%',
    aspectRatio: 2.8,
    opacity: 0.27,
  },
});
