"use client";
import { useState } from "react";
import { Button, Container, Typography, Box } from "@mui/material";
import { CreateModuleModal } from "../projects/[id]/modules/components/CreateModuleModal";
import { EditModuleModal } from "../projects/[id]/modules/components/EditModuleModal";
import { Module } from "@/types/language";

export default function TestModuleModalsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [testModule] = useState<Module>({
    id: "test-module-id",
    name: "测试模块",
    code: "test_module",
    description: "这是一个测试模块",
    projectCode: "test-project",
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: "test-project-id",
  });

  const handleCreateSubmit = async (data: { name: string; code: string; description?: string }) => {
    console.log("创建模块数据:", data);
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    alert(`创建模块成功: ${data.name}`);
  };

  const handleEditSubmit = async (moduleId: string, data: { name: string; code: string; description?: string }) => {
    console.log("编辑模块数据:", { moduleId, ...data });
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    alert(`更新模块成功: ${data.name}`);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        模块模态框测试页面
      </Typography>
      
      <Box sx={{ display: "flex", gap: 2, mb: 4 }}>
        <Button 
          variant="contained" 
          onClick={() => setShowCreateModal(true)}
        >
          测试创建模块模态框
        </Button>
        
        <Button 
          variant="outlined" 
          onClick={() => setShowEditModal(true)}
        >
          测试编辑模块模态框
        </Button>
      </Box>

      <Typography variant="body1" color="text.secondary">
        点击上面的按钮来测试模块创建和编辑的模态框组件。
      </Typography>

      {/* 创建模块模态框 */}
      <CreateModuleModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateSubmit}
        loading={false}
      />

      {/* 编辑模块模态框 */}
      <EditModuleModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleEditSubmit}
        loading={false}
        module={testModule}
      />
    </Container>
  );
}
