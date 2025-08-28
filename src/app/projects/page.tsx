"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Container, Typography, Button, Box } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { useProjects } from "@/hooks/useProjects";
import { Project, CreateProjectRequest, UpdateProjectRequest } from "@/types/project";
import { AppHeader, SearchBox } from "@/components";
import { ProjectList } from "./components/ProjectList";
import { CreateProjectModal } from "./components/CreateProjectModal";
import { EditProjectModal } from "./components/EditProjectModal";
import { DeleteProjectDialog } from "./components/DeleteProjectDialog";

export default function ProjectsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  
  const {
    projects,
    loading,
    error,
    pagination,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    creating,
    updating,
    deleting,
  } = useProjects();

  // 处理搜索
  const handleSearch = () => {
    fetchProjects({
      pageIndex: 1,
      pageSize: pagination?.pageSize || 10,
      search: searchQuery,
    });
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    fetchProjects({
      pageIndex: page,
      pageSize: pagination?.pageSize || 10,
      search: searchQuery,
    });
  };

  // 处理创建项目
  const handleCreateProject = async (data: CreateProjectRequest) => {
    const result = await createProject(data);
    if (result) {
      // 创建成功，模态框会自动关闭
    }
  };

  // 处理编辑项目
  const handleUpdateProject = async (id: string, data: UpdateProjectRequest) => {
    const result = await updateProject(id, data);
    if (result) {
      setEditModalOpen(false);
      setProjectToEdit(null);
    }
  };

  // 处理项目操作
  const handleProjectView = (project: Project) => {
    router.push(`/projects/${project.id}`);
  };

  const handleProjectManageModules = (project: Project) => {
    router.push(`/projects/${project.id}/modules`);
  };

  const handleProjectEdit = (project: Project) => {
    setProjectToEdit(project);
    setEditModalOpen(true);
  };

  const handleProjectDelete = (project: Project) => {
    setProjectToDelete(project);
    setDeleteDialogOpen(true);
  };

  // 处理确认删除
  const handleConfirmDelete = async (projectId: string) => {
    const success = await deleteProject(projectId);
    if (success) {
      setDeleteDialogOpen(false);
      setProjectToDelete(null);
    }
  };

  // 处理取消删除
  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setProjectToDelete(null);
  };

  return (
    <>
      {/* 顶部导航栏 */}
      <AppHeader title="国际化管理页面" navItems={[]} />

      <Container maxWidth="lg" sx={{ mt: 10 }}>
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
            <Typography variant="h4" component="h1">
              项目列表
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              size="large"
              onClick={() => setCreateModalOpen(true)}
            >
              新建项目
            </Button>
          </Box>

          {/* 搜索框 */}
          <SearchBox
            value={searchQuery}
            onChange={setSearchQuery}
            onSearch={handleSearch}
            placeholder="搜索项目名称..."
            disabled={loading}
          />
        </Box>

        {/* 项目列表 */}
        <ProjectList
          projects={projects}
          loading={loading}
          error={error}
          pagination={pagination}
          searchQuery={searchQuery}
          onPageChange={handlePageChange}
          onProjectView={handleProjectView}
          onProjectEdit={handleProjectEdit}
          onProjectDelete={handleProjectDelete}
          onProjectManageModules={handleProjectManageModules}
          onCreateProject={() => setCreateModalOpen(true)}
          deleting={deleting}
        />
      </Container>

      {/* 新建项目模态框 */}
      <CreateProjectModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateProject}
        loading={creating}
      />

      {/* 编辑项目模态框 */}
      <EditProjectModal
        open={editModalOpen}
        project={projectToEdit}
        onClose={() => {
          setEditModalOpen(false);
          setProjectToEdit(null);
        }}
        onSubmit={handleUpdateProject}
        loading={updating}
      />

      {/* 删除项目确认对话框 */}
      <DeleteProjectDialog
        open={deleteDialogOpen}
        project={projectToDelete}
        loading={deleting}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
