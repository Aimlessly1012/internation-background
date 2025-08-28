"use client";
import { useState, useEffect } from "react";
import { Container, Typography, Button, Box, Alert } from "@mui/material";

export default function TestModulesPage() {
  const [testResult, setTestResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const testModulesAPI = async () => {
    setLoading(true);
    setTestResult("");

    try {
      // 测试获取项目列表
      const projectsResponse = await fetch("/api/project?pageIndex=1&pageSize=1");
      const projectsData = await projectsResponse.json();

      if (!projectsData.success || !projectsData.data || projectsData.data.length === 0) {
        setTestResult("❌ 没有找到项目，无法测试模块API");
        return;
      }

      const projectId = projectsData.data[0].id;
      setTestResult(`✅ 找到项目: ${projectsData.data[0].name} (${projectId})\n`);

      // 测试获取模块列表
      const modulesResponse = await fetch(`/api/project/${projectId}/modules`);
      
      if (!modulesResponse.ok) {
        setTestResult(prev => prev + `❌ 模块API请求失败: ${modulesResponse.status} ${modulesResponse.statusText}\n`);
        return;
      }

      const modulesData = await modulesResponse.json();
      
      if (modulesData.success) {
        setTestResult(prev => prev + `✅ 模块API正常，找到 ${modulesData.data.length} 个模块\n`);
        
        if (modulesData.data.length > 0) {
          setTestResult(prev => prev + `📋 模块列表:\n${modulesData.data.map((m: any) => `  - ${m.name} (${m.code})`).join('\n')}\n`);
        }

        // 测试创建模块
        setTestResult(prev => prev + `\n🧪 测试创建模块...\n`);
        try {
          const createResponse = await fetch(`/api/project/${projectId}/modules`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: '测试模块',
              code: 'test_module_' + Date.now(),
              description: 'API测试创建的模块'
            }),
          });

          if (createResponse.ok) {
            const createData = await createResponse.json();
            if (createData.success) {
              setTestResult(prev => prev + `✅ 创建模块成功: ${createData.data.name}\n`);
            } else {
              setTestResult(prev => prev + `❌ 创建模块失败: ${createData.message}\n`);
            }
          } else {
            setTestResult(prev => prev + `❌ 创建模块请求失败: ${createResponse.status}\n`);
          }
        } catch (error) {
          setTestResult(prev => prev + `❌ 创建模块异常: ${error instanceof Error ? error.message : '未知错误'}\n`);
        }
      } else {
        setTestResult(prev => prev + `❌ 模块API返回错误: ${modulesData.message}\n`);
      }

    } catch (error) {
      setTestResult(`❌ 测试失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        模块管理功能测试
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          onClick={testModulesAPI}
          disabled={loading}
        >
          {loading ? "测试中..." : "测试模块API"}
        </Button>
      </Box>

      {testResult && (
        <Alert severity={testResult.includes("❌") ? "error" : "success"} sx={{ whiteSpace: "pre-line" }}>
          {testResult}
        </Alert>
      )}

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          测试说明
        </Typography>
        <Typography variant="body2" color="text.secondary">
          1. 点击"测试模块API"按钮开始测试
          2. 系统会自动查找第一个项目
          3. 然后测试该项目的模块API
          4. 显示测试结果和模块列表
        </Typography>
      </Box>
    </Container>
  );
}
