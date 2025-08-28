import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, FolderOpen } from 'lucide-react';
import { Module } from '@/types/language';
import { useModules } from '../hooks/useModules';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { CreateModuleModal } from './CreateModuleModal';
import { EditModuleModal } from './EditModuleModal';

interface ModuleListProps {
  projectId: string;
  onModuleSelect?: (module: Module) => void;
  selectedModuleId?: string;
}

export function ModuleList({ projectId, onModuleSelect, selectedModuleId }: ModuleListProps) {
  const { modules, loading, error, deleteModule } = useModules({ projectId });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [deletingModule, setDeletingModule] = useState<Module | null>(null);

  const handleEdit = (module: Module) => {
    setEditingModule(module);
    setShowEditModal(true);
  };

  const handleDelete = (module: Module) => {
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

  const handleModuleClick = (module: Module) => {
    onModuleSelect?.(module);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>模块管理</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">加载中...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>模块管理</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-destructive">{error}</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>模块管理</CardTitle>
          <Button onClick={() => setShowCreateModal(true)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            创建模块
          </Button>
        </CardHeader>
        <CardContent>
          {modules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">暂无模块</h3>
              <p className="text-muted-foreground mb-4">
                创建模块来组织您的语言映射
              </p>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                创建第一个模块
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {modules.map((module) => (
                <div
                  key={module.id}
                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedModuleId === module.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => handleModuleClick(module)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{module.name}</h3>
                      {module.code === 'default_module' && (
                        <Badge variant="secondary" className="text-xs">
                          默认
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      代码: {module.code}
                    </p>
                    {module.description && (
                      <p className="text-sm text-muted-foreground">
                        {module.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(module);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    {module.code !== 'default_module' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(module);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 创建模块模态框 */}
      <CreateModuleModal
        projectId={projectId}
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />

      {/* 编辑模块模态框 */}
      <EditModuleModal
        projectId={projectId}
        module={editingModule}
        open={showEditModal}
        onOpenChange={setShowEditModal}
      />

      {/* 删除确认对话框 */}
      <ConfirmDialog
        open={!!deletingModule}
        onOpenChange={() => setDeletingModule(null)}
        title="删除模块"
        description={`确定要删除模块 "${deletingModule?.name}" 吗？删除后该模块下的所有语言映射也将被删除。`}
        onConfirm={confirmDelete}
        confirmText="删除"
        variant="destructive"
      />
    </>
  );
}
