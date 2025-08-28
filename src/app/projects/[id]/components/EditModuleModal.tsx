import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useModules } from '../hooks/useModules';
import { Module } from '@/types/language';
import { toast } from 'sonner';

interface EditModuleModalProps {
  projectId: string;
  module: Module | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditModuleModal({ projectId, module, open, onOpenChange }: EditModuleModalProps) {
  const { updateModule } = useModules({ projectId });
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
  });

  // 当模块数据变化时更新表单
  useEffect(() => {
    if (module) {
      setFormData({
        name: module.name,
        code: module.code,
        description: module.description || '',
      });
    }
  }, [module]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!module) return;
    
    if (!formData.name.trim() || !formData.code.trim()) {
      toast.error('请填写模块名称和代码');
      return;
    }

    setLoading(true);
    try {
      const result = await updateModule(module.id, {
        name: formData.name.trim(),
        code: formData.code.trim().toLowerCase().replace(/\s+/g, '_'),
        description: formData.description.trim() || undefined,
      });

      if (result) {
        toast.success('模块更新成功');
        onOpenChange(false);
      }
    } catch (error) {
      console.error('更新模块失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // 重置表单到原始数据
      if (module) {
        setFormData({
          name: module.name,
          code: module.code,
          description: module.description || '',
        });
      }
    }
    onOpenChange(newOpen);
  };

  const handleNameChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      name: value,
      // 只有非默认模块才自动生成代码
      code: module?.code === 'default_module' ? prev.code : value.trim().toLowerCase().replace(/\s+/g, '_'),
    }));
  };

  if (!module) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>编辑模块</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">模块名称 *</Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="例如：用户管理"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-code">模块代码 *</Label>
            <Input
              id="edit-code"
              value={formData.code}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                code: e.target.value.toLowerCase().replace(/\s+/g, '_'),
              }))}
              placeholder="例如：user_management"
              required
              disabled={module.code === 'default_module'}
            />
            {module.code === 'default_module' && (
              <p className="text-xs text-muted-foreground">
                默认模块的代码不能修改
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              代码将自动转换为小写并用下划线分隔
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-description">描述</Label>
            <Textarea
              id="edit-description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                description: e.target.value,
              }))}
              placeholder="模块的详细描述（可选）"
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? '更新中...' : '更新模块'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
