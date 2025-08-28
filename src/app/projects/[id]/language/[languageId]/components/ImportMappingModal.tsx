"use client";
import { useState, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  IconButton,
  Divider,
} from "@mui/material";
import {
  CloudUpload as CloudUploadIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
  FileUpload as FileUploadIcon,
} from "@mui/icons-material";

export interface ImportMappingModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (mappings: Array<{ localeKey: string; localeName: string }>) => Promise<boolean>;
  importing?: boolean;
}

interface ParsedMapping {
  localeKey: string;
  localeName: string;
}

interface ImportResult {
  success: ParsedMapping[];
  errors: string[];
  total: number;
}

export function ImportMappingModal({
  open,
  onClose,
  onImport,
  importing = false,
}: ImportMappingModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 重置状态
  const resetState = () => {
    setFile(null);
    setParseResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // 处理关闭
  const handleClose = () => {
    if (!importing) {
      resetState();
      onClose();
    }
  };

  // 处理文件选择
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    // 检查文件类型
    if (!selectedFile.name.toLowerCase().endsWith('.json')) {
      setError("请选择JSON格式的文件");
      return;
    }

    // 检查文件大小 (最大5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("文件大小不能超过5MB");
      return;
    }

    setFile(selectedFile);
    setError(null);
    parseJsonFile(selectedFile);
  };

  // 解析JSON文件
  const parseJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      
      const result = parseJsonToMappings(jsonData);
      setParseResult(result);
      
      if (result.errors.length > 0) {
        setError(`解析过程中发现 ${result.errors.length} 个错误`);
      }
    } catch (err) {
      setError("JSON文件格式错误，请检查文件内容");
      setParseResult(null);
    }
  };

  // 将JSON数据转换为映射格式
  const parseJsonToMappings = (jsonData: any): ImportResult => {
    const success: ParsedMapping[] = [];
    const errors: string[] = [];
    let total = 0;

    const processObject = (obj: any, prefix = "") => {
      for (const [key, value] of Object.entries(obj)) {
        total++;
        const fullKey = prefix ? `${prefix}.${key}` : key;
        
        if (typeof value === "string") {
          // 字符串值，创建映射
          success.push({
            localeKey: fullKey,
            localeName: value,
          });
        } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          // 嵌套对象，递归处理
          processObject(value, fullKey);
        } else {
          // 其他类型（数组、数字等），跳过并记录错误
          errors.push(`跳过非字符串值: ${fullKey} (类型: ${typeof value})`);
        }
      }
    };

    if (typeof jsonData === "object" && jsonData !== null) {
      processObject(jsonData);
    } else {
      errors.push("JSON根元素必须是对象");
    }

    return { success, errors, total };
  };

  // 处理导入
  const handleImport = async () => {
    if (!parseResult || parseResult.success.length === 0) return;

    const success = await onImport(parseResult.success);
    if (success) {
      handleClose();
    }
  };

  // 拖放处理
  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      // 模拟文件输入
      const fakeEvent = {
        target: { files: [droppedFile] }
      } as any;
      handleFileSelect(fakeEvent);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FileUploadIcon />
          导入语言映射
          <IconButton
            onClick={handleClose}
            disabled={importing}
            sx={{ ml: "auto" }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {importing && <LinearProgress sx={{ mb: 2 }} />}
        
        {/* 文件上传区域 */}
        {!file && (
          <Box
            sx={{
              border: "2px dashed",
              borderColor: "divider",
              borderRadius: 2,
              p: 4,
              textAlign: "center",
              cursor: "pointer",
              "&:hover": {
                borderColor: "primary.main",
                backgroundColor: "action.hover",
              },
            }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <CloudUploadIcon sx={{ fontSize: 48, color: "text.secondary", mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              选择或拖拽JSON文件
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              支持 .json 格式，最大 5MB
            </Typography>
            <Button variant="outlined" startIcon={<CloudUploadIcon />}>
              浏览文件
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              style={{ display: "none" }}
              onChange={handleFileSelect}
            />
          </Box>
        )}

        {/* 错误提示 */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* 文件信息和解析结果 */}
        {file && (
          <Box>
            <Box sx={{ mb: 2, p: 2, bgcolor: "background.paper", borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                已选择文件
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2">{file.name}</Typography>
                <Chip 
                  label={`${(file.size / 1024).toFixed(1)} KB`} 
                  size="small" 
                  variant="outlined" 
                />
                <IconButton size="small" onClick={resetState}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            {parseResult && (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  解析结果
                </Typography>
                
                <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                  <Chip
                    icon={<CheckCircleIcon />}
                    label={`成功 ${parseResult.success.length} 项`}
                    color="success"
                    variant="outlined"
                  />
                  {parseResult.errors.length > 0 && (
                    <Chip
                      icon={<ErrorIcon />}
                      label={`错误 ${parseResult.errors.length} 项`}
                      color="error"
                      variant="outlined"
                    />
                  )}
                  <Chip
                    label={`总计 ${parseResult.total} 项`}
                    variant="outlined"
                  />
                </Box>

                {/* 成功项预览 */}
                {parseResult.success.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      将导入的映射项 (显示前5项):
                    </Typography>
                    <List dense sx={{ bgcolor: "background.paper", borderRadius: 1 }}>
                      {parseResult.success.slice(0, 5).map((mapping, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <CheckCircleIcon color="success" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={mapping.localeKey}
                            secondary={mapping.localeName}
                            primaryTypographyProps={{ variant: "body2" }}
                            secondaryTypographyProps={{ variant: "caption" }}
                          />
                        </ListItem>
                      ))}
                      {parseResult.success.length > 5 && (
                        <ListItem>
                          <ListItemText
                            primary={`... 还有 ${parseResult.success.length - 5} 项`}
                            primaryTypographyProps={{ 
                              variant: "body2", 
                              color: "text.secondary",
                              fontStyle: "italic" 
                            }}
                          />
                        </ListItem>
                      )}
                    </List>
                  </Box>
                )}

                {/* 错误项显示 */}
                {parseResult.errors.length > 0 && (
                  <Box>
                    <Typography variant="body2" color="error" gutterBottom>
                      解析错误:
                    </Typography>
                    <List dense sx={{ bgcolor: "error.50", borderRadius: 1, maxHeight: 200, overflow: "auto" }}>
                      {parseResult.errors.map((error, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <ErrorIcon color="error" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={error}
                            primaryTypographyProps={{ variant: "caption" }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        )}

        {/* 使用说明 */}
        <Box sx={{ mt: 3, p: 2, bgcolor: "info.50", borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            导入说明
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • 支持嵌套对象，会自动转换为点分隔的键名<br/>
            • 示例: {`{"nav_home": "Home", "seo": {"title": "Page Title"}}`}
            <br/>
            • 会生成: nav_home → Home, seo.title → Page Title<br/>
            • <strong>重复的键名会直接替换现有内容</strong>
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={importing}>
          取消
        </Button>
        <Button
          onClick={handleImport}
          variant="contained"
          disabled={
            importing ||
            !parseResult ||
            parseResult.success.length === 0
          }
          startIcon={importing ? undefined : <CloudUploadIcon />}
        >
          {importing ? "导入中..." : `处理 ${parseResult?.success.length || 0} 项`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
