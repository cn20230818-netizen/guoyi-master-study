import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Cloud } from './Ornaments';

function Drift({ children, duration, distance, style }) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const to = (toValue) =>
      Animated.timing(value, {
        toValue,
        duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.sin),
        isInteraction: false,
      });
    const wind = Animated.loop(Animated.sequence([to(1), to(0)]));
    wind.start();
    return () => wind.stop();
  }, [duration, value]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.37, 0.79] }),
          transform: [
            { translateX: Animated.multiply(value, distance) },
            { translateY: Animated.multiply(value, -14) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function Atmosphere({ moving }) {
  if (!moving) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Drift duration={12000} distance={-38} style={s.near}>
        <Cloud filled />
      </Drift>
      <Drift duration={15000} distance={24} style={s.far}>
        <Cloud flip />
      </Drift>
      {[0, 1, 2].map((group) => (
        <Drift
          key={group}
          duration={3400 + group * 1153}
          distance={-8 - group * 7}
          style={StyleSheet.absoluteFill}
        >
          {Array.from({ length: 9 }, (_, i) => (
            <View
              key={i}
              style={[
                s.gold,
                {
                  left: ((i * 43 + group * 17) % 88) + 9 + '%',
                  top: ((i * 17 + group * 28) % 81) + 12 + '%',
                  transform: [{ rotate: '45deg' }, { scale: 0.65 + (i % 3) / 3 }],
                },
              ]}
            />
          ))}
        </Drift>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  gold: { position: 'absolute', width: 2.5, height: 2.5, backgroundColor: '#ffdf91' },
  near: { position: 'absolute', width: '28%', height: '29%', bottom: '2%', right: '-3%' },
  far: { position: 'absolute', width: '19%', height: '28%', top: '6%', left: '13%' },
});
