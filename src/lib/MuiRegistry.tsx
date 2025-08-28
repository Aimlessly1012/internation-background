'use client';
import * as React from 'react';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import createEmotionCache from './createEmotionCache';
import theme from '../app/theme';
import { EmotionCache } from '@emotion/cache';

// 客户端缓存，在应用生命周期中持续存在
const clientSideEmotionCache = createEmotionCache();

interface MuiRegistryProps {
  children: React.ReactNode;
  emotionCache?: EmotionCache;
}

export default function MuiRegistry({
  children,
  emotionCache = clientSideEmotionCache,
}: MuiRegistryProps) {
  return (
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        {/* CssBaseline 用于提供一致的CSS基线 */}
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}
