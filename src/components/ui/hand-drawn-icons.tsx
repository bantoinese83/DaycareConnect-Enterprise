import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
  color?: string;
}

// Hand-drawn style SVG icons with organic, imperfect lines
export const HandDrawnIcons = {
  // Children/Family Icons
  Child: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M12 4.5c1.5-0.2 2.8 1.1 2.9 2.6 0.1 1.4-0.9 2.7-2.3 2.9-1.5 0.2-2.8-1.1-2.9-2.6-0.1-1.4 0.9-2.7 2.3-2.9z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
      <path d="M6.2 21.8c-0.1-2.1 0.3-4.2 1.1-6.1 0.4-1.0 1.0-1.9 1.8-2.6 0.4-0.3 0.9-0.5 1.4-0.6 0.5-0.1 1.0-0.1 1.5 0 0.5 0.1 1.0 0.3 1.4 0.6 0.8 0.7 1.4 1.6 1.8 2.6 0.8 1.9 1.2 4.0 1.1 6.1" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
      <path d="M9 12.5c-0.5 0.2-1.0 0.1-1.4-0.2-0.4-0.3-0.6-0.8-0.5-1.3" 
            stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M15 12.5c0.5 0.2 1.0 0.1 1.4-0.2 0.4-0.3 0.6-0.8 0.5-1.3" 
            stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Daycare/Building Icons
  Daycare: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M3 21h18M5 21V9.5l7-6.2 7 6.2V21" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M9 21v-6c0-1.1 0.9-2 2-2h2c1.1 0 2 0.9 2 2v6" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
      <circle cx="9.5" cy="13.5" r="0.8" stroke={color} strokeWidth="1.5" fill="none"/>
      <circle cx="14.5" cy="13.5" r="0.8" stroke={color} strokeWidth="1.5" fill="none"/>
      <path d="M12 3.5l-1.2-1.1c-0.4-0.4-1.0-0.4-1.4 0L12 5.8l2.6-3.4c-0.4-0.4-1.0-0.4-1.4 0L12 3.5z" 
            stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Heart (for favorites/love)
  Heart: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M12 21.2c-0.3 0-0.6-0.1-0.8-0.3-2.1-1.8-4.0-3.4-5.6-5.2-1.6-1.8-2.6-3.8-2.6-6.0 0-3.3 2.7-6.0 6.0-6.0 1.6 0 3.1 0.6 4.2 1.7 0.6 0.6 1.1 1.3 1.4 2.1 0.3-0.8 0.8-1.5 1.4-2.1 1.1-1.1 2.6-1.7 4.2-1.7 3.3 0 6.0 2.7 6.0 6.0 0 2.2-1.0 4.2-2.6 6.0-1.6 1.8-3.5 3.4-5.6 5.2-0.2 0.2-0.5 0.3-0.8 0.3z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  ),

  // Star (for ratings/favorites)
  Star: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M12 2.1l2.9 6.0 6.6 0.9-4.8 4.7 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.8-4.7 6.6-0.9 2.9-6.0z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  ),

  // Message/Communication
  Message: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M21.8 11.2c0 5.4-4.4 9.8-9.8 9.8-1.7 0-3.3-0.4-4.7-1.2L2.2 21.8l2.0-5.1c-0.8-1.4-1.2-3.0-1.2-4.7 0-5.4 4.4-9.8 9.8-9.8s9.8 4.4 9.8 9.8z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <circle cx="8" cy="11" r="0.8" fill={color}/>
      <circle cx="12" cy="11" r="0.8" fill={color}/>
      <circle cx="16" cy="11" r="0.8" fill={color}/>
    </svg>
  ),

  // Calendar
  Calendar: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <rect x="3.2" y="4.8" width="17.6" height="16.2" rx="2" ry="2" 
            stroke={color} strokeWidth="2" fill="none"/>
      <path d="M16.2 2.8v4M7.8 2.8v4M3.2 9.2h17.6" 
            stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="7.8" cy="13.2" r="0.6" fill={color}/>
      <circle cx="12" cy="13.2" r="0.6" fill={color}/>
      <circle cx="16.2" cy="13.2" r="0.6" fill={color}/>
      <circle cx="7.8" cy="17.2" r="0.6" fill={color}/>
      <circle cx="12" cy="17.2" r="0.6" fill={color}/>
    </svg>
  ),

  // Settings/Gear
  Settings: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="3.2" stroke={color} strokeWidth="2" fill="none"/>
      <path d="M12 1.8c0.9 0 1.7 0.1 2.5 0.3l0.5 2.1c0.4 0.1 0.8 0.3 1.2 0.5l1.8-1.2c1.4 0.8 2.6 2.0 3.4 3.4l-1.2 1.8c0.2 0.4 0.4 0.8 0.5 1.2l2.1 0.5c0.2 0.8 0.3 1.6 0.3 2.5s-0.1 1.7-0.3 2.5l-2.1 0.5c-0.1 0.4-0.3 0.8-0.5 1.2l1.2 1.8c-0.8 1.4-2.0 2.6-3.4 3.4l-1.8-1.2c-0.4 0.2-0.8 0.4-1.2 0.5l-0.5 2.1c-0.8 0.2-1.6 0.3-2.5 0.3s-1.7-0.1-2.5-0.3l-0.5-2.1c-0.4-0.1-0.8-0.3-1.2-0.5l-1.8 1.2c-1.4-0.8-2.6-2.0-3.4-3.4l1.2-1.8c-0.2-0.4-0.4-0.8-0.5-1.2l-2.1-0.5c-0.2-0.8-0.3-1.6-0.3-2.5s0.1-1.7 0.3-2.5l2.1-0.5c0.1-0.4 0.3-0.8 0.5-1.2l-1.2-1.8c0.8-1.4 2.0-2.6 3.4-3.4l1.8 1.2c0.4-0.2 0.8-0.4 1.2-0.5l0.5-2.1c0.8-0.2 1.6-0.3 2.5-0.3z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // User/Profile
  User: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="8.2" r="4.2" stroke={color} strokeWidth="2" fill="none"/>
      <path d="M20.8 21.2c0-4.4-3.9-8.0-8.8-8.0s-8.8 3.6-8.8 8.0" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Bell (notifications)
  Bell: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M18.2 8.2c0-1.6-0.6-3.1-1.8-4.2-1.1-1.1-2.6-1.8-4.2-1.8s-3.1 0.6-4.2 1.8c-1.1 1.1-1.8 2.6-1.8 4.2 0 7.2-3.2 9.2-3.2 9.2h18.4s-3.2-2.0-3.2-9.2z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M13.7 21.2c-0.3 0.4-0.7 0.7-1.2 0.9-0.5 0.2-1.0 0.2-1.5 0s-0.9-0.5-1.2-0.9" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  ),

  // Money/Dollar
  Money: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="9.8" stroke={color} strokeWidth="2" fill="none"/>
      <path d="M12 6.2v11.6M9.2 8.2c0.5-0.9 1.4-1.2 2.8-1.2s2.3 0.3 2.8 1.2c0.3 0.5 0.3 1.1 0 1.6-0.5 0.9-1.4 1.2-2.8 1.2h-0.6c-1.4 0-2.3 0.3-2.8 1.2-0.3 0.5-0.3 1.1 0 1.6 0.5 0.9 1.4 1.2 2.8 1.2s2.3-0.3 2.8-1.2" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Document/File
  Document: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M14.2 2.2H6.2c-1.1 0-2 0.9-2 2v15.6c0 1.1 0.9 2 2 2h11.6c1.1 0 2-0.9 2-2V8.2l-5.6-6z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M14.2 2.2v6h6M8.2 13.2h7.6M8.2 17.2h7.6M8.2 9.2h3.6" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Search
  Search: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="11" cy="11" r="8.2" stroke={color} strokeWidth="2" fill="none"/>
      <path d="M21.2 21.2l-4.4-4.4" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Plus/Add
  Plus: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="9.8" stroke={color} strokeWidth="2" fill="none"/>
      <path d="M12 6.2v11.6M6.2 12h11.6" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Arrow Right
  ArrowRight: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M5.2 12h13.6M12.8 5.2l6.8 6.8-6.8 6.8" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  ),

  // Check/Checkmark
  Check: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M20.2 6.2L9.2 17.2l-5.4-5.4" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  ),

  // X/Close
  X: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M18.2 6.2l-12 12M6.2 6.2l12 12" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Menu/Hamburger
  Menu: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M3.2 12h17.6M3.2 6.2h17.6M3.2 17.8h17.6" 
            stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Home
  Home: ({ size = 24, className = '', color = 'currentColor' }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none">
      <path d="M3.2 9.2l8.8-7.2 8.8 7.2v11.6c0 0.5-0.2 1.0-0.5 1.4-0.4 0.4-0.9 0.6-1.4 0.6H5.1c-0.5 0-1.0-0.2-1.4-0.6-0.4-0.4-0.5-0.9-0.5-1.4V9.2z" 
            stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M9.2 21.8V12h5.6v9.8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  )
};

// Hand-drawn decorative elements
export const HandDrawnDecorations = {
  // Squiggly underline
  Underline: ({ width = 100, className = '' }: { width?: number; className?: string }) => (
    <svg width={width} height="8" viewBox={`0 0 ${width} 8`} className={className} fill="none">
      <path d={`M0,4 Q${width/4},1 ${width/2},4 T${width},3`} 
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  ),

  // Doodle arrow
  Arrow: ({ size = 40, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size * 0.6} viewBox={`0 0 ${size} ${size * 0.6}`} className={className} fill="none">
      <path d={`M2,${size * 0.3} Q${size * 0.3},${size * 0.1} ${size * 0.7},${size * 0.3} L${size * 0.6},${size * 0.2} M${size * 0.7},${size * 0.3} L${size * 0.6},${size * 0.4}`} 
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  ),

  // Sparkles/Stars
  Sparkles: ({ size = 60, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} fill="none">
      <path d="M15,8 L17,12 L21,10 L17,12 L15,16 L13,12 L9,10 L13,12 Z" 
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" opacity="0.7"/>
      <path d="M35,15 L36,17 L38,16 L36,17 L35,19 L34,17 L32,16 L34,17 Z" 
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" opacity="0.5"/>
      <path d="M45,25 L47,29 L51,27 L47,29 L45,33 L43,29 L39,27 L43,29 Z" 
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" opacity="0.6"/>
    </svg>
  ),

  // Hand-drawn border frame
  Frame: ({ width = 200, height = 150, className = '' }: { width?: number; height?: number; className?: string }) => (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} fill="none">
      <path d={`M5,5 Q${width/4},3 ${width/2},5 T${width-5},5 L${width-3},${height/4} Q${width-2},${height/2} ${width-3},${height*3/4} L${width-5},${height-5} Q${width*3/4},${height-3} ${width/2},${height-5} T5,${height-5} L3,${height*3/4} Q2,${height/2} 3,${height/4} Z`} 
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  )
};

export default HandDrawnIcons;
