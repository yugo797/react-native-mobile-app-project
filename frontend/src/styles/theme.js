export const COLORS_LIGHT = {
  primary: '#4682B4',
  secondary: '#32CD32',
  background: '#f8f8f8',
  card: '#fff',
  text: '#222',
  muted: '#888',
  placeholder: '#888',
};

export const COLORS_DARK = {
  primary: '#4682B4',
  secondary: '#32CD32',
  background: '#181818',
  card: '#232323',
  text: '#f9f9f9',
  muted: '#aaa',
  placeholder: '#aaa',
};

import { useColorScheme } from 'react-native';

export function useThemeColors() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? COLORS_DARK : COLORS_LIGHT;
}

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
};

export const FONT = {
  regular: 16,
  large: 20,
  small: 12,
};

import { StyleSheet } from 'react-native';

export function makeSimpleStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: colors.background,
    },
    header: {
      fontSize: 22,
      fontWeight: 'bold',
      marginBottom: 16,
      color: colors.text,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.muted,
      borderRadius: 6,
      padding: 10,
      marginBottom: 12,
      backgroundColor: colors.card,
      color: colors.text,
    },
    button: {
      marginVertical: 8,
    },
    label: {
      fontSize: 16,
      marginBottom: 6,
      color: colors.text,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 8,
      padding: 16,
      marginVertical: 8,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    text: {
      fontSize: 16,
      color: colors.text,
    },
    muted: {
      color: colors.muted,
      fontSize: 14,
    },
  });
}
