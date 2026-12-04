import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { OliveTheme } from '@/constants/theme';

interface AuthInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  isPassword?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onFocus?: () => void;
  onBlur?: () => void;
  error?: string;
  fieldBg?: string;
  placeholderColor?: string;
  inkColor?: string;
}

export const AuthInput = React.memo(function AuthInput({
  label,
  value,
  onChangeText,
  placeholder,
  isPassword = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  onFocus,
  onBlur,
  error,
  fieldBg,
  placeholderColor,
  inkColor = OliveTheme.ink,
}: AuthInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  return (
    <View style={styles.container}>
      {label ? <Text style={[styles.label, { color: inkColor }]}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrapper,
          { backgroundColor: fieldBg || '#A2DB04' },
          isFocused ? styles.inputFocused : null,
          error ? styles.inputError : null,
        ]}>
        <TextInput
          style={[styles.textInput, { color: inkColor }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor || '#4C6B00'}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {isPassword && (
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
            <Text style={[styles.eyeText, { color: inkColor }]}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
    width: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    marginLeft: 4,
    opacity: 0.9,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 18,
    paddingHorizontal: 18,
    position: 'relative',
  },
  inputFocused: {
    borderColor: OliveTheme.ink,
  },
  inputError: {
    borderColor: '#A3261B',
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 15.5,
    fontWeight: '500',
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  eyeButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
  },
  eyeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8C1D13',
    marginTop: 3,
    marginLeft: 6,
  },
});
