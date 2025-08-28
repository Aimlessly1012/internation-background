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
} from "@mui/material";
import {
  Download as DownloadIcon,
  Close as CloseIcon,
  FileDownload as FileDownloadIcon,
  Code as CodeIcon,
  AccountTree as AccountTreeIcon,
} from "@mui/icons-material";

export interface ExportMappingModalProps {
  open: boolean;
  onClose: () => void;
  onExport: (format: 'flat' | 'nested') => Promise<boolean>;
  exporting?: boolean;
  projectName?: string;
  languageCode?: string;
  languageName?: string;
  mappingCount?: number;
}

export function ExportMappingModal({
  open,
  onClose,
  onExport,
  exporting = false,
  projectName = "",
  languageCode = "",
  languageName = "",
  mappingCount = 0,
}: ExportMappingModalProps) {
  const [format, setFormat] = useState<'flat' | 'nested'>('flat');

  // 处理关闭
  const handleClose = () => {
    if (!exporting) {
      onClose();
    }
  };

  // 处理导出
  const handleExport = async () => {
    const success = await onExport(format);
    if (success) {
      handleClose();
    }
  };

  // 格式示例数据
  const flatExample = {
    "nav_home": "首页",
    "nav_about": "关于",
    "seo.title": "网站标题",
    "seo.book.title": "书籍标题"
  };

  const nestedExample = {
    "nav_home": "首页",
    "nav_about": "关于", 
    "seo": {
      "title": "网站标题",
      "book": {
        "title": "书籍标题"
      }
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FileDownloadIcon />
          导出语言映射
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
            <Chip label={`语言: ${languageName} (${languageCode})`} size="small" />
            <Chip label={`映射数量: ${mappingCount}`} size="small" color="primary" />
          </Box>
        </Paper>

        {/* 格式选择 */}
        <FormControl component="fieldset" sx={{ mb: 3 }}>
          <FormLabel component="legend">选择导出格式</FormLabel>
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
                      平铺格式 (推荐)
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      保持键名的点分隔格式，适合直接导入其他项目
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
                      将点分隔的键转换为嵌套对象结构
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
            格式预览
          </Typography>
          <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              {format === 'flat' ? '平铺格式示例:' : '嵌套格式示例:'}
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
              {JSON.stringify(format === 'flat' ? flatExample : nestedExample, null, 2)}
            </Box>
          </Paper>
        </Box>

        {/* 使用说明 */}
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2">
            • 导出的JSON文件包含完整的元数据信息<br/>
            • 平铺格式可以直接重新导入到系统中<br/>
            • 嵌套格式更适合用于其他国际化框架<br/>
            • 文件名格式: 项目名_语言代码_格式_时间戳.json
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
          disabled={exporting || mappingCount === 0}
          startIcon={exporting ? undefined : <DownloadIcon />}
        >
          {exporting ? "导出中..." : `导出 ${mappingCount} 项`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
