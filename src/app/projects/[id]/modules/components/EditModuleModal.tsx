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
import { Module } from "@/types/language";

export interface EditModuleData {
  name: string;
  code: string;
  description?: string;
}

export interface EditModuleModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (moduleId: string, data: EditModuleData) => Promise<void>;
  loading: boolean;
  module: Module | null;
}

export function EditModuleModal({
  open,
  onClose,
  onSubmit,
  loading,
  module,
}: EditModuleModalProps) {
  const [formData, setFormData] = useState<EditModuleData>({
    name: "",
    code: "",
    description: "",
  });
  const [errors, setErrors] = useState<{
    name?: string;
    code?: string;
  }>({});
  const [apiError, setApiError] = useState("");

  // 当模块数据变化时，更新表单数据
  useEffect(() => {
    if (module) {
      setFormData({
        name: module.name,
        code: module.code,
        description: module.description || "",
      });
      setErrors({});
      setApiError("");
    }
  }, [module]);

  // 处理关闭
  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  // 验证表单
  const validateForm = (): boolean => {
    const newErrors: {
      name?: string;
      code?: string;
    } = {};

    // 验证模块名称
    if (!formData.name.trim()) {
      newErrors.name = "模块名称不能为空";
    } else if (formData.name.trim().length > 50) {
      newErrors.name = "模块名称不能超过50个字符";
    }

    // 验证模块代码
    if (!formData.code.trim()) {
      newErrors.code = "模块代码不能为空";
    } else if (!/^[a-z][a-z0-9_]*$/.test(formData.code.trim())) {
      newErrors.code = "模块代码只能包含小写字母、数字和下划线，且必须以字母开头";
    } else if (formData.code.trim().length > 30) {
      newErrors.code = "模块代码不能超过30个字符";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理提交
  const handleSubmit = async () => {
    if (!validateForm() || !module) return;

    setApiError("");

    try {
      await onSubmit(module.id, {
        name: formData.name.trim(),
        code: formData.code.trim().toLowerCase(),
        description: formData.description?.trim() || undefined,
      });
      onClose();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "更新模块失败，请重试"
      );
    }
  };

  // 处理键盘事件
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !loading) {
      handleSubmit();
    }
  };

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
          编辑模块
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ pt: 1 }}>
          {/* API 错误提示 */}
          {apiError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {apiError}
            </Alert>
          )}

          {/* 模块名称 */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <FormLabel required>模块名称</FormLabel>
            <TextField
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入模块名称，如：用户管理"
              error={!!errors.name}
              disabled={loading}
              autoFocus
              sx={{ mt: 1 }}
            />
            {errors.name && (
              <FormHelperText error>{errors.name}</FormHelperText>
            )}
            <FormHelperText>
              模块名称用于界面显示，可以使用中文
            </FormHelperText>
          </FormControl>

          {/* 模块代码 */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <FormLabel required>模块代码</FormLabel>
            <TextField
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入模块代码，如：user_management"
              error={!!errors.code}
              disabled={loading || module?.code === "default_module"}
              sx={{ mt: 1 }}
            />
            {errors.code && (
              <FormHelperText error>{errors.code}</FormHelperText>
            )}
            <FormHelperText>
              {module?.code === "default_module" 
                ? "默认模块的代码不能修改" 
                : "模块代码用于系统标识，只能包含小写字母、数字和下划线，且必须以字母开头"
              }
            </FormHelperText>
          </FormControl>

          {/* 模块描述 */}
          <FormControl fullWidth>
            <FormLabel>模块描述（可选）</FormLabel>
            <TextField
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入模块描述"
              multiline
              rows={3}
              disabled={loading}
              sx={{ mt: 1 }}
            />
            <FormHelperText>
              模块描述用于说明该模块的用途和功能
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
            loading || !formData.name.trim() || !formData.code.trim()
          }
          startIcon={loading ? <CircularProgress size={16} /> : <EditIcon />}
        >
          {loading ? "更新中..." : "更新模块"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
