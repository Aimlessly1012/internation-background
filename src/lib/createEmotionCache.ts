import createCache from '@emotion/cache';

const isBrowser = typeof document !== 'undefined';

// 在客户端，每次都创建新的缓存
// 在服务端，为了保持一致性，使用同一个缓存
export default function createEmotionCache() {
  let insertionPoint;

  if (isBrowser) {
    const emotionInsertionPoint = document.querySelector(
      'meta[name="emotion-insertion-point"]'
    );
    insertionPoint = emotionInsertionPoint ?? undefined;
  }

  return createCache({
    key: 'mui-style',
    insertionPoint: insertionPoint as HTMLElement | undefined,
  });
}
