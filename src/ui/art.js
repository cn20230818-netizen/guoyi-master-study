import { useCallback, useState } from 'react';
import { Image, Platform, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import Svg, { Path } from 'react-native-svg';

function localArt(asset) {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    !/^\/guoyi-master-study(?:\/|$)/.test(window.location.pathname)
  )
    return asset;
  const { uri } = asset;
  if (!uri) return asset;
  return { uri: uri.replace(/^\/assets\//, '/guoyi-master-study/assets/') };
}

export const murals = {
  pipa: localArt(require('../../assets/pipa.jpg')),
  lotus: localArt(require('../../assets/lotus.jpg')),
  ensemble: localArt(require('../../assets/ensemble.jpg')),
  blossoms: localArt(require('../../assets/blossoms.jpg')),
  flute: localArt(require('../../assets/flute.jpg')),
  drum: localArt(require('../../assets/drum.jpg')),
  chart: localArt(require('../../assets/chart.jpg')),
  dawn: localArt(require('../../assets/dawn.jpg')),
  gate: localArt(require('../../assets/gate.jpg')),
  river: localArt(require('../../assets/river.jpg')),
  deer: localArt(require('../../assets/deer.jpg')),
  rosette: localArt(require('../../assets/rosette.jpg')),
  cranes: localArt(require('../../assets/cranes.jpg')),
  lantern: localArt(require('../../assets/lantern.jpg')),
  goose: localArt(require('../../assets/goose.jpg')),
};

const previews = Platform.OS === 'web' && typeof window !== 'undefined' ? window.__MURAL_PREVIEWS__ : null;

export function MuralImage({ id, size = 'full', ...props }) {
  const entry = previews?.[id];
  if (!entry) return <Image source={murals[id]} {...props} />;
  const thumb = { uri: entry.thumb };
  if (size === 'thumb') return <Image source={thumb} {...props} />;
  return (
    <ProgressiveImage
      key={id + size}
      thumb={thumb}
      card={localArt({ uri: entry.uri })}
      original={murals[id]}
      full={size === 'full'}
      {...props}
    />
  );
}

function ProgressiveImage({ thumb, card, original, full, ...props }) {
  const [stage, setStage] = useState('card');
  const sharpen = useCallback(() => setStage('original'), []);
  const skipCard = useCallback(() => setStage('fallback'), []);
  // A new Image starts with the previous layer visible, including on failed requests.
  if (stage === 'card') {
    return (
      <Image
        key="card"
        source={card}
        defaultSource={thumb}
        onLoad={full ? sharpen : undefined}
        onError={skipCard}
        {...props}
      />
    );
  }
  return (
    <Image key="full" source={original} defaultSource={stage === 'original' ? card : thumb} {...props} />
  );
}

export const serif = Platform.select({
  web: '"Songti SC", "STSong", "Noto Serif SC", SimSun, serif',
  ios: 'Songti SC',
  default: 'serif',
});

// A light tint and a shallow blur let the painted detail show through reading surfaces.
// Curved controls add a directional rim in murals.css or the system material on iOS.
export const liquid = Platform.OS === 'web' ? { dataSet: { liquid: 'clear' } } : {};
export const glass = Platform.select({
  web: {
    boxShadow:
      'inset 0 1px 0 rgba(255,255,239,.33), inset 0 -1px 0 rgba(209,251,232,.12), 0 8px 26px rgba(0,10,12,.10)',
    backgroundImage:
      'linear-gradient(129deg,rgba(249,255,253,.11),rgba(217,242,234,.015) 24%,transparent 68%,rgba(255,227,178,.055))',
  },
  default: {},
});

const hasGlass = Platform.OS === 'ios' && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

export function Frost({ intensity = 15, radius }) {
  if (Platform.OS !== 'ios') return null;
  if (radius && hasGlass) {
    return (
      <GlassView
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        colorScheme="dark"
        glassEffectStyle="clear"
      />
    );
  }
  return (
    <BlurView
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      intensity={intensity}
      tint="systemUltraThinMaterialDark"
    />
  );
}

const paths = {
  light:
    'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5M12 6.7a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6Z',
  bookmark: 'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4.5Z',
  copy: 'M8.5 10.5a2 2 0 0 1 2-2H19a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2ZM15 5.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h.5',
  pause: 'M8 5v14M16 5v14',
  play: 'M6 4v16l13-8Z',
  expand: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  close: 'M6 6l12 12M6 18 18 6',
  left: 'M15.5 5 8.5 12l7 7',
  right: 'M8.5 5l7 7-7 7',
  check: 'M4 12.5 9.5 18 20 6',
  zoom: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l5 5M10 6v8M6 10h8',
  fit: 'M3 8h5V3m8 0v5h5m0 8h-5v5m-8 0v-5H3',

  home: 'M3 10 12 3l9 7M5 10v10h14V10M10 20v-6h4v6',
  masters: 'M2 6q5-3 10 0 5-3 10 0v14q-5-3-10 0-5-3-10 0zM12 6v14M5 10q2-1 4 0M15 10q2-1 4 0',
  study: 'M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3M12 20h9',
  library: 'M3 4h4v16H3zM10 4h3v16h-3zM15 6l3-1 4 14-3 1zM3 8h4M10 16h3',
  method: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  open: 'M6 18 18 6M7 6h11v11',
  up: 'M5 14l7-7 7 7',
};

export function Icon({ name, color = '#f2d29c', size = 21, filled = false }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.65}
        fill={filled ? color : 'none'}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
