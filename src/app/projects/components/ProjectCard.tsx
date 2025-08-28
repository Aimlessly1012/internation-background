'use client'
import {
  Card,
  CardContent,
  CardActions,
  Button,
  Typography,
  Box,
  Chip,
} from '@mui/material'
import {
  DateRange as DateIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Code as CodeIcon,
  FolderOpen as FolderIcon,
} from '@mui/icons-material'
import { Project } from '@/types/project'
import { formatDateTime } from '@/lib/date-utils'

export interface ProjectCardProps {
  project: Project
  onView?: (project: Project) => void
  onEdit?: (project: Project) => void
  onDelete?: (project: Project) => void
  onManageModules?: (project: Project) => void
  loading?: boolean
}

export function ProjectCard({ 
  project, 
  onView, 
  onEdit, 
  onDelete,
  onManageModules,
  loading = false 
}: ProjectCardProps) {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h6" component="h2">
          {project.name}
        </Typography>
        
        {/* 项目代码 */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CodeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Chip
              label={project.projectCode}
              size="small"
              variant="outlined"
              color="primary"
            />
          </Box>
        </Box>

        {/* 时间信息 */}
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 'auto' }}>
          <DateIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">
            更新于 {formatDateTime(project.updatedAt)}
          </Typography>
        </Box>
      </CardContent>
      
      <CardActions>
        {onView && (
          <Button 
            size="small" 
            startIcon={<ViewIcon />}
            onClick={() => onView(project)}
            disabled={loading}
          >
            查看
          </Button>
        )}
        {onManageModules && (
          <Button 
            size="small" 
            startIcon={<FolderIcon />}
            onClick={() => onManageModules(project)}
            disabled={loading}
            color="primary"
          >
            模块
          </Button>
        )}
        {onEdit && (
          <Button 
            size="small" 
            startIcon={<EditIcon />}
            onClick={() => onEdit(project)}
            disabled={loading}
          >
            编辑
          </Button>
        )}
        {onDelete && (
          <Button 
            size="small" 
            color="error" 
            startIcon={<DeleteIcon />}
            onClick={() => onDelete(project)}
            disabled={loading}
          >
            删除
          </Button>
        )}
      </CardActions>
    </Card>
  )
}
