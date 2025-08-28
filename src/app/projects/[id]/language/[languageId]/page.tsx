"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Breadcrumbs,
  Link,
  CircularProgress,
  Alert,
  Chip,
  Divider,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Translate as TranslateIcon,
  Code as CodeIcon,
  Language as LanguageIcon,
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";
import { AppHeader } from "@/components";
import { Language, Module } from "@/types/language";
import { LanguageMappingList } from "./components/LanguageMappingList";
import { CreateLanguageMappingModal } from "./components/CreateLanguageMappingModal";
import { ImportMappingModal } from "./components/ImportMappingModal";
import { ExportMappingModal } from "./components/ExportMappingModal";
import { useLanguageMappings } from "./hooks/useLanguageMappings";

export default function LanguageMappingPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const languageId = params.languageId as string;

  const [language, setLanguage] = useState<Language | null>(null);
  const [project, setProject] = useState<{ name: string } | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [mappingSearchQuery, setMappingSearchQuery] = useState("");
  const [moduleSearchQuery, setModuleSearchQuery] = useState("");

  const {
    mappings,
    loading: mappingsLoading,
    error: mappingsError,
    fetchMappings,
    createMapping,
    updateMapping,
    deleteMapping,
    batchImportMappings,
    creating,
    updating,
    deleting,
    importing,
  } = useLanguageMappings(projectId, languageId);

  // 获取语言详情和项目信息
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 并行获取语言详情、项目信息和模块列表
        const [languageResponse, projectResponse, modulesResponse] = await Promise.all([
          fetch(`/api/project/${projectId}/language/${languageId}`),
          fetch(`/api/project/${projectId}`),
          fetch(`/api/project/${projectId}/modules`)
        ]);

        const [languageData, projectData, modulesData] = await Promise.all([
          languageResponse.json(),
          projectResponse.json(),
          modulesResponse.json()
        ]);

        if (!languageResponse.ok) {
          throw new Error(languageData.message || "获取语言详情失败");
        }

        if (!languageData.success || !languageData.data) {
          throw new Error(languageData.message || "语言不存在");
        }

        setLanguage(languageData.data);

        if (projectResponse.ok && projectData.success && projectData.data) {
          setProject({ name: projectData.data.name });
        }

        if (modulesResponse.ok && modulesData.success && modulesData.data) {
          setModules(modulesData.data);
        }
      } catch (err) {
        console.error("获取数据失败:", err);
        setError(err instanceof Error ? err.message : "获取数据失败");
      } finally {
        setLoading(false);
      }
    };

    if (projectId && languageId) {
      fetchData();
    }
  }, [projectId, languageId]);

  // 处理返回
  const handleGoBack = () => {
    router.push(`/projects/${projectId}`);
  };

  // 处理创建映射
  const handleCreateMapping = async (data: {
    localeKey: string;
    localeName: string;
  }) => {
    const result = await createMapping(data);
    if (result) {
      setCreateModalOpen(false);
    }
  };

  // 处理更新映射
  const handleUpdateMapping = async (
    mappingId: string,
    data: { localeKey: string; localeName: string }
  ) => {
    return await updateMapping(mappingId, data);
  };

  // 处理删除映射
  const handleDeleteMapping = async (mappingId: string) => {
    if (window.confirm("确定要删除此语言映射吗？")) {
      await deleteMapping(mappingId);
    }
  };

  // 处理批量导入映射
  const handleImportMappings = async (mappings: Array<{ localeKey: string; localeName: string }>) => {
    const result = await batchImportMappings(mappings);
    if (result) {
      setImportModalOpen(false);
    }
    return result;
  };

  // 处理导出映射
  const handleExportMappings = async (format: 'flat' | 'nested') => {
    try {
      setExporting(true);
      
      const response = await fetch(
        `/api/project/${projectId}/language/${languageId}/mapping/export?format=${format}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '导出失败');
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        // 创建下载链接
        const blob = new Blob([JSON.stringify(result.data.translations, null, 2)], {
          type: 'application/json;charset=utf-8'
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.data.exportInfo.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        setExportModalOpen(false);
        return true;
      } else {
        throw new Error(result.message || '导出失败');
      }
    } catch (error) {
      console.error('导出映射失败:', error);
      alert(`导出失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <>
        <AppHeader title="语言映射" navItems={[]} />
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "50vh",
            }}
          >
            <CircularProgress />
          </Box>
        </Container>
      </>
    );
  }

  if (error || !language) {
    return (
      <>
        <AppHeader title="语言映射" navItems={[]} />
        <Container maxWidth="lg">
          <Box sx={{ mt: 4 }}>
            <Alert severity="error" sx={{ mb: 3 }}>
              {error || "语言不存在"}
            </Alert>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={handleGoBack}
            >
              返回项目详情
            </Button>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <AppHeader title="语言映射" navItems={[]} />

      <Container maxWidth="lg" sx={{ mt: 10 }}>
        {/* 面包屑导航 */}
        <Box sx={{ mt: 2, mb: 3 }}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link
              color="inherit"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                router.push("/projects");
              }}
              sx={{ cursor: "pointer" }}
            >
              项目列表
            </Link>
            <Link
              color="inherit"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleGoBack();
              }}
              sx={{ cursor: "pointer" }}
            >
              项目详情
            </Link>
            <Typography color="text.primary">
              {language.name} - 语言映射
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* 语言信息卡片 */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              {language.name} 的语言映射
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CodeIcon sx={{ fontSize: 20, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  语言代码:
                </Typography>
                <Chip
                  label={language.code}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              语言ID: {language.id}
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* 映射管理区域 */}
          <Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <TranslateIcon sx={{ fontSize: 24, color: "primary.main" }} />
                <Typography variant="h5" component="h2">
                  语言映射管理
                </Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => setExportModalOpen(true)}
                  disabled={exporting || mappings.length === 0}
                >
                  导出JSON
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => setImportModalOpen(true)}
                  disabled={importing}
                >
                  导入JSON
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateModalOpen(true)}
                  disabled={creating}
                >
                  添加映射
                </Button>
              </Box>
            </Box>

            {/* 映射列表 */}
            <LanguageMappingList
              mappings={mappings}
              loading={mappingsLoading}
              error={mappingsError}
              searchQuery={mappingSearchQuery}
              moduleSearchQuery={moduleSearchQuery}
              onSearchChange={setMappingSearchQuery}
              onModuleSearchChange={setModuleSearchQuery}
              onUpdate={handleUpdateMapping}
              onDelete={handleDeleteMapping}
              updating={updating}
              deleting={deleting}
              modules={modules}
            />
          </Box>
        </Paper>

        {/* 返回按钮 */}
        <Box sx={{ mb: 4 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleGoBack}
          >
            返回项目详情
          </Button>
        </Box>
      </Container>

      {/* 创建映射模态框 */}
      <CreateLanguageMappingModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateMapping}
        loading={creating}
        modules={modules}
      />

      {/* 导入映射模态框 */}
      <ImportMappingModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportMappings}
        importing={importing}
      />

      {/* 导出映射模态框 */}
      <ExportMappingModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onExport={handleExportMappings}
        exporting={exporting}
        projectName={project?.name || "未知项目"}
        languageCode={language?.code}
        languageName={language?.name}
        mappingCount={mappings.length}
      />
    </>
  );
}
