"use client";
import { useState, useEffect, useCallback } from "react";
import { Language, CreateLanguageRequest, BatchDeleteLanguagesRequest } from "@/types/language";

export interface UseLanguagesReturn {
  languages: Language[];
  loading: boolean;
  error: string | null;
  creating: boolean;
  deleting: boolean;
  batchDeleting: boolean;
  fetchLanguages: () => Promise<void>;
  createLanguage: (data: CreateLanguageRequest) => Promise<boolean>;
  deleteLanguage: (languageId: string) => Promise<boolean>;
  batchDeleteLanguages: (languageIds: string[]) => Promise<boolean>;
}

export function useLanguages(projectId: string): UseLanguagesReturn {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // 获取语言列表
  const fetchLanguages = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/project/${projectId}/language`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "获取语言列表失败");
      }

      if (data.success) {
        setLanguages(data.data || []);
      } else {
        throw new Error(data.message || "获取语言列表失败");
      }
    } catch (err) {
      console.error("获取语言列表失败:", err);
      setError(err instanceof Error ? err.message : "获取语言列表失败");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  // 创建语言
  const createLanguage = useCallback(
    async (data: CreateLanguageRequest): Promise<boolean> => {
      if (!projectId) return false;

      try {
        setCreating(true);
        setError(null);

        const response = await fetch(`/api/project/${projectId}/language`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "创建语言失败");
        }

        if (result.success && result.data) {
          // 添加新语言到列表
          setLanguages((prev) => [result.data, ...prev]);
          return true;
        } else {
          throw new Error(result.message || "创建语言失败");
        }
      } catch (err) {
        console.error("创建语言失败:", err);
        setError(err instanceof Error ? err.message : "创建语言失败");
        return false;
      } finally {
        setCreating(false);
      }
    },
    [projectId]
  );

  // 删除语言
  const deleteLanguage = useCallback(
    async (languageId: string): Promise<boolean> => {
      if (!projectId) return false;

      try {
        setDeleting(true);
        setError(null);

        const response = await fetch(
          `/api/project/${projectId}/language/${languageId}`,
          {
            method: "DELETE",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "删除语言失败");
        }

        if (result.success) {
          // 从列表中移除已删除的语言
          setLanguages((prev) => prev.filter((lang) => lang.id !== languageId));
          return true;
        } else {
          throw new Error(result.message || "删除语言失败");
        }
      } catch (err) {
        console.error("删除语言失败:", err);
        setError(err instanceof Error ? err.message : "删除语言失败");
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [projectId]
  );

  // 初始化时获取语言列表
  useEffect(() => {
    fetchLanguages();
  }, [fetchLanguages]);

  // 批量删除语言
  const batchDeleteLanguages = useCallback(
    async (languageIds: string[]): Promise<boolean> => {
      if (!projectId || languageIds.length === 0) return false;

      try {
        setBatchDeleting(true);
        setError(null);

        const response = await fetch(`/api/project/${projectId}/language/batch-delete`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ languageIds }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || '批量删除语言失败');
        }

        if (!data.success) {
          throw new Error(data.message || '批量删除语言失败');
        }

        // 刷新语言列表
        await fetchLanguages();
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '批量删除语言失败';
        setError(errorMessage);
        console.error('批量删除语言失败:', error);
        return false;
      } finally {
        setBatchDeleting(false);
      }
    },
    [projectId, fetchLanguages]
  );

  return {
    languages,
    loading,
    error,
    creating,
    deleting,
    batchDeleting,
    fetchLanguages,
    createLanguage,
    deleteLanguage,
    batchDeleteLanguages,
  };
}
