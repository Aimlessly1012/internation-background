import { useState, useEffect, useCallback } from 'react';
import { Module } from '@/types/language';

interface UseModulesProps {
  projectId: string;
}

interface CreateModuleData {
  name: string;
  code: string;
  description?: string;
}

interface UpdateModuleData {
  name: string;
  code: string;
  description?: string;
}

export function useModules({ projectId }: UseModulesProps) {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取模块列表
  const fetchModules = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/project/${projectId}/modules`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setModules(result.data);
      } else {
        setError(result.message || '获取模块列表失败');
      }
    } catch (err) {
      setError('获取模块列表失败');
      console.error('获取模块列表失败:', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  // 创建模块
  const createModule = useCallback(async (data: CreateModuleData): Promise<Module | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/project/${projectId}/modules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        await fetchModules(); // 重新获取列表
        return result.data;
      } else {
        setError(result.message || '创建模块失败');
        return null;
      }
    } catch (err) {
      setError('创建模块失败');
      console.error('创建模块失败:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [projectId, fetchModules]);

  // 更新模块
  const updateModule = useCallback(async (moduleId: string, data: UpdateModuleData): Promise<Module | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/project/${projectId}/modules/${moduleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        await fetchModules(); // 重新获取列表
        return result.data;
      } else {
        setError(result.message || '更新模块失败');
        return null;
      }
    } catch (err) {
      setError('更新模块失败');
      console.error('更新模块失败:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [projectId, fetchModules]);

  // 删除模块
  const deleteModule = useCallback(async (moduleId: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/project/${projectId}/modules/${moduleId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        await fetchModules(); // 重新获取列表
        return true;
      } else {
        setError(result.message || '删除模块失败');
        return false;
      }
    } catch (err) {
      setError('删除模块失败');
      console.error('删除模块失败:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [projectId, fetchModules]);

  // 获取模块详情
  const getModule = useCallback(async (moduleId: string): Promise<Module | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/project/${projectId}/modules/${moduleId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        setError(result.message || '获取模块详情失败');
        return null;
      }
    } catch (err) {
      setError('获取模块详情失败');
      console.error('获取模块详情失败:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  // 初始化时获取模块列表
  useEffect(() => {
    if (projectId) {
      fetchModules();
    }
  }, [projectId, fetchModules]);

  return {
    modules,
    loading,
    error,
    fetchModules,
    createModule,
    updateModule,
    deleteModule,
    getModule,
  };
}
