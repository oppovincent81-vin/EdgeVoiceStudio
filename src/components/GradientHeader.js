import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing } from '../theme';

const GradientHeader = ({ title, subtitle, right, left }) => {
  return (
    <LinearGradient
      colors={['#1A0A3E', '#0D0D2B', '#0D0D0D']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <View style={styles.row}>
        <View style={styles.leftSlot}>{left}</View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <View style={styles.rightSlot}>{right}</View>
      </View>
      <LinearGradient
        colors={[Colors.primary, Colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.accent}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 44,
    paddingBottom: 16,
    paddingHorizontal: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSlot: {
    width: 48,
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
  },
  rightSlot: {
    width: 48,
    alignItems: 'flex-end',
  },
  title: {
    ...Typography.headlineLarge,
    color: Colors.text,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  accent: {
    height: 2,
    borderRadius: 1,
    marginTop: 12,
    opacity: 0.8,
  },
});

export default GradientHeader;
