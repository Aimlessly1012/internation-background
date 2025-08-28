import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";

// 批量导出项目下所有语言映射
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'flat'; // flat | nested
    
    // 检查项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { 
        id: true, 
        name: true,
        createdAt: true,
      },
    });

    if (!project) {
      return Response.json(
        ApiResponse.error("项目不存在"),
        { status: 404 }
      );
    }

    // 获取项目下所有语言及其映射
    const languages = await prisma.language.findMany({
      where: {
        projectId: projectId,
      },
      include: {
        mappings: {
          select: {
            localeKey: true,
            localeName: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            localeKey: 'asc',
          },
        },
      },
      orderBy: {
        code: 'asc',
      },
    });

    if (languages.length === 0) {
      return Response.json(
        ApiResponse.error("该项目没有任何语言"),
        { status: 404 }
      );
    }

    // 统计总映射数量
    const totalMappings = languages.reduce((total, lang) => total + lang.mappings.length, 0);

    if (totalMappings === 0) {
      return Response.json(
        ApiResponse.error("该项目下所有语言都没有映射数据"),
        { status: 404 }
      );
    }

    // 转换数据为导出格式
    const exportData: Record<string, any> = {};
    const languageStats: Array<{
      code: string;
      name: string;
      mappingCount: number;
      hasData: boolean;
    }> = [];

    languages.forEach(language => {
      const langData: Record<string, any> = {};
      
      if (language.mappings.length > 0) {
        if (format === 'nested') {
          // 嵌套格式：将点分隔的键转换为嵌套对象
          language.mappings.forEach(mapping => {
            const keys = mapping.localeKey.split('.');
            let current = langData;
            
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
          language.mappings.forEach(mapping => {
            langData[mapping.localeKey] = mapping.localeName;
          });
        }
      }

      exportData[language.code] = langData;
      languageStats.push({
        code: language.code,
        name: language.name,
        mappingCount: language.mappings.length,
        hasData: language.mappings.length > 0,
      });
    });

    // 生成文件名
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const filename = `${project.name}_all_languages_${format}_${timestamp}.json`;

    // 生成导出元数据
    const exportInfo = {
      projectId: project.id,
      projectName: project.name,
      format: format,
      totalLanguages: languages.length,
      totalMappings: totalMappings,
      exportTime: new Date().toISOString(),
      filename: filename,
      languageStats: languageStats,
    };

    // 构建最终的导出数据结构
    const finalData = {
      exportInfo,
      translations: exportData,
    };

    return Response.json(
      ApiResponse.success(finalData, `成功导出 ${languages.length} 个语言，共 ${totalMappings} 个映射`),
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
    console.error("批量导出语言映射失败:", error);
    return Response.json(
      ApiResponse.error("服务器内部错误"),
      { status: 500 }
    );
  }
}
