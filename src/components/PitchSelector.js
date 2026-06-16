import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { PITCH_OPTIONS } from '../constants';
import { Colors, Typography, Spacing, Radius } from '../theme';

const PitchSelector = ({ value, onChange, label = 'Pitch' }) => {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {PITCH_OPTIONS.map((opt) => {
          const isSelected = opt.value === value;
          const iconMap = { Low: 'arrow-downward', Normal: 'remove', High: 'arrow-upward' };
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onChange(opt.value)}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={iconMap[opt.label]}
                size={16}
                color={isSelected ? '#FFF' : Colors.textSecondary}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 4,
  },
  chipSelected: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primary,
  },
  chipText: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default React.memo(PitchSelector);
