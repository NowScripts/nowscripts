import React from "react";

// Professional SVG Logo for NowScripts
export const NowScriptsOfficialLogo = () => (
  <img 
    src="/nowscripts-logo-dark.png" 
    alt="NowScripts" 
    className="h-9 w-auto object-contain select-none" 
  />
);

// Professional Verified Stamp
export const NowScriptsStamp = () => (
  <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Outer dashed border */}
    <circle cx="60" cy="60" r="58" stroke="#1E3A8A" strokeWidth="1" strokeDasharray="4 4" fill="none"/>
    {/* Inner solid borders */}
    <circle cx="60" cy="60" r="52" stroke="#1E3A8A" strokeWidth="2" fill="none"/>
    <circle cx="60" cy="60" r="36" stroke="#1E3A8A" strokeWidth="1" fill="none"/>
    
    {/* Circular Text (Approximated with curved paths) */}
    <path id="curveUp" d="M 20 60 A 40 40 0 0 1 100 60" fill="transparent" />
    <text fill="#1E3A8A" fontSize="11" fontWeight="bold" letterSpacing="2">
      <textPath href="#curveUp" startOffset="50%" textAnchor="middle">NOWSCRIPTS</textPath>
    </text>
    
    <path id="curveDown" d="M 100 60 A 40 40 0 0 1 20 60" fill="transparent" />
    <text fill="#1E3A8A" fontSize="10" fontWeight="bold" letterSpacing="1">
      <textPath href="#curveDown" startOffset="50%" textAnchor="middle">CONFIRMED</textPath>
    </text>

    {/* Center Icon (Shield/Check) */}
    <path d="M60 35L45 42V55C45 68 51 80 60 85C69 80 75 68 75 55V42L60 35Z" fill="#1E3A8A"/>
    <path d="M52 58L58 64L68 50" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// HR Signature
export const HRSignature = () => (
  <svg width="150" height="60" viewBox="0 0 150 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 40 C 20 20, 30 10, 40 30 S 60 50, 70 30 S 80 10, 90 20 S 110 50, 130 30 S 140 20, 145 25" stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <path d="M80 40 C 90 30, 100 20, 110 35" stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>
);
