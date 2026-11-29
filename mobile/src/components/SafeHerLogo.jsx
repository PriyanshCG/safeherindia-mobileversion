// SafeHerLogo — renders the official SVG logo using react-native-svg.
// Props: size (default 80), showGradient (default true for colored bg).
import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Rect, Circle, G, Path, } from 'react-native-svg';
// Official SafeHer India logo with gradient background and guardian icon
export default function SafeHerLogo({ size = 80, showBackground = true }) {
    const r = (size / 512) * 112; // border-radius proportional to size
    return (<Svg viewBox="0 0 512 512" width={size} height={size} fill="none">
      <Defs>
        <LinearGradient id="sg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#763856"/>
          <Stop offset="50%" stopColor="#8B4668"/>
          <Stop offset="100%" stopColor="#C94A7D"/>
        </LinearGradient>
      </Defs>

      {/* Rounded square background */}
      {showBackground && (<Rect width="512" height="512" rx="112" fill="url(#sg)"/>)}

      {/* Soft glow circle */}
      <Circle cx="256" cy="256" r="168" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="4"/>

      {/* Guardian figure icon */}
      <G transform="translate(112, 112) scale(4.5)">
        {/* Left petal / wing */}
        <Path d="M32 54C16 49 10 36 12 22C20 26 26 35 28 46" fill="#FFFFFF" fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Right petal / wing */}
        <Path d="M32 54C48 49 54 36 52 22C44 26 38 35 36 46" fill="#FFFFFF" fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Crown arc */}
        <Path d="M21 25C23 15 27.5 10.5 32 8.5C36.5 10.5 41 15 43 25" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
        {/* Head */}
        <Circle cx="32" cy="22.5" r="4.2" fill="#FFD9E2"/>
        {/* Body */}
        <Path d="M27 33C27 29.2 37 29.2 37 33L34.2 46.5C33.5 49 30.5 49 29.8 46.5L27 33Z" fill="#FFD9E2"/>
      </G>
    </Svg>);
}
