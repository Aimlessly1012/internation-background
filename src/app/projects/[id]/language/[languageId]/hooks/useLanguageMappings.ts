"use client";
import { useState, useEffect, useCallback } from "react";
import { 
  LanguageMapping, 
  CreateLanguageMappingRequest, 
  UpdateLanguageMappingRequest,
  BatchImportLanguageMappingRequest,
} from "@/types/language";

export interface UseLanguageMappingsReturn {
  mappings: LanguageMapping[];
  loading: boolean;
  error: string | null;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
  importing: boolean;
  fetchMappings: () => Promise<void>;
  createMapping: (data: CreateLanguageMappingRequest) => Promise<boolean>;
  updateMapping: (mappingId: string, data: UpdateLanguageMappingRequest) => Promise<boolean>;
  deleteMapping: (mappingId: string) => Promise<boolean>;
  batchImportMappings: (mappings: Array<{ localeKey: string; localeName: string }>) => Promise<boolean>;
}

export function useLanguageMappings(
  projectId: string, 
  languageId: string
): UseLanguageMappingsReturn {
  const [mappings, setMappings] = useState<LanguageMapping[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);

  // 获取映射列表
  const fetchMappings = useCallback(async () => {
    if (!projectId || !languageId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/project/${projectId}/language/${languageId}/mapping`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "获取语言映射列表失败");
      }

      if (data.success) {
        setMappings(data.data || []);
      } else {
        throw new Error(data.message || "获取语言映射列表失败");
      }
    } catch (err) {
      console.error("获取语言映射列表失败:", err);
      setError(err instanceof Error ? err.message : "获取语言映射列表失败");
    } finally {
      setLoading(false);
    }
  }, [projectId, languageId]);

  // 创建映射
  const createMapping = useCallback(
    async (data: CreateLanguageMappingRequest): Promise<boolean> => {
      if (!projectId || !languageId) return false;

      try {
        setCreating(true);
        setError(null);

        const response = await fetch(`/api/project/${projectId}/language/${languageId}/mapping`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "创建语言映射失败");
        }

        if (result.success && result.data) {
          // 添加新映射到列表
          setMappings((prev) => [result.data, ...prev]);
          return true;
        } else {
          throw new Error(result.message || "创建语言映射失败");
        }
      } catch (err) {
        console.error("创建语言映射失败:", err);
        setError(err instanceof Error ? err.message : "创建语言映射失败");
        return false;
      } finally {
        setCreating(false);
      }
    },
    [projectId, languageId]
  );

  // 更新映射
  const updateMapping = useCallback(
    async (mappingId: string, data: UpdateLanguageMappingRequest): Promise<boolean> => {
      if (!projectId || !languageId) return false;

      try {
        setUpdating(true);
        setError(null);

        const response = await fetch(
          `/api/project/${projectId}/language/${languageId}/mapping/${mappingId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "更新语言映射失败");
        }

        if (result.success && result.data) {
          // 更新本地映射列表中的数据
          setMappings((prev) =>
            prev.map((mapping) =>
              mapping.id === mappingId ? result.data! : mapping
            )
          );
          return true;
        } else {
          throw new Error(result.message || "更新语言映射失败");
        }
      } catch (err) {
        console.error("更新语言映射失败:", err);
        setError(err instanceof Error ? err.message : "更新语言映射失败");
        return false;
      } finally {
        setUpdating(false);
      }
    },
    [projectId, languageId]
  );

  // 删除映射
  const deleteMapping = useCallback(
    async (mappingId: string): Promise<boolean> => {
      if (!projectId || !languageId) return false;

      try {
        setDeleting(true);
        setError(null);

        const response = await fetch(
          `/api/project/${projectId}/language/${languageId}/mapping/${mappingId}`,
          {
            method: "DELETE",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "删除语言映射失败");
        }

        if (result.success) {
          // 从列表中移除已删除的映射
          setMappings((prev) => prev.filter((mapping) => mapping.id !== mappingId));
          return true;
        } else {
          throw new Error(result.message || "删除语言映射失败");
        }
      } catch (err) {
        console.error("删除语言映射失败:", err);
        setError(err instanceof Error ? err.message : "删除语言映射失败");
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [projectId, languageId]
  );

  // 批量导入映射
  const batchImportMappings = useCallback(
    async (mappings: Array<{ localeKey: string; localeName: string }>): Promise<boolean> => {
      if (!projectId || !languageId) return false;

      try {
        setImporting(true);
        setError(null);

        const response = await fetch(
          `/api/project/${projectId}/language/${languageId}/mapping/batch`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ mappings }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "批量导入语言映射失败");
        }

        if (result.success) {
          // 重新获取映射列表以确保数据同步
          await fetchMappings();
          return true;
        } else {
          throw new Error(result.message || "批量导入语言映射失败");
        }
      } catch (err) {
        console.error("批量导入语言映射失败:", err);
        setError(err instanceof Error ? err.message : "批量导入语言映射失败");
        return false;
      } finally {
        setImporting(false);
      }
    },
    [projectId, languageId, fetchMappings]
  );

  // 初始化时获取映射列表
  useEffect(() => {
    fetchMappings();
  }, [fetchMappings]);

  return {
    mappings,
    loading,
    error,
    creating,
    updating,
    deleting,
    importing,
    fetchMappings,
    createMapping,
    updateMapping,
    deleteMapping,
    batchImportMappings,
  };
}
