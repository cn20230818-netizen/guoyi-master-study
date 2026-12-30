import { forwardRef, useImperativeHandle, useState } from 'react';
import { glass, Icon } from './art';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

const gilt = '#f5cf90';

export function Lotus({ size = 26, color = gilt }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" accessible={false}>
      <G stroke={color} strokeWidth={1.15} fill="none">
        {Array.from({ length: 8 }, (_, i) => (
          <G key={i} transform={'rotate(' + i * 45 + ' 30 30)'}>
            <Path d="M30 26Q18 19 30 3Q42 19 30 26ZM30 23Q26 18 30 11Q34 18 30 23Z" />
            <Circle cx="39" cy="8.3" r="1.15" fill={color} />
          </G>
        ))}
        <Circle cx={30} cy={30} r={7} fill="#a04630" />
        <Circle cx={30} cy={30} r={2.8} fill={color} />
      </G>
    </Svg>
  );
}

// Three interlocking cloud heads with a long, tapering auspicious tail.
export function Cloud({ color = gilt, flip = false, filled = false }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 270 94" accessible={false}>
      <G
        transform={flip ? 'translate(270 0) scale(-1 1)' : undefined}
        stroke={color}
        strokeWidth={1.45}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <Path
          fill={filled ? '#ab7850' : color}
          fillOpacity={filled ? 0.32 : 0.045}
          d="M3 75C30 67 44 47 78 47C101 47 106 53 127 42C123 26 142 12 158 20C173-5 210 3 211 27C236 13 260 31 250 50C242 66 222 64 214 55C196 78 168 73 154 63C137 51 123 71 99 71C66 71 44 61 3 75Z"
        />
        <Path d="M6 75C40 61 59 54 85 58S146 50 153 39C157 31 146 26 142 33C138 41 149 47 156 42C170 31 155 17 143 22C130 27 123 41 137 48M162 23C177 14 195 19 194 34C193 48 170 51 170 37C170 29 181 26 183 33C184 37 179 40 177 36M175 14C192 5 208 17 205 34C200 62 154 49 167 37M204 38C225 25 247 24 243 43C240 55 223 57 220 47C218 39 229 35 232 41C234 46 229 48 227 45M196 52C172 64 165 48 154 49C133 49 122 67 89 64M245 56C263 48 261 35 254 30M196 68C164 85 150 61 136 70C117 82 91 83 64 75M139 76C126 85 101 87 88 84" />
        <Path
          strokeWidth="1"
          d="M18 58Q47 37 81 41T116 40M50 39Q69 31 96 35M211 14L218 8M218 20L232 14M140 14L125 10"
        />
      </G>
    </Svg>
  );
}

export function ChapterRule() {
  return (
    <View pointerEvents="none" style={s.rule}>
      <View style={s.line} />
      <Lotus size={18} />
    </View>
  );
}

export function Colophon() {
  return (
    <View pointerEvents="none" style={s.end}>
      <View style={s.line} />
      <View style={s.wisp}>
        <Cloud />
      </View>
      <Lotus size={34} />
      <View style={s.wisp}>
        <Cloud flip />
      </View>
      <View style={s.line} />
    </View>
  );
}

export function Corner({ opposite }) {
  return (
    <View pointerEvents="none" style={[s.corner, opposite && s.opposite]}>
      <Svg width="86" height="56" viewBox="0 0 86 56" accessible={false}>
        <G stroke={gilt} strokeWidth="1" fill="none" strokeLinecap="round">
          <Path d="M1 54V26A25 25 0 0 1 26 1H78M7 39V27C7 16 17 7 27 7H48M7 29C8 18 22 21 17 27C15 30 11 27 14 25M30 7C17 8 21 22 27 17C30 14 26 11 25 14M21 21Q23 32 34 34Q32 23 21 21Z" />
          <Circle cx="83" cy="1.5" r="1" fill={gilt} />
          <Circle cx="20" cy="20" r="1.8" fill={gilt} />
        </G>
      </Svg>
    </View>
  );
}

// Keep frequent scroll events local to the progress indicator.
export const BackToTop = forwardRef(function BackToTop({ compact, top }, ref) {
  const [percent, setPercent] = useState(null);
  useImperativeHandle(
    ref,
    () => ({
      update({ contentOffset, layoutMeasurement, contentSize }) {
        const range = contentSize.height - layoutMeasurement.height;
        const fraction = range > 0 ? Math.min(1, contentOffset.y / range) : 0;
        setPercent(contentOffset.y > 460 ? Math.round(fraction * 100) : null);
      },
      reset() {
        setPercent(null);
      },
    }),
    [],
  );
  if (percent == null) return null;
  const circle = Math.PI * 42;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="回到页首"
      onPress={top}
      style={[s.backTop, { bottom: compact ? 94 : 30 }]}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 48 48" accessible={false}>
          <Circle cx={24} cy={24} r={21} stroke="#f3dfb047" strokeWidth={1} fill="none" />
          <Circle
            cx={24}
            cy={24}
            r={21}
            transform="rotate(-90 24 24)"
            stroke={gilt}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={[circle, circle]}
            strokeDashoffset={circle * (1 - percent / 100)}
          />
        </Svg>
      </View>
      <Icon name="up" size={23} />
    </Pressable>
  );
});

const s = StyleSheet.create({
  backTop: {
    ...glass,
    position: 'absolute',
    right: 15,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(7,36,34,.75)',
    borderWidth: 1,
    borderColor: '#f3dfb069',
  },
  line: { height: StyleSheet.hairlineWidth, flex: 1, backgroundColor: '#f7d89e77' },
  rule: { flex: 1, flexDirection: 'row', gap: 7, alignItems: 'center', opacity: 0.73 },
  end: { flexDirection: 'row', gap: 10, alignItems: 'center', opacity: 0.9, width: '100%' },
  wisp: { width: 78, height: 30 },
  corner: { position: 'absolute', top: 9, left: 9, opacity: 0.78 },
  opposite: { left: undefined, top: undefined, right: 9, bottom: 9, transform: [{ rotate: '180deg' }] },
});
