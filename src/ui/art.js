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
};

export const serif = Platform.select({
  web: '"Songti SC", "STSong", "Noto Serif SC", SimSun, serif',
  ios: 'Songti SC',
  default: 'serif',
});

export const glass = Platform.select({
  web: {
    backdropFilter: 'saturate(138%) blur(21px)',
    WebkitBackdropFilter: 'saturate(138%) blur(21px)',
    boxShadow: 'inset 0 1px 0 rgba(255,245,203,.11), 0 8px 26px rgba(0,12,12,.12)',
    backgroundImage: 'linear-gradient(125deg,rgba(255,249,220,.055),rgba(255,255,255,0) 65%)',
  },
  default: {},
});

export function Frost({ intensity = 38 }) {
  return <BlurView pointerEvents="none" style={StyleSheet.absoluteFill} intensity={intensity} tint="dark" />;
}

const paths = {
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
