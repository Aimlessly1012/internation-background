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
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  Language as LanguageIcon,
  CheckCircle as CheckCircleIcon,
  ErrorOutline as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Update as UpdateIcon,
} from "@mui/icons-material";

interface LanguageData {
  code: string;
  name: string;
  mappings: Array<{
    localeKey: string;
    localeName: string;
  }>;
  filename?: string; // 原始文件名
}

interface ParsedResult {
  languages: LanguageData[];
  totalMappings: number;
  errors: string[];
}

export interface BatchImportLanguagesModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (languages: LanguageData[]) => Promise<boolean>;
  importing?: boolean;
  projectName?: string;
}

export function BatchImportLanguagesModal({
  open,
  onClose,
  onImport,
  importing = false,
  projectName = "",
}: BatchImportLanguagesModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [parseResult, setParseResult] = useState<ParsedResult | null>(null);
  const [parseError, setParseError] = useState<string>("");

  // 处理关闭
  const handleClose = () => {
    if (!importing) {
      setSelectedFiles([]);
      setParseResult(null);
      setParseError("");
      onClose();
    }
  };

  // 处理文件选择
  const handleFilesSelect = (files: File[]) => {
    const jsonFiles = files.filter(file => 
      file.type === "application/json" || file.name.toLowerCase().endsWith(".json")
    );
    
    if (jsonFiles.length === 0) {
      setParseError("请选择JSON格式的文件");
      return;
    }
    
    setSelectedFiles(jsonFiles);
    setParseError("");
    parseLanguageFiles(jsonFiles);
  };

  // 处理文件拖拽
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFilesSelect(files);
  };

  // 点击选择文件
  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  // 文件输入变化
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFilesSelect(files);
    }
  };

  // 解析多个语言文件
  const parseLanguageFiles = async (files: File[]) => {
    const languages: LanguageData[] = [];
    const errors: string[] = [];
    let totalMappings = 0;
    
    for (const file of files) {
      try {
        const content = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = () => reject(new Error('文件读取失败'));
          reader.readAsText(file);
        });
        
        const jsonContent = JSON.parse(content);
        
        // 从文件名推断语言信息
        const { code, name } = inferLanguageCodeFromFilename(file.name);
        
        // 解析文件内容为映射
        const mappings = parseJsonToMappings(jsonContent);
        
        languages.push({
          code,
          name,
          mappings,
          filename: file.name,
        });
        
        totalMappings += mappings.length;
        
      } catch (error) {
        errors.push(`文件 ${file.name}: ${error instanceof Error ? error.message : "解析失败"}`);
      }
    }
    
    const result = { languages, totalMappings, errors };
    setParseResult(result);
    
    if (errors.length > 0) {
      setParseError(`解析出现 ${errors.length} 个问题`);
    }
  };
  
  // 从文件名推断语言代码
  const inferLanguageCodeFromFilename = (filename: string): { code: string; name: string } => {
    const nameWithoutExt = filename.replace(/\.(json|js)$/i, '');
    
    const languageMap: Record<string, string> = {
      'en': 'English', 'zh': 'Chinese', 'zh-cn': 'Simplified Chinese', 'zh-tw': 'Traditional Chinese',
      'ja': 'Japanese', 'ko': 'Korean', 'fr': 'French', 'de': 'German', 'es': 'Spanish',
      'it': 'Italian', 'pt': 'Portuguese', 'ru': 'Russian', 'ar': 'Arabic', 'hi': 'Hindi',
      'english': 'English', 'chinese': 'Chinese', 'japanese': 'Japanese', 'korean': 'Korean',
      'french': 'French', 'german': 'German', 'spanish': 'Spanish', 'italian': 'Italian',
    };
    
    const lowerName = nameWithoutExt.toLowerCase();
    
    if (languageMap[lowerName]) {
      return { code: lowerName, name: languageMap[lowerName] };
    }
    
    for (const [key, value] of Object.entries(languageMap)) {
      if (lowerName.includes(key) || key.includes(lowerName)) {
        return { code: key, name: value };
      }
    }
    
    return { code: nameWithoutExt, name: nameWithoutExt.charAt(0).toUpperCase() + nameWithoutExt.slice(1) };
  };
  
  // 解析JSON内容为映射
  const parseJsonToMappings = (jsonContent: any): Array<{ localeKey: string; localeName: string }> => {
    const mappings: Array<{ localeKey: string; localeName: string }> = [];
    
    if (typeof jsonContent === 'object' && jsonContent !== null) {
      const flattenObject = (obj: any, prefix: string = ''): void => {
        for (const [key, value] of Object.entries(obj)) {
          const fullKey = prefix ? `${prefix}.${key}` : key;
          
          if (typeof value === 'string') {
            mappings.push({ localeKey: fullKey, localeName: value });
          } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            flattenObject(value, fullKey);
          }
        }
      };
      
      flattenObject(jsonContent);
    }
    
    return mappings;
  };



  // 处理导入
  const handleImport = async () => {
    if (!parseResult || parseResult.languages.length === 0) {
      return;
    }
    
    const success = await onImport(parseResult.languages);
    if (success) {
      handleClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CloudUploadIcon />
          批量导入多语言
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
        
        {/* 项目信息 */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: "background.default" }}>
          <Typography variant="subtitle2" gutterBottom>
            目标项目
          </Typography>
          <Chip label={projectName} size="small" color="primary" />
        </Paper>

        {/* 文件上传区域 */}
        {selectedFiles.length === 0 && (
          <Paper
            sx={{
              p: 4,
              mb: 3,
              border: `2px dashed ${dragOver ? "primary.main" : "grey.400"}`,
              bgcolor: dragOver ? "action.hover" : "background.paper",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleChooseFile}
          >
            <Box sx={{ textAlign: "center" }}>
              <CloudUploadIcon 
                sx={{ 
                  fontSize: 48, 
                  color: dragOver ? "primary.main" : "text.secondary",
                  mb: 2 
                }} 
              />
              <Typography variant="h6" gutterBottom>
                拖拽多个JSON文件到此处或点击选择
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                支持同时上传多个语言文件，根据文件名自动识别语言类型
              </Typography>
              <Button variant="outlined" sx={{ mt: 2 }}>
                选择文件
              </Button>
            </Box>
          </Paper>
        )}

        {/* 隐藏的文件输入 */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          multiple
          style={{ display: "none" }}
          onChange={handleFileInputChange}
        />

        {/* 已选择的文件 */}
        {selectedFiles.length > 0 && (
          <Paper sx={{ p: 2, mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: selectedFiles.length > 1 ? 2 : 0 }}>
              <LanguageIcon color="primary" />
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2">
                  已选择 {selectedFiles.length} 个文件
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  总大小: {(selectedFiles.reduce((sum, file) => sum + file.size, 0) / 1024).toFixed(1)} KB
                </Typography>
              </Box>
              <Button
                size="small"
                onClick={() => {
                  setSelectedFiles([]);
                  setParseResult(null);
                  setParseError("");
                }}
                disabled={importing}
              >
                重新选择
              </Button>
            </Box>
            {selectedFiles.length > 1 && (
              <List dense>
                {selectedFiles.map((file, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <LanguageIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={file.name}
                      secondary={`${(file.size / 1024).toFixed(1)} KB`}
                      primaryTypographyProps={{ variant: "body2" }}
                      secondaryTypographyProps={{ variant: "caption" }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        )}

        {/* 解析错误 */}
        {parseError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {parseError}
          </Alert>
        )}

        {/* 解析结果 */}
        {parseResult && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              解析结果
            </Typography>
            
            {/* 统计信息 */}
            <Paper sx={{ p: 2, mb: 2, bgcolor: "background.default" }}>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip 
                  label={`${parseResult.languages.length} 个语言`} 
                  size="small" 
                  color="primary" 
                />
                <Chip 
                  label={`${parseResult.totalMappings} 个映射`} 
                  size="small" 
                  color="info" 
                />
                {parseResult.errors.length > 0 && (
                  <Chip 
                    label={`${parseResult.errors.length} 个问题`} 
                    size="small" 
                    color="warning" 
                  />
                )}
              </Box>
            </Paper>

            {/* 语言列表 */}
            {parseResult.languages.length > 0 && (
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle2">
                    语言列表 ({parseResult.languages.length})
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>文件名</TableCell>
                          <TableCell>语言代码</TableCell>
                          <TableCell>语言名称</TableCell>
                          <TableCell align="center">映射数量</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {parseResult.languages.map((language, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                {language.filename || '未知文件'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={language.code} 
                                size="small" 
                                variant="outlined" 
                              />
                            </TableCell>
                            <TableCell>{language.name}</TableCell>
                            <TableCell align="center">
                              {language.mappings.length}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </AccordionDetails>
              </Accordion>
            )}

            {/* 错误列表 */}
            {parseResult.errors.length > 0 && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle2" color="warning.main">
                    解析问题 ({parseResult.errors.length})
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <List dense>
                    {parseResult.errors.map((error, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <ErrorIcon color="warning" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={error}
                          primaryTypographyProps={{ variant: "body2" }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            )}
          </Box>
        )}

        {/* 使用说明 */}
        <Alert severity="info">
          <Typography variant="body2">
            • 支持同时上传多个语言JSON文件<br/>
            • 根据文件名自动识别语言类型 (如: en.json → English, zh.json → Chinese)<br/>
            • 如果语言已存在，将更新该语言的映射<br/>
            • 如果映射已存在，将替换为新的值<br/>
            • 支持嵌套JSON结构，会自动扁平化为点分隔的键
          </Typography>
        </Alert>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={importing}>
          取消
        </Button>
        <Button
          onClick={handleImport}
          variant="contained"
          disabled={importing || !parseResult || parseResult.languages.length === 0}
          startIcon={importing ? undefined : <CloudUploadIcon />}
        >
          {importing ? "导入中..." : `导入 ${parseResult?.languages.length || 0} 个语言`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
