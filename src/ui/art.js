import { Platform, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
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

export const serif = Platform.select({
  web: '"Songti SC", "STSong", "Noto Serif SC", SimSun, serif',
  ios: 'Songti SC',
  default: 'serif',
});

// A single refraction pass keeps the detail in the mural visible through the glass.
export const glass = Platform.select({
  web: {
    backdropFilter: 'saturate(140%) blur(8px)',
    WebkitBackdropFilter: 'saturate(140%) blur(8px)',
    boxShadow:
      'inset 0 1px 0 rgba(255,255,226,.18), inset 0 -1px 0 rgba(202,248,226,.07), 0 10px 34px rgba(0,10,12,.13)',
    backgroundImage:
      'linear-gradient(121deg,rgba(246,255,249,.13),rgba(206,244,239,.019) 32%,rgba(255,255,255,0) 62%,rgba(255,232,193,.05))',
  },
  default: {},
});

export function Frost({ intensity = 27 }) {
  if (Platform.OS !== 'ios') return null;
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

export function Icon({ name, color = '#f2d29c', size = 21 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.65}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
