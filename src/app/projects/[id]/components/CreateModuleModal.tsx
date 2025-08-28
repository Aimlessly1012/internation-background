import React, { useState } from 'react';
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
import { toast } from 'sonner';

interface CreateModuleModalProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateModuleModal({ projectId, open, onOpenChange }: CreateModuleModalProps) {
  const { createModule } = useModules({ projectId });
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.code.trim()) {
      toast.error('请填写模块名称和代码');
      return;
    }

    setLoading(true);
    try {
      const result = await createModule({
        name: formData.name.trim(),
        code: formData.code.trim().toLowerCase().replace(/\s+/g, '_'),
        description: formData.description.trim() || undefined,
      });

      if (result) {
        toast.success('模块创建成功');
        onOpenChange(false);
        resetForm();
      }
    } catch (error) {
      console.error('创建模块失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const handleNameChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      name: value,
      // 自动生成代码
      code: value.trim().toLowerCase().replace(/\s+/g, '_'),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>创建模块</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">模块名称 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="例如：用户管理"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="code">模块代码 *</Label>
            <Input
              id="code"
              value={formData.code}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                code: e.target.value.toLowerCase().replace(/\s+/g, '_'),
              }))}
              placeholder="例如：user_management"
              required
            />
            <p className="text-xs text-muted-foreground">
              代码将自动转换为小写并用下划线分隔
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">描述</Label>
            <Textarea
              id="description"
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
              {loading ? '创建中...' : '创建模块'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
