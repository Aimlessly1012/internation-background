"use client";
import { useState, useEffect } from "react";
import { Container, Typography, Button, Box, Alert } from "@mui/material";
import { useModules } from "../projects/[id]/hooks/useModules";

export default function TestInfiniteLoopPage() {
  const [callCount, setCallCount] = useState(0);
  const [testResult, setTestResult] = useState<string>("");
  
  // 使用一个测试项目ID
  const testProjectId = "68aec4570be58eca02e9a58c";
  
  const { modules, loading, error, fetchModules } = useModules({
    projectId: testProjectId,
  });

  // 监听API调用次数
  useEffect(() => {
    setCallCount(prev => prev + 1);
  }, [modules]);

  const runTest = () => {
    setCallCount(0);
    setTestResult("开始测试...\n");
    
    // 等待一段时间观察调用次数
    setTimeout(() => {
      if (callCount <= 2) {
        setTestResult(prev => prev + `✅ 测试通过！API调用次数: ${callCount} (正常范围)\n`);
      } else {
        setTestResult(prev => prev + `❌ 检测到无限循环！API调用次数: ${callCount}\n`);
      }
    }, 3000);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        无限循环测试
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          onClick={runTest}
          disabled={loading}
        >
          开始测试
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          当前状态
        </Typography>
        <Typography variant="body2" color="text.secondary">
          API调用次数: {callCount}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          加载状态: {loading ? "加载中" : "已完成"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          模块数量: {modules.length}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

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
          1. 点击"开始测试"按钮
          2. 观察API调用次数
          3. 正常情况下应该只调用1-2次
          4. 如果调用次数持续增加，说明存在无限循环
        </Typography>
      </Box>
    </Container>
  );
}
