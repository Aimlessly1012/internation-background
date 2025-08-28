"use client";
import { useState } from "react";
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
  Select,
  MenuItem,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { CreateLanguageMappingRequest, Module } from "@/types/language";

export interface CreateLanguageMappingModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateLanguageMappingRequest) => Promise<void>;
  loading: boolean;
  modules?: Module[];
}

export function CreateLanguageMappingModal({
  open,
  onClose,
  onSubmit,
  loading,
  modules,
}: CreateLanguageMappingModalProps) {
  const [formData, setFormData] = useState<CreateLanguageMappingRequest>({
    localeKey: "",
    localeName: "",
    moduleId: undefined,
  });
  const [errors, setErrors] = useState<{
    localeKey?: string;
    localeName?: string;
    moduleId?: string;
  }>({});
  const [apiError, setApiError] = useState("");

  // 重置表单
  const resetForm = () => {
    setFormData({
      localeKey: "",
      localeName: "",
      moduleId: undefined,
    });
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
      localeKey?: string;
      localeName?: string;
      moduleId?: string;
    } = {};

    // 验证映射键
    if (!formData.localeKey.trim()) {
      newErrors.localeKey = "映射键不能为空";
    }

    // 验证映射名称
    if (!formData.localeName.trim()) {
      newErrors.localeName = "映射名称不能为空";
    } else if (formData.localeName.trim().length > 100) {
      newErrors.localeName = "映射名称不能超过100个字符";
    }

    // 验证模块（可选）
    // 如果没有选择模块，将使用默认模块

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理提交
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setApiError("");

    try {
      await onSubmit({
        localeKey: formData.localeKey.trim().toLowerCase(),
        localeName: formData.localeName.trim(),
        moduleId: formData.moduleId || undefined,
      });
      resetForm();
      onClose();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "创建语言映射失败，请重试"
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
          添加语言映射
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

          {/* 映射键 */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <FormLabel required>映射键</FormLabel>
            <TextField
              value={formData.localeKey}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, localeKey: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入映射键，如：en、zh-cn"
              error={!!errors.localeKey}
              disabled={loading}
              autoFocus
              sx={{ mt: 1 }}
            />
            {errors.localeKey && (
              <FormHelperText error>{errors.localeKey}</FormHelperText>
            )}
            <FormHelperText>
              映射键用于标识语言区域，如 {'"en"'} 表示英语，{'"zh-cn"'} 表示简体中文
            </FormHelperText>
          </FormControl>

          {/* 映射名称 */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <FormLabel required>映射名称</FormLabel>
            <TextField
              value={formData.localeName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, localeName: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入映射名称，如：English、简体中文"
              error={!!errors.localeName}
              disabled={loading}
              sx={{ mt: 1 }}
            />
            {errors.localeName && (
              <FormHelperText error>{errors.localeName}</FormHelperText>
            )}
            <FormHelperText>
              映射名称用于界面显示，可以使用任何语言
            </FormHelperText>
          </FormControl>

          {/* 模块选择 */}
          <FormControl fullWidth>
            <FormLabel>所属模块（可选）</FormLabel>
            <Select
              value={formData.moduleId || ""}
              onChange={(e) =>
                setFormData((prev) => ({ 
                  ...prev, 
                  moduleId: e.target.value || undefined 
                }))
              }
              error={!!errors.moduleId}
              disabled={loading}
              sx={{ mt: 1 }}
            >
              <MenuItem value="">
                <em>使用默认模块</em>
              </MenuItem>
              {modules?.map((module) => (
                <MenuItem key={module.id} value={module.id}>
                  {module.name}
                </MenuItem>
              ))}
            </Select>
            {errors.moduleId && (
              <FormHelperText error>{errors.moduleId}</FormHelperText>
            )}
            <FormHelperText>
              选择该语言映射所属的模块，如果不选择将使用默认模块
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
            loading || !formData.localeKey.trim() || !formData.localeName.trim()
          }
          startIcon={loading ? <CircularProgress size={16} /> : <AddIcon />}
        >
          {loading ? "添加中..." : "添加映射"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
