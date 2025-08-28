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
  Language as LanguageIcon,
  Code as CodeIcon,
  Download as DownloadIcon,
  CloudUpload as CloudUploadIcon,
  Sync as SyncIcon,
} from "@mui/icons-material";
import { AppHeader } from "@/components";
import { Project } from "@/types/project";
import { Language } from "@/types/language";
import { LanguageList } from "./components/LanguageList";
import { CreateLanguageModal } from "./components/CreateLanguageModal";
import { BatchExportLanguagesModal } from "./components/BatchExportLanguagesModal";
import { BatchImportLanguagesModal } from "./components/BatchImportLanguagesModal";
import { SyncLanguageMappingsModal } from "./components/SyncLanguageMappingsModal";
import { useLanguages } from "./hooks/useLanguages";
import { useLanguageSync } from "./hooks/useLanguageSync";
import { formatDateTime } from "@/lib/date-utils";

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [batchExportModalOpen, setBatchExportModalOpen] = useState(false);
  const [batchImportModalOpen, setBatchImportModalOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [batchExporting, setBatchExporting] = useState(false);
  const [batchImporting, setBatchImporting] = useState(false);
  const [languageSearchQuery, setLanguageSearchQuery] = useState("");

  const {
    languages,
    loading: languagesLoading,
    error: languagesError,
    fetchLanguages,
    createLanguage,
    deleteLanguage,
    batchDeleteLanguages,
    creating,
    deleting,
    batchDeleting,
  } = useLanguages(projectId);

  const { syncing, syncMappingsFromLanguage } = useLanguageSync();

  // 获取项目详情
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/project/${projectId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "获取项目详情失败");
        }

        if (!data.success || !data.data) {
          throw new Error(data.message || "项目不存在");
        }

        setProject(data.data);
      } catch (err) {
        console.error("获取项目详情失败:", err);
        setError(err instanceof Error ? err.message : "获取项目详情失败");
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchProject();
    }
  }, [projectId]);

  // 处理返回
  const handleGoBack = () => {
    router.push("/projects");
  };

  // 处理创建语言
  const handleCreateLanguage = async (data: {
    code: string;
    name: string;
    locale?: Record<string, string>;
  }) => {
    const result = await createLanguage(data);
    if (result) {
      setCreateModalOpen(false);
    }
  };

  // 处理查看语言详情
  const handleViewLanguage = (language: Language) => {
    router.push(`/projects/${projectId}/language/${language.id}`);
  };

  // 处理删除语言
  const handleDeleteLanguage = async (language: Language) => {
    if (window.confirm(`确定要删除语言 "${language.name}" 吗？`)) {
      await deleteLanguage(language.id);
    }
  };

  // 处理批量删除语言
  const handleBatchDeleteLanguages = async (languageIds: string[]) => {
    const result = await batchDeleteLanguages(languageIds);
    if (result) {
      // 可以显示成功消息，或者让用户知道删除了多少个语言
      console.log(`成功删除 ${languageIds.length} 个语言`);
    }
  };

  // 处理批量导出所有语言
  const handleBatchExportLanguages = async (
    format: "flat" | "nested",
    exportType: "single" | "separate"
  ) => {
    try {
      setBatchExporting(true);

      if (exportType === "single") {
        // 单文件导出
        const response = await fetch(
          `/api/project/${projectId}/language/export-all?format=${format}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "导出失败");
        }

        const result = await response.json();

        if (result.success && result.data) {
          // 创建下载链接
          const blob = new Blob(
            [JSON.stringify(result.data.translations, null, 2)],
            {
              type: "application/json;charset=utf-8",
            }
          );
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = result.data.exportInfo.filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } else {
          throw new Error(result.message || "导出失败");
        }
      } else {
        // 分文件夹导出 - 使用ZIP
        const response = await fetch(
          `/api/project/${projectId}/language/export-all?format=${format}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "导出失败");
        }

        const result = await response.json();

        if (result.success && result.data) {
          // 动态导入JSZip
          const JSZip = (await import("jszip")).default;
          const zip = new JSZip();

          const { exportInfo, translations } = result.data;

          // 为每个语言创建文件夹和文件
          Object.entries(translations).forEach(
            ([languageCode, languageData]) => {
              if (
                languageData &&
                Object.keys(languageData as Record<string, any>).length > 0
              ) {
                const folderName = languageCode;
                const translationsFile = JSON.stringify(languageData, null, 2);
                zip
                  .folder(folderName)
                  ?.file("translations.json", translationsFile);
              }
            }
          );

          // 添加导出信息文件
          zip.file("export-info.json", JSON.stringify(exportInfo, null, 2));

          // 生成并下载ZIP文件
          const zipBlob = await zip.generateAsync({ type: "blob" });
          const timestamp = new Date()
            .toISOString()
            .slice(0, 19)
            .replace(/[:-]/g, "");
          const zipFilename = `${
            project?.name || "project"
          }_all_languages_${format}_${timestamp}.zip`;

          const url = URL.createObjectURL(zipBlob);
          const link = document.createElement("a");
          link.href = url;
          link.download = zipFilename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } else {
          throw new Error(result.message || "导出失败");
        }
      }

      setBatchExportModalOpen(false);
      return true;
    } catch (error) {
      console.error("批量导出失败:", error);
      alert(`导出失败: ${error instanceof Error ? error.message : "未知错误"}`);
      return false;
    } finally {
      setBatchExporting(false);
    }
  };

  // 处理同步映射
  const handleSyncMappings = async (
    sourceLanguageId: string,
    translationMode: "keep_source" | "auto_translate",
    targetLanguageIds?: string[]
  ) => {
    try {
      const result = await syncMappingsFromLanguage(projectId, {
        sourceLanguageId,
        translationMode,
        targetLanguageIds,
      });

      if (result && result.success) {
        // 刷新语言列表以显示更新后的映射数量
        await fetchLanguages();

        return result;
      }

      return null;
    } catch (error) {
      console.error("同步映射失败:", error);
      throw error;
    }
  };

  // 处理批量导入多语言
  const handleBatchImportLanguages = async (
    languagesData: Array<{
      code: string;
      name: string;
      mappings: Array<{ localeKey: string; localeName: string }>;
      filename?: string;
    }>
  ) => {
    try {
      setBatchImporting(true);

      // 检查是否有文件名，如果有则使用FormData上传（新的多文件方式）
      const hasFilenames = languagesData.some((lang) => lang.filename);

      let response: Response;

      if (hasFilenames) {
        // 使用FormData上传（实际上这里我们不需要重新构建文件，
        // 因为前端解析已经完成，直接发送JSON数据即可）
        response = await fetch(
          `/api/project/${projectId}/language/batch-import`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ languages: languagesData }),
          }
        );
      } else {
        // 原有的JSON方式
        response = await fetch(
          `/api/project/${projectId}/language/batch-import`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ languages: languagesData }),
          }
        );
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "导入失败");
      }

      const result = await response.json();

      if (result.success) {
        // 刷新语言列表
        await fetchLanguages();
        setBatchImportModalOpen(false);

        // 显示成功消息
        const { data } = result;
        alert(
          `导入成功！\n新增语言: ${data.newLanguages}\n更新语言: ${data.updatedLanguages}\n总映射: ${data.totalMappings}`
        );

        return true;
      } else {
        throw new Error(result.message || "导入失败");
      }
    } catch (error) {
      console.error("批量导入失败:", error);
      alert(`导入失败: ${error instanceof Error ? error.message : "未知错误"}`);
      return false;
    } finally {
      setBatchImporting(false);
    }
  };

  if (loading) {
    return (
      <>
        <AppHeader title="项目详情" navItems={[]} />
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

  if (error || !project) {
    return (
      <>
        <AppHeader title="项目详情" navItems={[]} />
        <Container maxWidth="lg">
          <Box sx={{ mt: 4 }}>
            <Alert severity="error" sx={{ mb: 3 }}>
              {error || "项目不存在"}
            </Alert>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={handleGoBack}
            >
              返回项目列表
            </Button>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <AppHeader title="项目详情" navItems={[]} />

      <Container maxWidth="lg" sx={{ mt: 10 }}>
        {/* 面包屑导航 */}
        <Box sx={{ mt: 2, mb: 3 }}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link
              color="inherit"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleGoBack();
              }}
              sx={{ cursor: "pointer" }}
            >
              项目列表
            </Link>
            <Typography color="text.primary">{project.name}</Typography>
          </Breadcrumbs>
        </Box>

        {/* 项目信息卡片 */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              {project.name}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CodeIcon sx={{ fontSize: 20, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  项目代码:
                </Typography>
                <Chip
                  label={project.projectCode}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              创建时间: {formatDateTime(project.createdAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              更新时间: {formatDateTime(project.updatedAt)}
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* 语言管理区域 */}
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
                <LanguageIcon sx={{ fontSize: 24, color: "primary.main" }} />
                <Typography variant="h5" component="h2">
                  语言管理
                </Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<SyncIcon />}
                  onClick={() => setSyncModalOpen(true)}
                  disabled={syncing || languages.length < 2}
                  color="secondary"
                >
                  同步映射
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => setBatchImportModalOpen(true)}
                  disabled={batchImporting}
                >
                  批量导入
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => setBatchExportModalOpen(true)}
                  disabled={batchExporting || languages.length === 0}
                >
                  批量导出
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateModalOpen(true)}
                  disabled={creating}
                >
                  添加语言
                </Button>
              </Box>
            </Box>

            {/* 语言列表 */}
            <LanguageList
              languages={languages}
              loading={languagesLoading}
              error={languagesError}
              searchQuery={languageSearchQuery}
              onSearchChange={setLanguageSearchQuery}
              onView={handleViewLanguage}
              onDelete={handleDeleteLanguage}
              onBatchDelete={handleBatchDeleteLanguages}
              deleting={deleting}
              batchDeleting={batchDeleting}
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
            返回项目列表
          </Button>
        </Box>
      </Container>

      {/* 创建语言模态框 */}
      <CreateLanguageModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateLanguage}
        loading={creating}
      />

      {/* 批量导入语言模态框 */}
      <BatchImportLanguagesModal
        open={batchImportModalOpen}
        onClose={() => setBatchImportModalOpen(false)}
        onImport={handleBatchImportLanguages}
        importing={batchImporting}
        projectName={project?.name}
      />

      {/* 批量导出语言模态框 */}
      <BatchExportLanguagesModal
        open={batchExportModalOpen}
        onClose={() => setBatchExportModalOpen(false)}
        onExport={handleBatchExportLanguages}
        exporting={batchExporting}
        projectName={project?.name}
        languages={languages}
      />

      {/* 同步映射模态框 */}
      <SyncLanguageMappingsModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        onSync={handleSyncMappings}
        syncing={syncing}
        languages={languages}
        projectName={project?.name}
      />
    </>
  );
}
