import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";

/**
 * 批量删除语言
 * DELETE /api/project/[id]/language/batch-delete
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    const body = await request.json();
    
    // 验证请求数据
    const { languageIds }: { languageIds: string[] } = body;
    
    if (!languageIds || !Array.isArray(languageIds) || languageIds.length === 0) {
      return Response.json(
        ApiResponse.error("语言ID列表不能为空"),
        { status: 400 }
      );
    }

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      return Response.json(
        ApiResponse.error("项目未找到"),
        { status: 404 }
      );
    }

    // 验证所有语言都属于该项目
    const languagesToDelete = await prisma.language.findMany({
      where: {
        id: { in: languageIds },
        projectId: projectId,
      },
      select: {
        id: true,
        code: true,
        name: true,
        _count: {
          select: {
            mappings: true,
          },
        },
      },
    });

    if (languagesToDelete.length !== languageIds.length) {
      const foundIds = languagesToDelete.map(lang => lang.id);
      const notFoundIds = languageIds.filter(id => !foundIds.includes(id));
      return Response.json(
        ApiResponse.error(`以下语言ID在该项目中不存在: ${notFoundIds.join(', ')}`),
        { status: 404 }
      );
    }

    // 计算将要删除的映射总数
    const totalMappingsToDelete = languagesToDelete.reduce(
      (sum, lang) => sum + lang._count.mappings, 
      0
    );

    // 使用事务进行批量删除
    const results = await prisma.$transaction(async (tx) => {
      // 首先删除所有语言映射（级联删除）
      let deletedMappingsCount = 0;
      for (const language of languagesToDelete) {
        const deletedMappings = await tx.languageMapping.deleteMany({
          where: { languageId: language.id },
        });
        deletedMappingsCount += deletedMappings.count;
      }

      // 然后删除语言
      const deletedLanguages = await tx.language.deleteMany({
        where: {
          id: { in: languageIds },
          projectId: projectId,
        },
      });

      return {
        deletedLanguagesCount: deletedLanguages.count,
        deletedMappingsCount,
        languages: languagesToDelete,
      };
    }, {
      timeout: 30000, // 30秒超时
    });

    const responseData = {
      deletedLanguages: results.deletedLanguagesCount,
      deletedMappings: results.deletedMappingsCount,
      languages: results.languages.map(lang => ({
        id: lang.id,
        code: lang.code,
        name: lang.name,
        mappingCount: lang._count.mappings,
      })),
    };

    return Response.json(
      ApiResponse.success(
        responseData,
        `成功删除 ${results.deletedLanguagesCount} 个语言和 ${results.deletedMappingsCount} 个映射`
      )
    );
  } catch (error) {
    console.error("批量删除语言失败:", error);
    return Response.json(
      ApiResponse.error("批量删除语言失败"),
      { status: 500 }
    );
  }
}
