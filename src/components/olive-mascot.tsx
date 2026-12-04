import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

export interface OliveMascotProps {
  role?: 'student' | 'teacher' | 'parent';
  pupilX?: number; // range -11 to 11
  pupilY?: number; // range -9 to 9
  isPasswordFocused?: boolean;
}

export const OliveMascot = React.memo(function OliveMascot({
  role = 'student',
  pupilX = 0,
  pupilY = 0,
  isPasswordFocused = false,
}: OliveMascotProps) {
  // If password field is focused, pupils shyly look away / down-right
  const effectiveX = isPasswordFocused ? 8 : pupilX;
  const effectiveY = isPasswordFocused ? 6 : pupilY;

  return (
    <View style={styles.artContainer}>
      <Svg viewBox="0 0 330 215" style={styles.svg} preserveAspectRatio="xMidYMid meet">
        {/* Background floating deco circles */}
        {role === 'teacher' && (
          <>
            <Circle cx="60" cy="40" r="26" fill="#8A9CFF" />
            <Circle cx="270" cy="60" r="20" fill="#0A1238" />
          </>
        )}
        {role === 'student' && (
          <>
            <Circle cx="55" cy="45" r="28" fill="#B2EC05" />
            <Circle cx="275" cy="55" r="18" fill="#0A1238" />
          </>
        )}
        {role === 'parent' && (
          <>
            <Circle cx="60" cy="38" r="26" fill="#B2EC05" />
            <Circle cx="270" cy="50" r="18" fill="#0A1238" />
            <Circle cx="238" cy="30" r="16" fill="#8A9CFF" />
          </>
        )}

        {/* Mascot Body Shape */}
        {role === 'parent' && (
          <Path d="M-10 215V150Q30 70 165 70Q300 70 340 150V215Z" fill="#B2EC05" />
        )}
        {role === 'teacher' && (
          <Path d="M-10 215V150Q30 70 165 70Q300 70 340 150V215Z" fill="#A2DB04" />
        )}
        {role === 'student' && (
          <Path d="M-10 215V150Q30 70 165 70Q300 70 340 150V215Z" fill="#7B8EF5" />
        )}

        {/* Olive Leaf Sprouts at top of head */}
        <Path d="M160 72c-10-14-2-24 8-22 10 2 10 14-8 22z" fill="#FFFAE6" />
        <Path d="M168 70c8-14 20-18 26-10 4 8-8 16-26 10z" fill="#FFFAE6" />

        {/* Left Eye */}
        <Circle cx="120" cy="120" r="36" fill="#FFFFFF" />
        <G transform={`translate(${effectiveX}, ${effectiveY})`}>
          <Circle cx="120" cy="122" r="20" fill="#0A1238" />
          <Circle cx="114" cy="114" r="7" fill="#FFFFFF" />
        </G>

        {/* Right Eye */}
        <Circle cx="210" cy="120" r="36" fill="#FFFFFF" />
        <G transform={`translate(${effectiveX}, ${effectiveY})`}>
          <Circle cx="210" cy="122" r="20" fill="#0A1238" />
          <Circle cx="204" cy="114" r="7" fill="#FFFFFF" />
        </G>

        {/* Eyebrows */}
        <Path
          d="M100 78q18-12 34 0M196 78q16-12 34 0"
          stroke="#0A1238"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />

        {/* Nostril Dots */}
        <Circle cx="159" cy="164" r="3.5" fill="#0A1238" />
        <Circle cx="173" cy="164" r="3.5" fill="#0A1238" />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  artContainer: {
    height: 215,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  svg: {
    width: '100%',
    height: '100%',
  },
});
