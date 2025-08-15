import React from 'react';

declare module 'react-safe-area' {
  import { ReactNode } from 'react';

  export interface SafeAreaContextValue {
    top: number;
    right: number;
    bottom: number;
    left: number;
  }

  export function useSafeArea(): SafeAreaContextValue;

  export const SafeAreaProvider: React.FC<{ children: ReactNode }>;
  export const SafeAreaView: React.FC<{
    children: ReactNode;
    style?: React.CSSProperties;
  }>;
}
