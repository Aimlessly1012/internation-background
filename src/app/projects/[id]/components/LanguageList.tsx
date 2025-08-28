"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Typography,
  Box,
  Tooltip,
  Alert,
  Chip,
  CircularProgress,
  Skeleton,
  TextField,
  InputAdornment,
  Checkbox,
  Button,
  Toolbar,
  Fade,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Language as LanguageIcon,
  Code as CodeIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  DeleteSweep as DeleteSweepIcon,
} from "@mui/icons-material";
import { useState } from "react";
import { Language } from "@/types/language";
import { EmptyState } from "@/components";
import { formatDateTime } from "@/lib/date-utils";

export interface LanguageListProps {
  languages: Language[];
  loading: boolean;
  error: string | null;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onView?: (language: Language) => void;
  onDelete?: (language: Language) => void;
  onBatchDelete?: (languageIds: string[]) => void;
  deleting?: boolean;
  batchDeleting?: boolean;
}

export function LanguageList({
  languages,
  loading,
  error,
  searchQuery = "",
  onSearchChange,
  onView,
  onDelete,
  onBatchDelete,
  deleting = false,
  batchDeleting = false,
}: LanguageListProps) {
  // 批量选择状态
  const [selectedLanguageIds, setSelectedLanguageIds] = useState<string[]>([]);

  // 过滤语言列表
  const filteredLanguages = languages.filter((language) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase().trim();
    return (
      language.code.toLowerCase().includes(query) ||
      language.name.toLowerCase().includes(query) ||
      (language.locale && 
        Object.entries(language.locale as Record<string, string>).some(
          ([key, value]) => 
            key.toLowerCase().includes(query) || 
            value.toLowerCase().includes(query)
        )
      )
    );
  });

  // 清除搜索
  const handleClearSearch = () => {
    if (onSearchChange) {
      onSearchChange("");
    }
  };

  // 批量选择逻辑
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLanguageIds(filteredLanguages.map(lang => lang.id));
    } else {
      setSelectedLanguageIds([]);
    }
  };

  const handleSelectLanguage = (languageId: string, checked: boolean) => {
    if (checked) {
      setSelectedLanguageIds(prev => [...prev, languageId]);
    } else {
      setSelectedLanguageIds(prev => prev.filter(id => id !== languageId));
    }
  };

  const handleBatchDeleteClick = () => {
    if (onBatchDelete && selectedLanguageIds.length > 0) {
      const selectedLanguages = filteredLanguages.filter(lang => 
        selectedLanguageIds.includes(lang.id)
      );
      const languageNames = selectedLanguages.map(lang => lang.name).join(', ');
      
      if (window.confirm(
        `确定要删除选中的 ${selectedLanguageIds.length} 个语言吗？\n\n` +
        `${languageNames}\n\n` +
        `此操作将同时删除这些语言的所有映射数据，且不可恢复。`
      )) {
        onBatchDelete(selectedLanguageIds);
        setSelectedLanguageIds([]); // 清除选择
      }
    }
  };

  // 全选状态
  const isAllSelected = filteredLanguages.length > 0 && 
    selectedLanguageIds.length === filteredLanguages.length;
  const isIndeterminate = selectedLanguageIds.length > 0 && 
    selectedLanguageIds.length < filteredLanguages.length;

  // 搜索框组件
  const renderSearchBox = () => {
    if (!onSearchChange) return null;

    return (
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="搜索语言代码、名称或映射..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={handleClearSearch}
                  edge="end"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Box>
    );
  };

  // 批量操作工具栏
  const renderBatchToolbar = () => {
    if (!onBatchDelete || selectedLanguageIds.length === 0) return null;

    return (
      <Fade in={selectedLanguageIds.length > 0}>
        <Box sx={{ mb: 2 }}>
          <Toolbar
            sx={{
              pl: 2,
              pr: 1,
              backgroundColor: "primary.light",
              borderRadius: 1,
              color: "primary.contrastText",
            }}
          >
            <Typography
              sx={{ flex: "1 1 100%" }}
              color="inherit"
              variant="subtitle1"
              component="div"
            >
              已选择 {selectedLanguageIds.length} 个语言
            </Typography>
            <Button
              variant="contained"
              color="error"
              startIcon={batchDeleting ? <CircularProgress size={16} /> : <DeleteSweepIcon />}
              onClick={handleBatchDeleteClick}
              disabled={batchDeleting}
            >
              {batchDeleting ? '删除中...' : '批量删除'}
            </Button>
          </Toolbar>
        </Box>
      </Fade>
    );
  };

  // 错误提示
  if (error) {
    return (
      <>
        {renderSearchBox()}
        {renderBatchToolbar()}
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      </>
    );
  }

  // 加载状态
  if (loading) {
    return (
      <>
        {renderSearchBox()}
        {renderBatchToolbar()}
        <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {onBatchDelete && (
                <TableCell padding="checkbox">
                  <Skeleton variant="rectangular" width={24} height={24} />
                </TableCell>
              )}
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  语言代码
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  语言名称
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  创建时间
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="subtitle2" fontWeight="bold">
                  操作
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.from({ length: 3 }).map((_, index) => (
              <TableRow key={index}>
                {onBatchDelete && (
                  <TableCell padding="checkbox">
                    <Skeleton variant="rectangular" width={24} height={24} />
                  </TableCell>
                )}
                <TableCell>
                  <Skeleton variant="text" width={80} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={120} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={100} />
                </TableCell>
                <TableCell align="center">
                  <Skeleton variant="circular" width={32} height={32} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      </>
    );
  }

  // 空状态
  if (filteredLanguages.length === 0) {
    return (
      <>
        {renderSearchBox()}
        {renderBatchToolbar()}
        <Box sx={{ py: 4 }}>
          <EmptyState
            title={searchQuery ? "未找到匹配的语言" : "暂无语言"}
            description={
              searchQuery 
                ? `没有找到包含 "${searchQuery}" 的语言，请尝试其他关键词`
                : "该项目还没有添加任何语言，点击上方按钮添加第一个语言"
            }
            icon={<LanguageIcon sx={{ fontSize: 48, color: "text.secondary" }} />}
          />
        </Box>
      </>
    );
  }

  return (
    <>
      {renderSearchBox()}
      {renderBatchToolbar()}
      <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            {onBatchDelete && (
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={isIndeterminate}
                  checked={isAllSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  disabled={batchDeleting}
                />
              </TableCell>
            )}
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                语言代码
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                语言名称
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                多语言映射
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                创建时间
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="subtitle2" fontWeight="bold">
                操作
              </Typography>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredLanguages.map((language) => (
            <TableRow
              key={language.id}
              sx={{
                "&:last-child td, &:last-child th": { border: 0 },
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              {onBatchDelete && (
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selectedLanguageIds.includes(language.id)}
                    onChange={(e) => handleSelectLanguage(language.id, e.target.checked)}
                    disabled={batchDeleting || deleting}
                  />
                </TableCell>
              )}
              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CodeIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                  <Chip
                    label={language.code}
                    size="small"
                    variant="outlined"
                    color="primary"
                  />
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2" fontWeight="medium">
                  {language.name}
                </Typography>
              </TableCell>
              <TableCell>
                {language.locale && Object.keys(language.locale).length > 0 ? (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
                    {Object.entries(language.locale).slice(0, 3).map(([key, value]) => (
                      <Chip
                        key={key}
                        label={`${key}: ${value}`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: "0.75rem" }}
                      />
                    ))}
                    {Object.keys(language.locale).length > 3 && (
                      <Chip
                        label={`+${Object.keys(language.locale).length - 3} 更多`}
                        size="small"
                        variant="filled"
                        color="info"
                        sx={{ fontSize: "0.75rem" }}
                      />
                    )}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    暂无映射
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {formatDateTime(language.createdAt)}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
                  {onView && (
                    <Tooltip title="查看详情">
                      <IconButton
                        size="small"
                        onClick={() => onView(language)}
                        disabled={deleting || batchDeleting}
                        color="primary"
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {onDelete && (
                    <Tooltip title="删除">
                      <IconButton
                        size="small"
                        onClick={() => onDelete(language)}
                        disabled={deleting || batchDeleting}
                        color="error"
                      >
                        {deleting ? (
                          <CircularProgress size={16} />
                        ) : (
                          <DeleteIcon fontSize="small" />
                        )}
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </>
  );
}
