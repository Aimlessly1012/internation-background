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
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { CreateLanguageRequest } from "@/types/language";

export interface CreateLanguageModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateLanguageRequest) => Promise<void>;
  loading: boolean;
}

export function CreateLanguageModal({
  open,
  onClose,
  onSubmit,
  loading,
}: CreateLanguageModalProps) {
  const [formData, setFormData] = useState<CreateLanguageRequest>({
    code: "",
    name: "",
    locale: {},
  });
  const [errors, setErrors] = useState<{
    code?: string;
    name?: string;
  }>({});
  const [apiError, setApiError] = useState("");

  // 重置表单
  const resetForm = () => {
    setFormData({
      code: "",
      name: "",
      locale: {},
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
      code?: string;
      name?: string;
    } = {};

    // 验证语言代码
    if (!formData.code.trim()) {
      newErrors.code = "语言代码不能为空";
    } else if (formData.code.trim().length > 50) {
      newErrors.code = "语言代码不能超过50个字符";
    } else {
      // 验证语言代码格式 [[memory:3292393]]
      const codeRegex = /^[a-zA-Z]+[a-zA-Z0-9_]*$/;
      if (!codeRegex.test(formData.code.trim())) {
        newErrors.code = "语言代码应使用英文单词，可包含下划线，如：english、zh_cn";
      }
    }

    // 验证语言名称
    if (!formData.name.trim()) {
      newErrors.name = "语言名称不能为空";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "语言名称不能超过100个字符";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理提交
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setApiError("");

    try {
      await onSubmit({
        code: formData.code.trim(),
        name: formData.name.trim(),
        locale: formData.locale,
      });
      resetForm();
      onClose();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "创建语言失败，请重试"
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
          添加语言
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

          {/* 语言代码 */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <FormLabel required>语言代码</FormLabel>
            <TextField
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入语言代码，如：english、zh_cn"
              error={!!errors.code}
              disabled={loading}
              autoFocus
              sx={{ mt: 1 }}
            />
            {errors.code && (
              <FormHelperText error>{errors.code}</FormHelperText>
            )}
            <FormHelperText>
              语言代码用于系统内部标识，建议使用英文单词或简写，可包含下划线
            </FormHelperText>
          </FormControl>

          {/* 语言名称 */}
          <FormControl fullWidth>
            <FormLabel required>语言名称</FormLabel>
            <TextField
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              onKeyPress={handleKeyPress}
              placeholder="请输入语言名称，如：简体中文、English"
              error={!!errors.name}
              disabled={loading}
              sx={{ mt: 1 }}
            />
            {errors.name && (
              <FormHelperText error>{errors.name}</FormHelperText>
            )}
            <FormHelperText>
              语言名称用于界面显示，可以使用中文或任何语言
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
            loading || !formData.code.trim() || !formData.name.trim()
          }
          startIcon={loading ? <CircularProgress size={16} /> : <AddIcon />}
        >
          {loading ? "添加中..." : "添加语言"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
