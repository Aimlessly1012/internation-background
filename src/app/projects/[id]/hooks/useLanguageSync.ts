import { useState, useCallback } from 'react';
import {
  SyncMappingsFromLanguageRequest,
  SyncMappingsFromLanguageResponse,
} from '@/types/language';

interface UseLanguageSyncReturn {
  syncing: boolean;
  syncMappingsFromLanguage: (
    projectId: string,
    request: SyncMappingsFromLanguageRequest
  ) => Promise<SyncMappingsFromLanguageResponse | null>;
}

export function useLanguageSync(): UseLanguageSyncReturn {
  const [syncing, setSyncing] = useState(false);

  const syncMappingsFromLanguage = useCallback(
    async (
      projectId: string,
      request: SyncMappingsFromLanguageRequest
    ): Promise<SyncMappingsFromLanguageResponse | null> => {
      try {
        setSyncing(true);

        const response = await fetch(`/api/project/${projectId}/language/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || '同步失败');
        }

        if (!data.success) {
          throw new Error(data.message || '同步失败');
        }

        // 构造完整的响应对象
        const result: SyncMappingsFromLanguageResponse = {
          success: true,
          data: data.data,
          message: data.message,
        };

        return result;
      } catch (error) {
        console.error('同步映射失败:', error);
        throw error;
      } finally {
        setSyncing(false);
      }
    },
    []
  );

  return {
    syncing,
    syncMappingsFromLanguage,
  };
}
