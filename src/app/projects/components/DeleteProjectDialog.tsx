'use client'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material'
import { Warning as WarningIcon } from '@mui/icons-material'
import { Project } from '@/types/project'

export interface DeleteProjectDialogProps {
  open: boolean
  project: Project | null
  loading: boolean
  onClose: () => void
  onConfirm: (projectId: string) => Promise<void>
}

export function DeleteProjectDialog({
  open,
  project,
  loading,
  onClose,
  onConfirm,
}: DeleteProjectDialogProps) {
  const handleConfirm = async () => {
    if (project) {
      await onConfirm(project.id)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onClose()
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="error" />
          <Typography variant="h6" component="div">
            删除项目
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>注意：</strong>此操作无法撤销！
          </Typography>
        </Alert>

        {project && (
          <Box>
            <Typography variant="body1" sx={{ mb: 2 }}>
              您确定要删除以下项目吗？
            </Typography>
            
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 2 }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                {project.name}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" gutterBottom>
                项目代码：{project.projectCode}
              </Typography>
              
              <Typography variant="caption" color="text.secondary">
                创建时间：{new Date(project.createdAt).toLocaleString('zh-CN')}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary">
              删除后，项目的所有数据都将被永久删除。
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button 
          onClick={handleClose}
          disabled={loading}
        >
          取消
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="error"
          disabled={loading || !project}
          startIcon={loading ? <CircularProgress size={16} /> : undefined}
        >
          {loading ? '删除中...' : '确认删除'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
