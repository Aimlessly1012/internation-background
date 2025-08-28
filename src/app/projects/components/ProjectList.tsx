'use client'
import { Alert, Pagination, Box, Typography } from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { Project } from '@/types/project'
import { ProjectTable } from './ProjectTable'
import { ProjectTableSkeleton } from './ProjectTableSkeleton'
import { EmptyState } from '@/components'

export interface ProjectListProps {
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
  searchQuery: string
  onPageChange: (page: number) => void
  onProjectView?: (project: Project) => void
  onProjectEdit?: (project: Project) => void
  onProjectDelete?: (project: Project) => void
  onProjectManageModules?: (project: Project) => void
  onCreateProject: () => void
  deleting?: boolean
}

export function ProjectList({
  projects,
  loading,
  error,
  pagination,
  searchQuery,
  onPageChange,
  onProjectView,
  onProjectEdit,
  onProjectDelete,
  onProjectManageModules,
  onCreateProject,
  deleting = false,
}: ProjectListProps) {
  // 错误提示
  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    )
  }

  // 统计信息
  const renderStats = () => {
    if (!pagination || loading) return null
    
    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" color="text.secondary">
          共找到 {pagination.total} 个项目，当前显示第 {pagination.pageIndex} 页，
          共 {pagination.totalPages} 页
        </Typography>
      </Box>
    )
  }

  // 渲染项目表格
  const renderProjectTable = () => {
    if (loading) {
      // 加载状态显示骨架屏
      return (
        <ProjectTableSkeleton rows={pagination?.pageSize || 10} />
      )
    }

    if (projects.length > 0) {
      // 显示项目列表
      return (
        <ProjectTable 
          projects={projects}
          onView={onProjectView}
          onEdit={onProjectEdit}
          onDelete={onProjectDelete}
          onManageModules={onProjectManageModules}
          loading={deleting}
        />
      )
    }

    // 空状态
    return (
      <Box sx={{ mb: 4 }}>
        <EmptyState
          title={searchQuery ? '未找到匹配的项目' : '暂无项目'}
          description={searchQuery ? '请尝试其他搜索关键词' : '点击下方按钮创建第一个项目'}
          action={!searchQuery ? {
            text: '新建项目',
            icon: <AddIcon />,
            onClick: onCreateProject,
          } : undefined}
        />
      </Box>
    )
  }

  // 渲染分页
  const renderPagination = () => {
    if (!pagination || pagination.totalPages <= 1 || loading) {
      return null
    }

    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
        <Pagination
          count={pagination.totalPages}
          page={pagination.pageIndex}
          onChange={(_, value) => onPageChange(value)}
          color="primary"
          size="large"
          showFirstButton
          showLastButton
        />
      </Box>
    )
  }

  return (
    <>
      {renderStats()}
      {renderProjectTable()}
      {renderPagination()}
    </>
  )
}
