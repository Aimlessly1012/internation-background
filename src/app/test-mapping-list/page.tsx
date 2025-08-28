"use client";
import { useState, useEffect } from "react";
import { Container, Typography, Box, Alert } from "@mui/material";
import { LanguageMappingList } from "../projects/[id]/language/[languageId]/components/LanguageMappingList";
import { LanguageMapping, Module } from "@/types/language";

export default function TestMappingListPage() {
  const [mappings, setMappings] = useState<LanguageMapping[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleSearchQuery, setModuleSearchQuery] = useState("");

  // 模拟数据
  useEffect(() => {
    const mockModules: Module[] = [
      {
        id: "module-1",
        name: "默认模块",
        code: "default_module",
        description: "系统默认模块",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        projectId: "project-1",
      },
      {
        id: "module-2",
        name: "用户管理",
        code: "user_management",
        description: "用户管理相关功能",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        projectId: "project-1",
      },
      {
        id: "module-3",
        name: "订单系统",
        code: "order_system",
        description: "订单管理功能",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        projectId: "project-1",
      },
    ];

    const mockMappings: LanguageMapping[] = [
      {
        id: "mapping-1",
        localeKey: "nav_home",
        localeName: "首页",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        languageId: "lang-1",
        moduleId: "module-1",
        module: mockModules[0],
      },
      {
        id: "mapping-2",
        localeKey: "user_profile",
        localeName: "用户资料",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        languageId: "lang-1",
        moduleId: "module-2",
        module: mockModules[1],
      },
      {
        id: "mapping-3",
        localeKey: "order_list",
        localeName: "订单列表",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        languageId: "lang-1",
        moduleId: "module-3",
        module: mockModules[2],
      },
      {
        id: "mapping-4",
        localeKey: "nav_about",
        localeName: "关于我们",
        projectCode: "test",
        createdAt: new Date(),
        updatedAt: new Date(),
        languageId: "lang-1",
        moduleId: "module-1",
        module: mockModules[0],
      },
    ];

    setModules(mockModules);
    setMappings(mockMappings);
    setLoading(false);
  }, []);

  const handleUpdateMapping = async (mappingId: string, data: { localeKey: string; localeName: string }) => {
    console.log("更新映射:", { mappingId, ...data });
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true;
  };

  const handleDeleteMapping = (mappingId: string) => {
    console.log("删除映射:", mappingId);
    // 模拟删除
    setMappings(prev => prev.filter(m => m.id !== mappingId));
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        语言映射列表测试页面
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        测试语言映射列表的新功能：模块列显示和模块搜索功能
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <LanguageMappingList
        mappings={mappings}
        loading={loading}
        error={error}
        searchQuery={searchQuery}
        moduleSearchQuery={moduleSearchQuery}
        onSearchChange={setSearchQuery}
        onModuleSearchChange={setModuleSearchQuery}
        onUpdate={handleUpdateMapping}
        onDelete={handleDeleteMapping}
        updating={false}
        deleting={false}
        modules={modules}
      />

      <Box sx={{ mt: 4, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
        <Typography variant="h6" gutterBottom>
          调试信息
        </Typography>
        <Typography variant="body2" color="text.secondary">
          搜索查询: "{searchQuery}" | 模块搜索: "{moduleSearchQuery}"
        </Typography>
        <Typography variant="body2" color="text.secondary">
          总映射数: {mappings.length} | 过滤后映射数: {mappings.filter(m => {
            if (searchQuery) {
              const query = searchQuery.toLowerCase().trim();
              if (!m.localeKey.toLowerCase().includes(query) && 
                  !m.localeName.toLowerCase().includes(query)) {
                return false;
              }
            }
            if (moduleSearchQuery) {
              return m.moduleId === moduleSearchQuery;
            }
            return true;
          }).length}
        </Typography>
      </Box>
    </Container>
  );
}
