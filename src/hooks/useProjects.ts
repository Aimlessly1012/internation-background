'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { 
  ProjectListResponse, 
  ProjectListParams, 
  Project, 
  CreateProjectRequest,
  CreateProjectResponse,
  DeleteProjectResponse,
  UpdateProjectRequest,
  UpdateProjectResponse
} from '@/types/project'

interface UseProjectsResult {
  projects: Project[]
  loading: boolean
  error: string | null
  pagination: {
    pageIndex: number
    pageSize: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  } | null
  fetchProjects: (params?: ProjectListParams) => Promise<void>
  refetch: () => Promise<void>
  createProject: (data: CreateProjectRequest) => Promise<Project | null>
  updateProject: (id: string, data: UpdateProjectRequest) => Promise<Project | null>
  deleteProject: (id: string) => Promise<boolean>
  creating: boolean
  updating: boolean
  deleting: boolean
}

export function useProjects(initialParams?: ProjectListParams): UseProjectsResult {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState<UseProjectsResult['pagination']>(null)
  
  // 使用 ref 来存储当前参数，避免依赖循环
  const currentParamsRef = useRef<ProjectListParams>({
    pageIndex: 1,
    pageSize: 10,
    search: '',
    ...initialParams,
  })

  const fetchProjects = useCallback(async (params?: ProjectListParams) => {
    try {
      setLoading(true)
      setError(null)

      const searchParams = new URLSearchParams()
      const finalParams = { ...currentParamsRef.current, ...params }
      
      if (finalParams.pageIndex) {
        searchParams.append('pageIndex', finalParams.pageIndex.toString())
      }
      if (finalParams.pageSize) {
        searchParams.append('pageSize', finalParams.pageSize.toString())
      }
      if (finalParams.search) {
        searchParams.append('search', finalParams.search)
      }

      const response = await fetch(`/api/project?${searchParams.toString()}`)
      const data: ProjectListResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || '获取项目列表失败')
      }

      if (data.success) {
        setProjects(data.data.items)
        setPagination(data.data.pagination)
        // 更新 ref 中的参数
        currentParamsRef.current = finalParams
      } else {
        throw new Error(data.message || '获取项目列表失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      setProjects([])
      setPagination(null)
    } finally {
      setLoading(false)
    }
  }, []) // 移除 currentParams 依赖

  const refetch = useCallback(() => {
    return fetchProjects(currentParamsRef.current)
  }, [fetchProjects])

  // 创建项目
  const createProject = useCallback(async (data: CreateProjectRequest): Promise<Project | null> => {
    try {
      setCreating(true)
      setError(null)

      const response = await fetch('/api/project/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result: CreateProjectResponse = await response.json()

      if (!response.ok) {
        throw new Error(result.message || '创建项目失败')
      }

      if (result.success && result.data) {
        // 创建成功后，刷新项目列表
        await fetchProjects({ pageIndex: 1 })
        return result.data
      } else {
        throw new Error(result.message || '创建项目失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      return null
    } finally {
      setCreating(false)
    }
  }, [fetchProjects])

  // 更新项目
  const updateProject = useCallback(async (id: string, data: UpdateProjectRequest): Promise<Project | null> => {
    try {
      setUpdating(true)
      setError(null)

      const response = await fetch(`/api/project/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result: UpdateProjectResponse = await response.json()

      if (!response.ok) {
        throw new Error(result.message || '更新项目失败')
      }

      if (result.success && result.data) {
        // 更新本地项目列表中的数据
        setProjects(prevProjects => 
          prevProjects.map(project => 
            project.id === id ? result.data! : project
          )
        )
        return result.data
      } else {
        throw new Error(result.message || '更新项目失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      return null
    } finally {
      setUpdating(false)
    }
  }, [])

  // 删除项目
  const deleteProject = useCallback(async (id: string): Promise<boolean> => {
    try {
      setDeleting(true)
      setError(null)

      const response = await fetch(`/api/project/${id}`, {
        method: 'DELETE',
      })

      const result: DeleteProjectResponse = await response.json()

      if (!response.ok) {
        throw new Error(result.message || '删除项目失败')
      }

      if (result.success) {
        // 删除成功后，刷新项目列表
        await fetchProjects(currentParamsRef.current)
        return true
      } else {
        throw new Error(result.message || '删除项目失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      return false
    } finally {
      setDeleting(false)
    }
  }, [fetchProjects])

  // 只在组件首次挂载时执行一次
  useEffect(() => {
    fetchProjects()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 故意不添加 fetchProjects 依赖，避免无限循环

  return {
    projects,
    loading,
    creating,
    updating,
    deleting,
    error,
    pagination,
    fetchProjects,
    refetch,
    createProject,
    updateProject,
    deleteProject,
  }
}
