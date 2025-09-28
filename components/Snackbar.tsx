// components/Snackbar.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'info';
  onHide?: () => void;
  duration?: number; // ms
};

export default function Snackbar({ visible, message, type = 'info', onHide, duration = 2400 }: Props) {
  const y = useRef(new Animated.Value(80)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(y, { toValue: 0, useNativeDriver: true }).start(() => {
        const timer = setTimeout(() => {
          Animated.timing(y, { toValue: 80, duration: 200, useNativeDriver: true }).start(() => onHide?.());
        }, duration);
        return () => clearTimeout(timer);
      });
    }
  }, [visible]);

  const bg =
    type === 'success' ? '#166534' :
    type === 'error'   ? '#7f1d1d' :
                         '#1e293b';

  if (!visible) return null;
  return (
    <View pointerEvents="none" style={styles.container}>
      <Animated.View style={[styles.snack, { backgroundColor: bg, transform: [{ translateY: y }] }]}>
        <Text style={styles.text}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' },
  snack: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, elevation: 5, maxWidth: '92%' },
  text: { color: '#fff' },
});
