import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";

// 导出语言映射接口
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; languageId: string }> }
) {
  try {
    const { id: projectId, languageId } = await params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'flat'; // flat | nested
    
    // 检查项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, name: true },
    });

    if (!project) {
      return Response.json(
        ApiResponse.error("项目不存在"),
        { status: 404 }
      );
    }

    // 检查语言是否存在
    const language = await prisma.language.findFirst({
      where: {
        id: languageId,
        projectId: projectId,
      },
      select: { id: true, code: true, name: true },
    });

    if (!language) {
      return Response.json(
        ApiResponse.error("语言不存在"),
        { status: 404 }
      );
    }

    // 获取所有语言映射
    const mappings = await prisma.languageMapping.findMany({
      where: {
        languageId: languageId,
      },
      select: {
        localeKey: true,
        localeName: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        localeKey: 'asc',
      },
    });

    if (mappings.length === 0) {
      return Response.json(
        ApiResponse.error("该语言没有任何映射数据"),
        { status: 404 }
      );
    }

    // 根据格式转换数据
    let exportData: any;
    
    if (format === 'nested') {
      // 嵌套格式：将点分隔的键转换为嵌套对象
      exportData = {};
      mappings.forEach(mapping => {
        const keys = mapping.localeKey.split('.');
        let current = exportData;
        
        for (let i = 0; i < keys.length - 1; i++) {
          const key = keys[i];
          if (!(key in current)) {
            current[key] = {};
          }
          current = current[key];
        }
        
        current[keys[keys.length - 1]] = mapping.localeName;
      });
    } else {
      // 平铺格式：直接键值对
      exportData = {};
      mappings.forEach(mapping => {
        exportData[mapping.localeKey] = mapping.localeName;
      });
    }

    // 生成文件名
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const filename = `${project.name}_${language.code}_${format}_${timestamp}.json`;

    // 生成元数据
    const metadata = {
      exportInfo: {
        projectId: project.id,
        projectName: project.name,
        languageId: language.id,
        languageCode: language.code,
        languageName: language.name,
        format: format,
        totalCount: mappings.length,
        exportTime: new Date().toISOString(),
        filename: filename,
      },
      translations: exportData,
    };

    return Response.json(
      ApiResponse.success(metadata, `成功导出 ${mappings.length} 个语言映射`),
      { 
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
          'Cache-Control': 'no-cache',
        },
      }
    );

  } catch (error) {
    console.error("导出语言映射失败:", error);
    return Response.json(
      ApiResponse.error("服务器内部错误"),
      { status: 500 }
    );
  }
}
