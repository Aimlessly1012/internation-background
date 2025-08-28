"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Container,
  Typography,
  Button,
  Box,
  Breadcrumbs,
  Link,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FolderOpen as FolderIcon,
} from "@mui/icons-material";
import { AppHeader } from "@/components";
import { useModules } from "../hooks/useModules";
import { Module } from "@/types/language";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CreateModuleModal } from "./components/CreateModuleModal";
import { EditModuleModal } from "./components/EditModuleModal";

interface ModulesPageProps {
  params: Promise<{ id: string }>;
}

export default function ModulesPage({ params }: ModulesPageProps) {
  const router = useRouter();
  const [projectId, setProjectId] = useState<string>("");
  const [creatingModule, setCreatingModule] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [deletingModule, setDeletingModule] = useState<Module | null>(null);

  // 获取项目ID
  useEffect(() => {
    params.then(({ id }) => {
      setProjectId(id);
    });
  }, [params]);

  const { modules, loading, error, createModule, updateModule, deleteModule } = useModules({
    projectId: projectId || "",
  });

  const handleBackToProject = () => {
    router.push(`/projects/${projectId}`);
  };

  const handleCreateModule = () => {
    setCreatingModule(true);
  };

  const handleEditModule = (module: Module) => {
    setEditingModule(module);
  };

  const handleCreateModuleSubmit = async (data: { name: string; code: string; description?: string }) => {
    await createModule(data);
  };

  const handleEditModuleSubmit = async (moduleId: string, data: { name: string; code: string; description?: string }) => {
    await updateModule(moduleId, data);
  };

  const handleDeleteModule = (module: Module) => {
    setDeletingModule(module);
  };

  const confirmDelete = async () => {
    if (deletingModule) {
      const success = await deleteModule(deletingModule.id);
      if (success) {
        setDeletingModule(null);
      }
    }
  };

  return (
    <>
      {/* 顶部导航栏 */}
      <AppHeader title="模块管理" navItems={[]} />

      <Container maxWidth="lg" sx={{ mt: 10 }}>
        {/* 面包屑导航 */}
        <Box sx={{ mb: 3 }}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link
              color="inherit"
              href="/projects"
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
              href={`/projects/${projectId}`}
              onClick={(e) => {
                e.preventDefault();
                handleBackToProject();
              }}
              sx={{ cursor: "pointer" }}
            >
              项目详情
            </Link>
            <Typography color="text.primary">模块管理</Typography>
          </Breadcrumbs>
        </Box>

        {/* 页面标题和操作区域 */}
        <Box sx={{ mb: 4 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={handleBackToProject}
                size="small"
              >
                返回项目
              </Button>
              <Typography variant="h4" component="h1">
                模块管理
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              size="large"
              onClick={handleCreateModule}
            >
              创建模块
            </Button>
          </Box>
        </Box>

        {/* 错误提示 */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* 模块列表 */}
        {!projectId ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <Typography variant="body1" color="text.secondary">
              加载项目信息中...
            </Typography>
          </Box>
        ) : loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : modules.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: "center", py: 8 }}>
              <FolderIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                暂无模块
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                创建模块来组织您的语言映射
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateModule}
              >
                创建第一个模块
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 3 }}>
            {modules.map((module) => (
              <Card key={module.id} sx={{ height: "100%" }}>
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <Typography variant="h6" component="h3">
                      {module.name}
                    </Typography>
                    {module.code === "default_module" && (
                      <Chip label="默认" size="small" color="primary" />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    代码: {module.code}
                  </Typography>
                  {module.description && (
                    <Typography variant="body2" color="text.secondary">
                      {module.description}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <Tooltip title="编辑模块">
                    <IconButton
                      size="small"
                      onClick={() => handleEditModule(module)}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  {module.code !== "default_module" && (
                    <Tooltip title="删除模块">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteModule(module)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
      </Container>

      {/* 创建模块模态框 */}
      <CreateModuleModal
        open={creatingModule}
        onClose={() => setCreatingModule(false)}
        onSubmit={handleCreateModuleSubmit}
        loading={loading}
      />

      {/* 编辑模块模态框 */}
      <EditModuleModal
        open={!!editingModule}
        onClose={() => setEditingModule(null)}
        onSubmit={handleEditModuleSubmit}
        loading={loading}
        module={editingModule}
      />

      {/* 删除确认对话框 */}
      <ConfirmDialog
        open={!!deletingModule}
        title="删除模块"
        message={`确定要删除模块 "${deletingModule?.name}" 吗？删除后该模块下的所有语言映射也将被删除。`}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingModule(null)}
        confirmText="删除"
        severity="error"
      />
    </>
  );
}
