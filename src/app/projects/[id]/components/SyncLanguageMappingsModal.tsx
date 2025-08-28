"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import {
  Sync as SyncIcon,
  Language as LanguageIcon,
  Translate as TranslateIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { Language } from "@/types/language";
import { SyncMappingsFromLanguageResponse } from "@/types/language";

interface SyncLanguageMappingsModalProps {
  open: boolean;
  onClose: () => void;
  onSync: (
    sourceLanguageId: string,
    translationMode: 'keep_source' | 'auto_translate',
    targetLanguageIds?: string[]
  ) => Promise<SyncMappingsFromLanguageResponse | null>;
  syncing: boolean;
  languages: Language[];
  projectName?: string;
}

export function SyncLanguageMappingsModal({
  open,
  onClose,
  onSync,
  syncing,
  languages,
  projectName,
}: SyncLanguageMappingsModalProps) {
  const [sourceLanguageId, setSourceLanguageId] = useState<string>("");
  const [translationMode, setTranslationMode] = useState<'keep_source' | 'auto_translate'>('keep_source');
  const [syncScope, setSyncScope] = useState<'all' | 'selected'>('all');
  const [selectedTargetLanguageIds, setSelectedTargetLanguageIds] = useState<string[]>([]);
  const [syncResult, setSyncResult] = useState<SyncMappingsFromLanguageResponse | null>(null);
  const [error, setError] = useState<string>("");

  // 获取有映射数据的语言（可以作为源语言）
  const languagesWithMappings = languages.filter(
    lang => lang.locale && Object.keys(lang.locale).length > 0
  );

  // 自动选择英文作为默认源语言
  useEffect(() => {
    if (open && !sourceLanguageId && languagesWithMappings.length > 0) {
      // 尝试找到英文语言
      const englishLanguage = languagesWithMappings.find(
        lang => lang.code.toLowerCase().includes('en') || 
                lang.name.toLowerCase().includes('english') ||
                lang.name.toLowerCase().includes('英文')
      );
      
      if (englishLanguage) {
        setSourceLanguageId(englishLanguage.id);
      } else {
        // 如果没有英文，选择第一个有映射的语言
        setSourceLanguageId(languagesWithMappings[0].id);
      }
    }
  }, [open, languagesWithMappings, sourceLanguageId]);

  // 重置状态
  const handleClose = () => {
    setSourceLanguageId("");
    setTranslationMode('keep_source');
    setSyncScope('all');
    setSelectedTargetLanguageIds([]);
    setSyncResult(null);
    setError("");
    onClose();
  };

  // 处理同步
  const handleSync = async () => {
    if (!sourceLanguageId) {
      setError("请选择源语言");
      return;
    }

    if (syncScope === 'selected' && selectedTargetLanguageIds.length === 0) {
      setError("请选择目标语言");
      return;
    }

    try {
      setError("");
      setSyncResult(null);

      const result = await onSync(
        sourceLanguageId,
        translationMode,
        syncScope === 'all' ? undefined : selectedTargetLanguageIds
      );

      if (result) {
        setSyncResult(result);
      }
    } catch (error) {
      console.error('同步失败:', error);
      setError(error instanceof Error ? error.message : '同步失败');
    }
  };

  const sourceLanguage = languagesWithMappings.find(lang => lang.id === sourceLanguageId);
  const targetLanguages = languages.filter(lang => lang.id !== sourceLanguageId);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: 600 }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <SyncIcon color="primary" />
          <Box>
            <Typography variant="h6">同步语言映射</Typography>
            <Typography variant="caption" color="text.secondary">
              {projectName && `项目: ${projectName}`}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {/* 同步配置 */}
        {!syncResult && (
          <Box sx={{ mb: 3 }}>
            {/* 源语言选择 */}
            <Box sx={{ mb: 3 }}>
              <FormControl fullWidth>
                <InputLabel id="source-language-label">源语言</InputLabel>
                <Select
                  labelId="source-language-label"
                  value={sourceLanguageId}
                  label="源语言"
                  onChange={(e) => setSourceLanguageId(e.target.value)}
                  disabled={syncing}
                >
                  {languagesWithMappings.map((language) => (
                    <MenuItem key={language.id} value={language.id}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "100%" }}>
                        <LanguageIcon fontSize="small" />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2">
                            {language.name} ({language.code})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {Object.keys(language.locale || {}).length} 个映射
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* 翻译模式 */}
            <Box sx={{ mb: 3 }}>
              <FormControl component="fieldset">
                <FormLabel component="legend">翻译模式</FormLabel>
                <RadioGroup
                  value={translationMode}
                  onChange={(e) => setTranslationMode(e.target.value as 'keep_source' | 'auto_translate')}
                  disabled={syncing}
                >
                  <FormControlLabel
                    value="keep_source"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2">保持原文</Typography>
                        <Typography variant="caption" color="text.secondary">
                          使用源语言的原始文本作为翻译值
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="auto_translate"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Box>
                          <Typography variant="body2">自动翻译</Typography>
                          <Typography variant="caption" color="text.secondary">
                            根据目标语言进行基础翻译（支持常用词汇）
                          </Typography>
                        </Box>
                        <TranslateIcon fontSize="small" color="primary" />
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </Box>

            {/* 同步范围 */}
            <Box sx={{ mb: 3 }}>
              <FormControl component="fieldset">
                <FormLabel component="legend">同步范围</FormLabel>
                <RadioGroup
                  value={syncScope}
                  onChange={(e) => setSyncScope(e.target.value as 'all' | 'selected')}
                  disabled={syncing}
                >
                  <FormControlLabel
                    value="all"
                    control={<Radio />}
                    label={`同步到所有其他语言 (${targetLanguages.length} 个)`}
                  />
                  <FormControlLabel
                    value="selected"
                    control={<Radio />}
                    label="选择特定语言"
                  />
                </RadioGroup>
              </FormControl>
            </Box>

            {/* 目标语言选择 */}
            {syncScope === 'selected' && (
              <Box sx={{ mb: 3 }}>
                <FormControl fullWidth>
                  <InputLabel id="target-languages-label">目标语言</InputLabel>
                  <Select
                    labelId="target-languages-label"
                    multiple
                    value={selectedTargetLanguageIds}
                    label="目标语言"
                    onChange={(e) => setSelectedTargetLanguageIds(e.target.value as string[])}
                    disabled={syncing}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => {
                          const language = targetLanguages.find(lang => lang.id === value);
                          return (
                            <Chip
                              key={value}
                              label={language ? `${language.name} (${language.code})` : value}
                              size="small"
                            />
                          );
                        })}
                      </Box>
                    )}
                  >
                    {targetLanguages.map((language) => (
                      <MenuItem key={language.id} value={language.id}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "100%" }}>
                          <LanguageIcon fontSize="small" />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2">
                              {language.name} ({language.code})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {Object.keys(language.locale || {}).length} 个现有映射
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            )}

            {/* 预览信息 */}
            {sourceLanguage && (
              <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                <Typography variant="subtitle2" gutterBottom>
                  同步预览
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                  <Chip
                    icon={<LanguageIcon />}
                    label={`${sourceLanguage.name} (${sourceLanguage.code})`}
                    color="primary"
                    size="small"
                  />
                  <Typography variant="body2">
                    {Object.keys(sourceLanguage.locale || {}).length} 个映射
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  将同步到 {syncScope === 'all' ? targetLanguages.length : selectedTargetLanguageIds.length} 个目标语言
                </Typography>
              </Paper>
            )}

            {/* 错误信息 */}
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        )}

        {/* 同步结果 */}
        {syncResult && (
          <Box>
            <Alert
              severity="success"
              icon={<CheckCircleIcon />}
              sx={{ mb: 3 }}
            >
              <Typography variant="subtitle2">
                {syncResult.message}
              </Typography>
              <Typography variant="caption">
                同步了 {syncResult.data?.summary.totalNewMappings} 个新映射，
                跳过了 {syncResult.data?.summary.totalExistingMappings} 个已存在的映射
              </Typography>
            </Alert>

            <Typography variant="h6" gutterBottom>
              同步详情
            </Typography>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>目标语言</TableCell>
                    <TableCell align="right">新增映射</TableCell>
                    <TableCell align="right">已存在映射</TableCell>
                    <TableCell align="right">总映射数</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {syncResult.data?.targetLanguages.map((targetLang) => (
                    <TableRow key={targetLang.id}>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <LanguageIcon fontSize="small" />
                          <Typography variant="body2">
                            {targetLang.name} ({targetLang.code})
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={targetLang.newMappings}
                          size="small"
                          color={targetLang.newMappings > 0 ? "success" : "default"}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={targetLang.existingMappings}
                          size="small"
                          color="default"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="medium">
                          {targetLang.totalMappings}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={syncing}>
          {syncResult ? '关闭' : '取消'}
        </Button>
        {!syncResult && (
          <Button
            variant="contained"
            onClick={handleSync}
            disabled={syncing || !sourceLanguageId}
            startIcon={syncing ? <CircularProgress size={18} /> : <SyncIcon />}
          >
            {syncing ? '同步中...' : '开始同步'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
