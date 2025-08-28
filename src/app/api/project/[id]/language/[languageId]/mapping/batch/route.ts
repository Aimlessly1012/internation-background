import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";

// 批量导入映射接口
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; languageId: string }> }
) {
  try {
    const { id: projectId, languageId } = await params;
    
    // 解析请求体
    const { mappings } = await request.json();
    
    // 验证请求数据
    if (!Array.isArray(mappings) || mappings.length === 0) {
      return Response.json(
        ApiResponse.error("映射数据不能为空"),
        { status: 400 }
      );
    }

    // 验证映射数据格式
    const validationErrors: string[] = [];
    const validMappings: Array<{ localeKey: string; localeName: string }> = [];

    for (let i = 0; i < mappings.length; i++) {
      const mapping = mappings[i];
      
      if (!mapping.localeKey || typeof mapping.localeKey !== 'string') {
        validationErrors.push(`第 ${i + 1} 项: localeKey 不能为空且必须是字符串`);
        continue;
      }
      
      if (!mapping.localeName || typeof mapping.localeName !== 'string') {
        validationErrors.push(`第 ${i + 1} 项: localeName 不能为空且必须是字符串`);
        continue;
      }

      // 验证 localeKey 格式 (允许字母、数字、点、下划线、连字符)
      if (!/^[a-zA-Z0-9._-]+$/.test(mapping.localeKey)) {
        validationErrors.push(`第 ${i + 1} 项: localeKey 格式无效，只能包含字母、数字、点、下划线和连字符`);
        continue;
      }

      // 验证长度
      if (mapping.localeKey.length > 100) {
        validationErrors.push(`第 ${i + 1} 项: localeKey 长度不能超过100个字符`);
        continue;
      }

      if (mapping.localeName.length > 500) {
        validationErrors.push(`第 ${i + 1} 项: localeName 长度不能超过500个字符`);
        continue;
      }

      validMappings.push({
        localeKey: mapping.localeKey.trim().toLowerCase(),
        localeName: mapping.localeName.trim(),
      });
    }

    // 如果有验证错误，返回错误信息
    if (validationErrors.length > 0) {
      return Response.json(
        ApiResponse.error("数据验证失败", validationErrors.join("; ")),
        { status: 400 }
      );
    }

    // 检查项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, projectCode: true },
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
    });

    if (!language) {
      return Response.json(
        ApiResponse.error("语言不存在"),
        { status: 404 }
      );
    }

    // 检查是否有重复的 localeKey
    const duplicateKeys = validMappings
      .map(m => m.localeKey)
      .filter((key, index, arr) => arr.indexOf(key) !== index);
    
    if (duplicateKeys.length > 0) {
      return Response.json(
        ApiResponse.error(`导入数据中包含重复的 localeKey: ${duplicateKeys.join(", ")}`),
        { status: 400 }
      );
    }

    // 检查数据库中是否已存在相同的 localeKey
    const existingMappings = await prisma.languageMapping.findMany({
      where: {
        languageId: languageId,
        localeKey: {
          in: validMappings.map(m => m.localeKey),
        },
      },
      select: { id: true, localeKey: true },
    });

    const existingKeyMap = new Map(existingMappings.map(m => [m.localeKey, m.id]));
    const newMappings = validMappings.filter(m => !existingKeyMap.has(m.localeKey));
    const updateMappings = validMappings.filter(m => existingKeyMap.has(m.localeKey));

    // 批量创建和更新映射
    const results = await prisma.$transaction(async (tx) => {
      const allResults = [];

      // 批量创建新映射
      if (newMappings.length > 0) {
        // 获取默认模块ID
        const defaultModule = await tx.module.findFirst({
          where: {
            projectId: projectId,
            code: 'default_module',
          },
        });

        if (!defaultModule) {
          throw new Error('默认模块不存在');
        }

        // 使用 createMany 进行批量创建
        const createResult = await tx.languageMapping.createMany({
          data: newMappings.map(mapping => ({
            localeKey: mapping.localeKey,
            localeName: mapping.localeName,
            projectCode: project.projectCode, // 使用项目的projectCode
            languageId: languageId,
            moduleId: defaultModule.id, // 添加模块ID
          })),
        });
        
        // 获取创建的记录
        const createdMappings = await tx.languageMapping.findMany({
          where: {
            languageId: languageId,
            localeKey: { in: newMappings.map(m => m.localeKey) },
          },
        });
        allResults.push(...createdMappings);
      }

      // 批量更新现有映射 - 分批处理避免超时
      if (updateMappings.length > 0) {
        const batchSize = 50; // 每批处理50个
        for (let i = 0; i < updateMappings.length; i += batchSize) {
          const batch = updateMappings.slice(i, i + batchSize);
          const updatedMappings = await Promise.all(
            batch.map(mapping =>
              tx.languageMapping.update({
                where: { id: existingKeyMap.get(mapping.localeKey)! },
                data: {
                  localeName: mapping.localeName,
                },
              })
            )
          );
          allResults.push(...updatedMappings);
        }
      }

      // 更新语言的 locale 字段
      const localeMap = validMappings.reduce((acc, mapping) => {
        acc[mapping.localeKey] = mapping.localeName;
        return acc;
      }, {} as Record<string, string>);

      // 获取现有的 locale 数据
      const currentLanguage = await tx.language.findUnique({
        where: { id: languageId },
        select: { locale: true },
      });

      const updatedLocale = {
        ...(currentLanguage?.locale as Record<string, string> || {}),
        ...localeMap,
      };

      await tx.language.update({
        where: { id: languageId },
        data: { locale: updatedLocale },
      });

      return allResults;
    }, {
      timeout: 60000, // 增加到60秒事务超时
    });

    return Response.json(
      ApiResponse.success(
        {
          total: results.length,
          created: newMappings.length,
          updated: updateMappings.length,
          mappings: results,
        },
        `成功处理 ${results.length} 个语言映射 (新增: ${newMappings.length}, 更新: ${updateMappings.length})`
      ),
      { status: 201 }
    );

  } catch (error) {
    console.error("批量导入映射失败:", error);
    return Response.json(
      ApiResponse.error("服务器内部错误"),
      { status: 500 }
    );
  }
}
