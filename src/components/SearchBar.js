import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { borderRadius, shadows } from '../theme/spacing';

const SearchBar = ({ value, onChangeText, onFilterPress, placeholder = 'Search tasks...' }) => {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: isFocused ? colors.primary : colors.border,
        },
        shadows.sm,
      ]}
    >
      <Ionicons
        name="search"
        size={22}
        color={isFocused ? colors.primary : colors.textMuted}
        style={styles.icon}
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.textPrimary }]}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        returnKeyType="search"
      />

      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="close-circle" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      ) : null}

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <TouchableOpacity onPress={onFilterPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="options" size={22} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius['2xl'],
    borderWidth: 1.5,
    paddingHorizontal: 16,
    height: 54,
    gap: 10,
  },
  icon: {},
  input: {
    flex: 1,
    fontSize: 17,
    paddingVertical: 0,
  },
  divider: {
    width: 1,
    height: 26,
    marginHorizontal: 2,
  },
});

export default SearchBar;
