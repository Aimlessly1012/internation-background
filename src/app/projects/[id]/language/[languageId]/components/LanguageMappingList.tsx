"use client";
import { useState } from "react";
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
  Button,
  InputAdornment,
  MenuItem,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
} from "@mui/icons-material";
import { LanguageMapping, Module } from "@/types/language";
import { EmptyState } from "@/components";
import { formatDateTime } from "@/lib/date-utils";

export interface LanguageMappingListProps {
  mappings: LanguageMapping[];
  loading: boolean;
  error: string | null;
  searchQuery?: string;
  moduleSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  onModuleSearchChange?: (moduleId: string) => void;
  onUpdate?: (
    mappingId: string,
    data: { localeKey: string; localeName: string }
  ) => Promise<boolean>;
  onDelete?: (mappingId: string) => void;
  updating?: boolean;
  deleting?: boolean;
  modules?: Module[];
}

export function LanguageMappingList({
  mappings,
  loading,
  error,
  searchQuery = "",
  moduleSearchQuery = "",
  onSearchChange,
  onModuleSearchChange,
  onUpdate,
  onDelete,
  updating = false,
  deleting = false,
  modules = [],
}: LanguageMappingListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    localeKey: string;
    localeName: string;
  }>({ localeKey: "", localeName: "" });
  const [editErrors, setEditErrors] = useState<{
    localeKey?: string;
    localeName?: string;
  }>({});

  // 过滤映射列表
  const filteredMappings = mappings.filter((mapping) => {
    // 文本搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      const matchesText =
        mapping.localeKey.toLowerCase().includes(query) ||
        mapping.localeName.toLowerCase().includes(query);
      if (!matchesText) return false;
    }

    // 模块搜索过滤
    if (moduleSearchQuery) {
      return mapping.moduleId === moduleSearchQuery;
    }

    return true;
  });

  // 清除搜索
  const handleClearSearch = () => {
    if (onSearchChange) {
      onSearchChange("");
    }
  };

  // 搜索框组件
  const renderSearchBox = () => {
    return (
      <Box sx={{ mb: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
        {/* 文本搜索 */}
        {onSearchChange && (
          <TextField
            size="small"
            placeholder="搜索映射键或映射名称..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ minWidth: 300, flex: 1 }}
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
        )}

        {/* 模块搜索 */}
        {onModuleSearchChange && modules.length > 0 && (
          <TextField
            select
            size="small"
            placeholder="选择模块"
            value={moduleSearchQuery}
            onChange={(e) => onModuleSearchChange(e.target.value)}
            sx={{ minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          >
            <MenuItem value="">
              <em>所有模块</em>
            </MenuItem>
            {modules.map((module) => (
              <MenuItem key={module.id} value={module.id}>
                {module.name}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Box>
    );
  };

  // 开始编辑
  const handleStartEdit = (mapping: LanguageMapping) => {
    setEditingId(mapping.id);
    setEditForm({
      localeKey: mapping.localeKey,
      localeName: mapping.localeName,
    });
    setEditErrors({});
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ localeKey: "", localeName: "" });
    setEditErrors({});
  };

  // 验证编辑表单
  const validateEditForm = (): boolean => {
    const newErrors: { localeKey?: string; localeName?: string } = {};

    if (!editForm.localeKey.trim()) {
      newErrors.localeKey = "映射键不能为空";
    } else {
      const localeKeyRegex = /^[a-z]{2}(-[a-z]{2})?$/;
      if (!localeKeyRegex.test(editForm.localeKey.trim().toLowerCase())) {
        newErrors.localeKey = "映射键格式无效，应为如 'en' 或 'zh-cn' 的格式";
      }
    }

    if (!editForm.localeName.trim()) {
      newErrors.localeName = "映射名称不能为空";
    }

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!editingId || !onUpdate || !validateEditForm()) return;

    const success = await onUpdate(editingId, {
      localeKey: editForm.localeKey.trim().toLowerCase(),
      localeName: editForm.localeName.trim(),
    });

    if (success) {
      handleCancelEdit();
    }
  };

  // 错误提示
  if (error) {
    return (
      <>
        {renderSearchBox()}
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
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    映射键
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    映射名称
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    所属模块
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
                  <TableCell>
                    <Skeleton variant="text" width={80} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={120} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={100} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={120} />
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
  if (filteredMappings.length === 0) {
    return (
      <>
        {renderSearchBox()}
        <Box sx={{ py: 4 }}>
          <EmptyState
            title={searchQuery ? "未找到匹配的映射" : "暂无语言映射"}
            description={
              searchQuery
                ? `没有找到包含 "${searchQuery}" 的映射，请尝试其他关键词`
                : "该语言还没有添加任何映射，点击上方按钮添加第一个映射"
            }
            icon={<EditIcon sx={{ fontSize: 48, color: "text.secondary" }} />}
          />
        </Box>
      </>
    );
  }

  return (
    <>
      {renderSearchBox()}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  映射键
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  映射名称
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  所属模块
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
            {filteredMappings.map((mapping) => (
              <TableRow
                key={mapping.id}
                sx={{
                  "&:last-child td, &:last-child th": { border: 0 },
                  "&:hover": { backgroundColor: "action.hover" },
                }}
              >
                <TableCell>
                  {editingId === mapping.id ? (
                    <TextField
                      size="small"
                      value={editForm.localeKey}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          localeKey: e.target.value,
                        }))
                      }
                      error={!!editErrors.localeKey}
                      helperText={editErrors.localeKey}
                      placeholder="如: en, zh-cn"
                      disabled={updating}
                    />
                  ) : (
                    <Chip
                      label={mapping.localeKey}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  )}
                </TableCell>
                <TableCell>
                  {editingId === mapping.id ? (
                    <TextField
                      size="small"
                      value={editForm.localeName}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          localeName: e.target.value,
                        }))
                      }
                      error={!!editErrors.localeName}
                      helperText={editErrors.localeName}
                      placeholder="如: English, 简体中文"
                      disabled={updating}
                    />
                  ) : (
                    <Typography variant="body2" fontWeight="medium">
                      {mapping.localeName}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  {mapping.module ? (
                    <Chip
                      label={mapping.module.name}
                      size="small"
                      variant="outlined"
                      color="secondary"
                    />
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      默认模块
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {formatDateTime(mapping.createdAt)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Box
                    sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}
                  >
                    {editingId === mapping.id ? (
                      <>
                        <Tooltip title="保存">
                          <IconButton
                            size="small"
                            onClick={handleSaveEdit}
                            disabled={updating}
                            color="primary"
                          >
                            {updating ? (
                              <CircularProgress size={16} />
                            ) : (
                              <SaveIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="取消">
                          <IconButton
                            size="small"
                            onClick={handleCancelEdit}
                            disabled={updating}
                          >
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    ) : (
                      <>
                        {onUpdate && (
                          <Tooltip title="编辑">
                            <IconButton
                              size="small"
                              onClick={() => handleStartEdit(mapping)}
                              disabled={deleting || updating}
                              color="primary"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {onDelete && (
                          <Tooltip title="删除">
                            <IconButton
                              size="small"
                              onClick={() => onDelete(mapping.id)}
                              disabled={deleting || updating}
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
                      </>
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
