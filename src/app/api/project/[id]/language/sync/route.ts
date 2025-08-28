import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";
import {
  SyncMappingsFromLanguageRequest,
  SyncMappingsFromLanguageResponse,
} from "@/types/language";

/**
 * 同步映射从源语言到目标语言
 * POST /api/project/[id]/language/sync
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    const body = await request.json();
    
    // 验证请求数据
    const { sourceLanguageId, translationMode, targetLanguageIds }: SyncMappingsFromLanguageRequest = body;
    
    if (!sourceLanguageId) {
      return Response.json(
        ApiResponse.error("源语言ID不能为空"),
        { status: 400 }
      );
    }
    
    if (!translationMode || !['keep_source', 'auto_translate'].includes(translationMode)) {
      return Response.json(
        ApiResponse.error("翻译模式必须为 keep_source 或 auto_translate"),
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

    // 获取源语言及其映射
    const sourceLanguage = await prisma.language.findFirst({
      where: {
        id: sourceLanguageId,
        projectId: projectId,
      },
      include: {
        mappings: true,
      },
    });

    if (!sourceLanguage) {
      return Response.json(
        ApiResponse.error("源语言未找到"),
        { status: 404 }
      );
    }

    if (sourceLanguage.mappings.length === 0) {
      return Response.json(
        ApiResponse.error("源语言没有映射数据"),
        { status: 400 }
      );
    }

    // 获取目标语言列表
    let targetLanguages;
    if (targetLanguageIds && targetLanguageIds.length > 0) {
      // 使用指定的目标语言
      targetLanguages = await prisma.language.findMany({
        where: {
          id: { in: targetLanguageIds },
          projectId: projectId,
          id: { not: sourceLanguageId }, // 排除源语言
        },
        include: {
          mappings: true,
        },
      });
    } else {
      // 同步到所有其他语言
      targetLanguages = await prisma.language.findMany({
        where: {
          projectId: projectId,
          id: { not: sourceLanguageId }, // 排除源语言
        },
        include: {
          mappings: true,
        },
      });
    }

    if (targetLanguages.length === 0) {
      return Response.json(
        ApiResponse.error("没有找到目标语言"),
        { status: 400 }
      );
    }

    // 执行同步操作
    const results = await prisma.$transaction(async (tx) => {
      const targetLanguageResults = [];
      let totalNewMappings = 0;
      let totalExistingMappings = 0;
      let totalProcessedMappings = 0;

      for (const targetLanguage of targetLanguages) {
        // 获取目标语言已有的映射键
        const existingMappingKeys = new Set(
          targetLanguage.mappings.map(m => m.localeKey)
        );

        // 分离新映射和已存在的映射
        const newMappings = [];
        const existingMappings = [];

        for (const sourceMapping of sourceLanguage.mappings) {
          if (existingMappingKeys.has(sourceMapping.localeKey)) {
            existingMappings.push(sourceMapping);
          } else {
            newMappings.push(sourceMapping);
          }
        }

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

          const mappingsToCreate = newMappings.map(mapping => ({
            localeKey: mapping.localeKey,
            localeName: getTranslatedValue(mapping.localeName, sourceLanguage.code, targetLanguage.code, translationMode),
            languageId: targetLanguage.id,
            projectCode: project.projectCode,
            moduleId: defaultModule.id, // 添加模块ID
          }));

          await tx.languageMapping.createMany({
            data: mappingsToCreate,
          });
        }

        // 更新目标语言的locale字段
        const updatedLocale = { ...(targetLanguage.locale as Record<string, string> || {}) };
        for (const mapping of newMappings) {
          updatedLocale[mapping.localeKey] = getTranslatedValue(
            mapping.localeName, 
            sourceLanguage.code, 
            targetLanguage.code, 
            translationMode
          );
        }

        await tx.language.update({
          where: { id: targetLanguage.id },
          data: { locale: updatedLocale },
        });

        // 记录结果
        const result = {
          id: targetLanguage.id,
          code: targetLanguage.code,
          name: targetLanguage.name,
          newMappings: newMappings.length,
          existingMappings: existingMappings.length,
          totalMappings: targetLanguage.mappings.length + newMappings.length,
        };

        targetLanguageResults.push(result);
        totalNewMappings += newMappings.length;
        totalExistingMappings += existingMappings.length;
        totalProcessedMappings += newMappings.length + existingMappings.length;
      }

      return {
        targetLanguageResults,
        totalNewMappings,
        totalExistingMappings,
        totalProcessedMappings,
      };
    }, {
      timeout: 60000, // 60秒超时
    });

    const responseData: SyncMappingsFromLanguageResponse = {
      success: true,
      data: {
        sourceLanguage: {
          id: sourceLanguage.id,
          code: sourceLanguage.code,
          name: sourceLanguage.name,
          mappingCount: sourceLanguage.mappings.length,
        },
        targetLanguages: results.targetLanguageResults,
        summary: {
          totalTargetLanguages: targetLanguages.length,
          totalNewMappings: results.totalNewMappings,
          totalExistingMappings: results.totalExistingMappings,
          totalProcessedMappings: results.totalProcessedMappings,
        },
      },
      message: `成功同步 ${results.totalNewMappings} 个新映射到 ${targetLanguages.length} 个语言`,
    };

    return Response.json(ApiResponse.success(responseData.data, responseData.message));
  } catch (error) {
    console.error("同步映射失败:", error);
    return Response.json(
      ApiResponse.error("同步映射失败"),
      { status: 500 }
    );
  }
}

/**
 * 根据翻译模式获取翻译值
 */
function getTranslatedValue(
  sourceValue: string,
  sourceLanguageCode: string,
  targetLanguageCode: string,
  translationMode: 'keep_source' | 'auto_translate'
): string {
  switch (translationMode) {
    case 'keep_source':
      // 保持源语言原文
      return sourceValue;
      
    case 'auto_translate':
      // 简单的自动翻译逻辑（这里可以集成真正的翻译服务）
      return getBasicTranslation(sourceValue, sourceLanguageCode, targetLanguageCode);
      
    default:
      return sourceValue;
  }
}

/**
 * 基础翻译函数（这里可以集成Google Translate, DeepL等翻译服务）
 * 目前提供一些基础的翻译模板
 */
function getBasicTranslation(
  text: string,
  sourceLanguageCode: string,
  targetLanguageCode: string
): string {
  // 如果是从英文翻译到中文的常见词汇
  if (sourceLanguageCode.toLowerCase().includes('en') && targetLanguageCode.toLowerCase().includes('zh')) {
    const enToZhMap: Record<string, string> = {
      'Home': '首页',
      'About': '关于',
      'Contact': '联系我们',
      'Login': '登录',
      'Logout': '退出',
      'Register': '注册',
      'Settings': '设置',
      'Profile': '个人资料',
      'Dashboard': '仪表板',
      'Users': '用户',
      'Projects': '项目',
      'Tasks': '任务',
      'Search': '搜索',
      'Submit': '提交',
      'Cancel': '取消',
      'Save': '保存',
      'Delete': '删除',
      'Edit': '编辑',
      'Create': '创建',
      'Update': '更新',
      'Success': '成功',
      'Error': '错误',
      'Warning': '警告',
      'Info': '信息',
      'Loading': '加载中',
      'Please wait': '请稍候',
      'Welcome': '欢迎',
      'Hello': '你好',
      'Goodbye': '再见',
      'Yes': '是',
      'No': '否',
      'OK': '确定',
    };
    
    return enToZhMap[text] || text;
  }
  
  // 如果是从中文翻译到英文
  if (sourceLanguageCode.toLowerCase().includes('zh') && targetLanguageCode.toLowerCase().includes('en')) {
    const zhToEnMap: Record<string, string> = {
      '首页': 'Home',
      '关于': 'About',
      '联系我们': 'Contact',
      '登录': 'Login',
      '退出': 'Logout',
      '注册': 'Register',
      '设置': 'Settings',
      '个人资料': 'Profile',
      '仪表板': 'Dashboard',
      '用户': 'Users',
      '项目': 'Projects',
      '任务': 'Tasks',
      '搜索': 'Search',
      '提交': 'Submit',
      '取消': 'Cancel',
      '保存': 'Save',
      '删除': 'Delete',
      '编辑': 'Edit',
      '创建': 'Create',
      '更新': 'Update',
      '成功': 'Success',
      '错误': 'Error',
      '警告': 'Warning',
      '信息': 'Info',
      '加载中': 'Loading',
      '请稍候': 'Please wait',
      '欢迎': 'Welcome',
      '你好': 'Hello',
      '再见': 'Goodbye',
      '是': 'Yes',
      '否': 'No',
      '确定': 'OK',
    };
    
    return zhToEnMap[text] || text;
  }
  
  // 默认返回原文
  return text;
}
