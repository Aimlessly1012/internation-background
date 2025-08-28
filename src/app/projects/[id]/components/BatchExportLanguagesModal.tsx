"use client";
import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  LinearProgress,
  IconButton,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  FormControlLabel as MuiFormControlLabel,
  Checkbox,
} from "@mui/material";
import {
  Download as DownloadIcon,
  Close as CloseIcon,
  FileDownload as FileDownloadIcon,
  Code as CodeIcon,
  AccountTree as AccountTreeIcon,
  Language as LanguageIcon,
  FolderZip as FolderZipIcon,
  InsertDriveFile as InsertDriveFileIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { Language } from "@/types/language";

export interface BatchExportLanguagesModalProps {
  open: boolean;
  onClose: () => void;
  onExport: (format: 'flat' | 'nested', exportType: 'single' | 'separate') => Promise<boolean>;
  exporting?: boolean;
  projectName?: string;
  languages: Language[];
}

export function BatchExportLanguagesModal({
  open,
  onClose,
  onExport,
  exporting = false,
  projectName = "",
  languages = [],
}: BatchExportLanguagesModalProps) {
  const [format, setFormat] = useState<'flat' | 'nested'>('flat');
  const [exportType, setExportType] = useState<'single' | 'separate'>('separate');

  // 处理关闭
  const handleClose = () => {
    if (!exporting) {
      onClose();
    }
  };

  // 处理导出
  const handleExport = async () => {
    const success = await onExport(format, exportType);
    if (success) {
      handleClose();
    }
  };

  // 计算统计信息
  const totalLanguages = languages.length;
  const languagesWithMappings = languages.filter(lang => 
    lang.locale && Object.keys(lang.locale as Record<string, any>).length > 0
  );
  const totalMappingsEstimate = languagesWithMappings.reduce((total, lang) => {
    const localeObj = lang.locale as Record<string, any>;
    return total + (localeObj ? Object.keys(localeObj).length : 0);
  }, 0);

  // 格式示例数据
  const singleFileExample = {
    "english": {
      "nav_home": "Home",
      "nav_about": "About"
    },
    "chinese": {
      "nav_home": "首页", 
      "nav_about": "关于"
    }
  };

  const separateFilesExample = `
📁 项目名_导出时间/
  📁 english/
    📄 translations.json
  📁 chinese/  
    📄 translations.json
  📄 export-info.json`;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FolderZipIcon />
          批量导出所有语言映射
          <IconButton
            onClick={handleClose}
            disabled={exporting}
            sx={{ ml: "auto" }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {exporting && <LinearProgress sx={{ mb: 2 }} />}
        
        {/* 导出信息 */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: "background.default" }}>
          <Typography variant="subtitle2" gutterBottom>
            导出信息
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Chip label={`项目: ${projectName}`} size="small" />
            <Chip label={`语言总数: ${totalLanguages}`} size="small" color="primary" />
            <Chip label={`有数据: ${languagesWithMappings.length}`} size="small" color="success" />
            <Chip label={`预计映射: ${totalMappingsEstimate}`} size="small" color="info" />
          </Box>
        </Paper>

        {/* 语言列表 */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            语言列表
          </Typography>
          <Paper sx={{ maxHeight: 200, overflow: 'auto' }}>
            <List dense>
              {languages.map((language, index) => {
                const hasData = language.locale && Object.keys(language.locale as Record<string, any>).length > 0;
                const mappingCount = hasData ? Object.keys(language.locale as Record<string, any>).length : 0;
                
                return (
                  <ListItem key={language.id}>
                    <ListItemIcon>
                      {hasData ? (
                        <CheckCircleIcon color="success" fontSize="small" />
                      ) : (
                        <LanguageIcon color="disabled" fontSize="small" />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={`${language.name} (${language.code})`}
                      secondary={hasData ? `${mappingCount} 个映射` : '无数据'}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Box>

        {/* 导出类型选择 */}
        <FormControl component="fieldset" sx={{ mb: 3 }}>
          <FormLabel component="legend">选择导出方式</FormLabel>
          <RadioGroup
            value={exportType}
            onChange={(e) => setExportType(e.target.value as 'single' | 'separate')}
            sx={{ mt: 1 }}
          >
            <FormControlLabel
              value="separate"
              control={<Radio />}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <FolderZipIcon fontSize="small" />
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      分文件夹导出 (推荐)
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      每个语言单独一个文件夹，包含translations.json文件
                    </Typography>
                  </Box>
                </Box>
              }
            />
            <FormControlLabel
              value="single"
              control={<Radio />}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <InsertDriveFileIcon fontSize="small" />
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      单文件导出
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      所有语言合并在一个JSON文件中
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </RadioGroup>
        </FormControl>

        {/* 格式选择 */}
        <FormControl component="fieldset" sx={{ mb: 3 }}>
          <FormLabel component="legend">选择JSON格式</FormLabel>
          <RadioGroup
            value={format}
            onChange={(e) => setFormat(e.target.value as 'flat' | 'nested')}
            sx={{ mt: 1 }}
          >
            <FormControlLabel
              value="flat"
              control={<Radio />}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CodeIcon fontSize="small" />
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      平铺格式
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      保持键名的点分隔格式
                    </Typography>
                  </Box>
                </Box>
              }
            />
            <FormControlLabel
              value="nested"
              control={<Radio />}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <AccountTreeIcon fontSize="small" />
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      嵌套格式
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      将点分隔的键转换为嵌套对象
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </RadioGroup>
        </FormControl>

        {/* 格式预览 */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            导出结构预览
          </Typography>
          <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              {exportType === 'separate' ? '分文件夹结构:' : '单文件结构:'}
            </Typography>
            <Box
              component="pre"
              sx={{
                fontSize: '0.75rem',
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                m: 0,
                color: 'text.primary',
              }}
            >
              {exportType === 'separate' 
                ? separateFilesExample
                : JSON.stringify(singleFileExample, null, 2)
              }
            </Box>
          </Paper>
        </Box>

        {/* 使用说明 */}
        <Alert severity="info">
          <Typography variant="body2">
            • 分文件夹导出会生成ZIP压缩包，每个语言独立文件夹<br/>
            • 单文件导出会生成一个包含所有语言的JSON文件<br/>
            • 只有包含映射数据的语言才会被导出<br/>
            • ZIP文件包含完整的项目信息和导出时间
          </Typography>
        </Alert>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={exporting}>
          取消
        </Button>
        <Button
          onClick={handleExport}
          variant="contained"
          disabled={exporting || languagesWithMappings.length === 0}
          startIcon={exporting ? undefined : <DownloadIcon />}
        >
          {exporting ? "导出中..." : `导出 ${languagesWithMappings.length} 个语言`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
