"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  FormControl,
  FormLabel,
  FormHelperText,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Edit as EditIcon } from "@mui/icons-material";
import { Project, UpdateProjectRequest } from "@/types/project";

export interface EditProjectModalProps {
  open: boolean;
  project: Project | null;
  onClose: () => void;
  onSubmit: (id: string, data: UpdateProjectRequest) => Promise<void>;
  loading: boolean;
}

export function EditProjectModal({
  open,
  project,
  onClose,
  onSubmit,
  loading,
}: EditProjectModalProps) {
  const [formData, setFormData] = useState<UpdateProjectRequest>({
    name: "",
    projectCode: "",
  });
  const [errors, setErrors] = useState<{
    name?: string;
    projectCode?: string;
  }>({});
  const [apiError, setApiError] = useState("");

  // 当项目数据更新时，更新表单数据
  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        projectCode: project.projectCode,
      });
      setErrors({});
      setApiError("");
    }
  }, [project]);

  // 重置表单
  const resetForm = () => {
    if (project) {
      setFormData({
        name: project.name,
        projectCode: project.projectCode,
      });
    }
    setErrors({});
    setApiError("");
  };

  // 处理关闭
  const handleClose = () => {
    if (!loading) {
      resetForm();
      onClose();
    }
  };

  // 验证表单
  const validateForm = (): boolean => {
    const newErrors: {
      name?: string;
      projectCode?: string;
    } = {};

    // 验证项目名称
    if (!formData.name.trim()) {
      newErrors.name = "项目名称不能为空";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "项目名称不能超过100个字符";
    }

    // 验证项目代码
    if (!formData.projectCode.trim()) {
      newErrors.projectCode = "项目代码不能为空";
    } else if (formData.projectCode.trim().length > 50) {
      newErrors.projectCode = "项目代码不能超过50个字符";
    } else {
      // 验证项目代码格式
      const codeRegex = /^[a-zA-Z0-9_-]+$/;
      if (!codeRegex.test(formData.projectCode.trim())) {
        newErrors.projectCode = "项目代码只能包含字母、数字、下划线和连字符";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理提交
  const handleSubmit = async () => {
    if (!project || !validateForm()) return;

    setApiError("");

    try {
      await onSubmit(project.id, {
        name: formData.name.trim(),
        projectCode: formData.projectCode.trim(),
      });
      onClose();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "更新项目失败，请重试"
      );
    }
  };

  // 处理键盘事件
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !loading) {
      handleSubmit();
    }
  };

  // 检查是否有修改
  const hasChanges = project && (
    formData.name.trim() !== project.name ||
    formData.projectCode.trim() !== project.projectCode
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 },
      }}
    >
      <DialogTitle>
        <Typography variant="h6" component="div">
          编辑项目
        </Typography>
        {project && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            项目 ID: {project.id}
          </Typography>
        )}
      </DialogTitle>

      <DialogContent>
        <Box sx={{ pt: 1 }}>
          {/* API 错误提示 */}
          {apiError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {apiError}
            </Alert>
          )}

          {/* 项目名称 */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <FormLabel required>项目名称</FormLabel>
            <TextField
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入项目名称"
              error={!!errors.name}
              disabled={loading}
              autoFocus
              sx={{ mt: 1 }}
            />
            {errors.name && (
              <FormHelperText error>{errors.name}</FormHelperText>
            )}
          </FormControl>

          {/* 项目代码 */}
          <FormControl fullWidth>
            <FormLabel required>项目代码</FormLabel>
            <TextField
              value={formData.projectCode}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, projectCode: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入项目代码，如：my-project"
              error={!!errors.projectCode}
              disabled={loading}
              sx={{ mt: 1 }}
            />
            {errors.projectCode && (
              <FormHelperText error>{errors.projectCode}</FormHelperText>
            )}
            <FormHelperText>
              项目代码用于唯一标识项目，只能包含字母、数字、下划线和连字符，不超过50个字符
            </FormHelperText>
          </FormControl>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={handleClose} disabled={loading}>
          取消
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={
            loading || 
            !formData.name.trim() || 
            !formData.projectCode.trim() ||
            !hasChanges
          }
          startIcon={loading ? <CircularProgress size={16} /> : <EditIcon />}
        >
          {loading ? "更新中..." : "更新项目"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
