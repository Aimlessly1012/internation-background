import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";

// 从文件名推断语言代码的函数
function inferLanguageCodeFromFilename(filename: string): { code: string; name: string } {
  // 移除文件扩展名
  const nameWithoutExt = filename.replace(/\.(json|js)$/i, '');
  
  // 常见的语言代码映射
  const languageMap: Record<string, string> = {
    // 标准ISO代码
    'en': 'English',
    'zh': 'Chinese',
    'zh-cn': 'Simplified Chinese',
    'zh-tw': 'Traditional Chinese',
    'zh_cn': 'Simplified Chinese',
    'zh_tw': 'Traditional Chinese',
    'ja': 'Japanese',
    'ko': 'Korean',
    'fr': 'French',
    'de': 'German',
    'es': 'Spanish',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'th': 'Thai',
    'vi': 'Vietnamese',
    'nl': 'Dutch',
    'sv': 'Swedish',
    'no': 'Norwegian',
    'da': 'Danish',
    'fi': 'Finnish',
    'pl': 'Polish',
    'tr': 'Turkish',
    'he': 'Hebrew',
    
    // 常见的英文名称
    'english': 'English',
    'chinese': 'Chinese',
    'japanese': 'Japanese',
    'korean': 'Korean',
    'french': 'French',
    'german': 'German',
    'spanish': 'Spanish',
    'italian': 'Italian',
    'portuguese': 'Portuguese',
    'russian': 'Russian',
    'arabic': 'Arabic',
    'hindi': 'Hindi',
    'thai': 'Thai',
    'vietnamese': 'Vietnamese',
    'dutch': 'Dutch',
    'swedish': 'Swedish',
    'norwegian': 'Norwegian',
    'danish': 'Danish',
    'finnish': 'Finnish',
    'polish': 'Polish',
    'turkish': 'Turkish',
    'hebrew': 'Hebrew',
  };
  
  const lowerName = nameWithoutExt.toLowerCase();
  
  // 精确匹配
  if (languageMap[lowerName]) {
    return { code: lowerName, name: languageMap[lowerName] };
  }
  
  // 尝试匹配部分名称
  for (const [key, value] of Object.entries(languageMap)) {
    if (lowerName.includes(key) || key.includes(lowerName)) {
      return { code: key, name: value };
    }
  }
  
  // 如果无法识别，使用文件名作为代码
  return { code: nameWithoutExt, name: nameWithoutExt.charAt(0).toUpperCase() + nameWithoutExt.slice(1) };
}

// 解析JSON内容为映射数组
function parseJsonToMappings(jsonContent: any): Array<{ localeKey: string; localeName: string }> {
  const mappings: Array<{ localeKey: string; localeName: string }> = [];
  
  if (typeof jsonContent === 'object' && jsonContent !== null) {
    // 递归函数来扁平化嵌套对象
    const flattenObject = (obj: any, prefix: string = ''): void => {
      for (const [key, value] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        
        if (typeof value === 'string') {
          mappings.push({
            localeKey: fullKey,
            localeName: value,
          });
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          flattenObject(value, fullKey);
        }
      }
    };
    
    flattenObject(jsonContent);
  }
  
  return mappings;
}

// 批量导入多语言和映射
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    
    // 检查内容类型
    const contentType = request.headers.get('content-type') || '';
    let languages: any[] = [];
    
    if (contentType.includes('multipart/form-data')) {
      // 处理多文件上传
      const formData = await request.formData();
      const files = formData.getAll('files') as File[];
      
      if (!files || files.length === 0) {
        return Response.json(
          ApiResponse.error("请选择要上传的文件"),
          { status: 400 }
        );
      }
      
      // 解析每个文件
      for (const file of files) {
        if (!file.name.toLowerCase().endsWith('.json')) {
          continue; // 跳过非JSON文件
        }
        
        try {
          const fileContent = await file.text();
          const jsonContent = JSON.parse(fileContent);
          
          // 从文件名推断语言信息
          const { code, name } = inferLanguageCodeFromFilename(file.name);
          
          // 解析文件内容为映射
          const mappings = parseJsonToMappings(jsonContent);
          
          languages.push({
            code,
            name,
            mappings,
            filename: file.name, // 保存原始文件名
          });
        } catch (error) {
          console.error(`解析文件 ${file.name} 失败:`, error);
          return Response.json(
            ApiResponse.error(`文件 ${file.name} 解析失败: ${error instanceof Error ? error.message : '未知错误'}`),
            { status: 400 }
          );
        }
      }
    } else {
      // 处理JSON请求体（保持向后兼容）
      const requestData = await request.json();
      
      if (requestData.languages && Array.isArray(requestData.languages)) {
        // 格式1: { languages: [...] }
        languages = requestData.languages;
      } else if (typeof requestData === 'object' && requestData !== null) {
        // 格式2: { "en": {...}, "zh": {...} } (直接语言对象)
        languages = Object.entries(requestData)
          .filter(([key, value]) => typeof value === 'object' && value !== null)
          .map(([code, data]: [string, any]) => ({
            code,
            name: data.name || code,
            mappings: Object.entries(data)
              .filter(([key, value]) => key !== 'name' && typeof value === 'string')
              .map(([localeKey, localeName]) => ({ localeKey, localeName }))
          }));
      }
    }
    
    // 验证请求数据
    if (!Array.isArray(languages) || languages.length === 0) {
      return Response.json(
        ApiResponse.error("语言数据不能为空"),
        { status: 400 }
      );
    }

    // 验证项目是否存在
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

    // 验证语言数据格式
    const validationErrors: string[] = [];
    const validLanguages: Array<{
      code: string;
      name: string;
      mappings: Array<{ localeKey: string; localeName: string }>;
    }> = [];

    for (let i = 0; i < languages.length; i++) {
      const language = languages[i];
      
      if (!language.code || typeof language.code !== 'string') {
        validationErrors.push(`第 ${i + 1} 个语言: code 不能为空且必须是字符串`);
        continue;
      }
      
      if (!language.name || typeof language.name !== 'string') {
        validationErrors.push(`第 ${i + 1} 个语言: name 不能为空且必须是字符串`);
        continue;
      }

      // 验证语言代码格式
      if (!/^[a-zA-Z_-]+$/.test(language.code)) {
        validationErrors.push(`第 ${i + 1} 个语言: code 只能包含字母、下划线和横线`);
        continue;
      }

      if (language.code.length > 20) {
        validationErrors.push(`第 ${i + 1} 个语言: code 长度不能超过20个字符`);
        continue;
      }

      if (language.name.length > 50) {
        validationErrors.push(`第 ${i + 1} 个语言: name 长度不能超过50个字符`);
        continue;
      }

      // 验证映射数据
      const mappings: Array<{ localeKey: string; localeName: string }> = [];
      
      if (language.mappings && Array.isArray(language.mappings)) {
        for (let j = 0; j < language.mappings.length; j++) {
          const mapping = language.mappings[j];
          
          if (!mapping.localeKey || typeof mapping.localeKey !== 'string') {
            validationErrors.push(`第 ${i + 1} 个语言第 ${j + 1} 个映射: localeKey 不能为空且必须是字符串`);
            continue;
          }
          
          if (!mapping.localeName || typeof mapping.localeName !== 'string') {
            validationErrors.push(`第 ${i + 1} 个语言第 ${j + 1} 个映射: localeName 不能为空且必须是字符串`);
            continue;
          }

          // 验证localeKey格式
          if (!/^[a-zA-Z][a-zA-Z0-9_.]*$/.test(mapping.localeKey)) {
            validationErrors.push(`第 ${i + 1} 个语言第 ${j + 1} 个映射: localeKey 格式不正确`);
            continue;
          }

          if (mapping.localeKey.length > 100) {
            validationErrors.push(`第 ${i + 1} 个语言第 ${j + 1} 个映射: localeKey 长度不能超过100个字符`);
            continue;
          }

          if (mapping.localeName.length > 500) {
            validationErrors.push(`第 ${i + 1} 个语言第 ${j + 1} 个映射: localeName 长度不能超过500个字符`);
            continue;
          }

          mappings.push({
            localeKey: mapping.localeKey,
            localeName: mapping.localeName,
          });
        }
      }

      validLanguages.push({
        code: language.code,
        name: language.name,
        mappings: mappings,
      });
    }

    // 如果有验证错误，返回错误信息
    if (validationErrors.length > 0) {
      return Response.json(
        ApiResponse.error(`数据验证失败: ${validationErrors.join(', ')}`),
        { status: 400 }
      );
    }

    // 获取已存在的语言
    const existingLanguages = await prisma.language.findMany({
      where: {
        projectId: projectId,
        code: { in: validLanguages.map(l => l.code) },
      },
      select: { id: true, code: true },
    });

    const existingLanguageMap = new Map(existingLanguages.map(l => [l.code, l.id]));

    // 批量处理语言和映射
    const results = await prisma.$transaction(async (tx) => {
      const processedLanguages = [];
      const allMappings = [];
      const languageLocaleUpdates = new Map<string, Record<string, string>>();

      for (const languageData of validLanguages) {
        let languageId = existingLanguageMap.get(languageData.code);
        let shouldUpdateLocale = true;
        
        // 如果语言不存在，创建新语言
        if (!languageId) {
          // 预先计算locale，避免后续更新
          const initialLocale = languageData.mappings.reduce((acc, mapping) => {
            acc[mapping.localeKey] = mapping.localeName;
            return acc;
          }, {} as Record<string, string>);

          const newLanguage = await tx.language.create({
            data: {
              code: languageData.code,
              name: languageData.name,
              projectCode: project.projectCode, // 使用项目的projectCode
              projectId: projectId,
              locale: initialLocale,
            },
          });
          languageId = newLanguage.id;
          processedLanguages.push({ 
            id: newLanguage.id, 
            code: newLanguage.code, 
            name: newLanguage.name, 
            isNew: true, 
            mappingCount: 0 
          });
          
          // 新语言不需要再收集locale更新
          shouldUpdateLocale = false;
        } else {
          // 从现有语言列表中找到语言信息，避免额外查询
          const existingLang = existingLanguages.find(l => l.id === languageId);
          processedLanguages.push({ 
            id: languageId, 
            code: existingLang?.code || languageData.code, 
            name: languageData.name, 
            isNew: false, 
            mappingCount: 0 
          });
          // 现有语言需要更新locale
          shouldUpdateLocale = true;
        }

        // 处理该语言的映射
        if (languageData.mappings.length > 0) {
          // 获取现有映射
          const existingMappings = await tx.languageMapping.findMany({
            where: { languageId: languageId },
            select: { id: true, localeKey: true },
          });

          const existingMappingMap = new Map(existingMappings.map(m => [m.localeKey, m.id]));
          const newMappings = languageData.mappings.filter(m => !existingMappingMap.has(m.localeKey));
          const updateMappings = languageData.mappings.filter(m => existingMappingMap.has(m.localeKey));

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

            await tx.languageMapping.createMany({
              data: newMappings.map(mapping => ({
                localeKey: mapping.localeKey,
                localeName: mapping.localeName,
                projectCode: project.projectCode, // 使用项目的projectCode
                languageId: languageId!,
                moduleId: defaultModule.id, // 添加模块ID
              })),
            });
          }

          // 批量更新现有映射
          if (updateMappings.length > 0) {
            const batchSize = 50;
            for (let i = 0; i < updateMappings.length; i += batchSize) {
              const batch = updateMappings.slice(i, i + batchSize);
              await Promise.all(
                batch.map(mapping =>
                  tx.languageMapping.update({
                    where: { id: existingMappingMap.get(mapping.localeKey)! },
                    data: { localeName: mapping.localeName },
                  })
                )
              );
            }
          }

          // 只对现有语言收集locale更新
          if (shouldUpdateLocale) {
            const localeMap = languageData.mappings.reduce((acc, mapping) => {
              acc[mapping.localeKey] = mapping.localeName;
              return acc;
            }, {} as Record<string, string>);
            
            // 存储待更新的locale信息
            languageLocaleUpdates.set(languageId!, localeMap);
          }

          // 直接记录映射数量，无需查询数据库
          const langIndex = processedLanguages.findIndex(l => l.id === languageId);
          if (langIndex !== -1) {
            processedLanguages[langIndex].mappingCount = languageData.mappings.length;
          }
          
          // 记录处理的映射数量用于统计
          allMappings.push(...languageData.mappings.map(m => ({
            id: '', // 不需要真实ID，只用于计数
            localeKey: m.localeKey,
            localeName: m.localeName,
            createdAt: new Date(),
            updatedAt: new Date(),
            languageId: languageId!,
          })));
        }
      }

      return { languages: processedLanguages, mappings: allMappings, localeUpdates: languageLocaleUpdates };
    }, {
      timeout: 60000, // 减少到60秒事务超时
    });

    // 在事务外批量更新locale字段，避免事务超时
    if (results.localeUpdates.size > 0) {
      for (const [languageId, localeMap] of results.localeUpdates.entries()) {
        try {
          // 获取当前locale
          const currentLanguage = await prisma.language.findUnique({
            where: { id: languageId },
            select: { locale: true },
          });

          const updatedLocale = {
            ...(currentLanguage?.locale as Record<string, string> || {}),
            ...localeMap,
          };

          await prisma.language.update({
            where: { id: languageId },
            data: { locale: updatedLocale },
          });
        } catch (error) {
          console.error(`更新语言 ${languageId} 的locale失败:`, error);
          // 继续处理其他语言，不中断整个流程
        }
      }
    }

    // 统计结果
    const newLanguages = results.languages.filter(l => l.isNew);
    const updatedLanguages = results.languages.filter(l => !l.isNew);
    const totalMappings = results.mappings.length;

    return Response.json(
      ApiResponse.success(
        {
          totalLanguages: results.languages.length,
          newLanguages: newLanguages.length,
          updatedLanguages: updatedLanguages.length,
          totalMappings: totalMappings,
          languages: results.languages.map(l => ({
            id: l.id,
            code: l.code,
            name: l.name,
            isNew: l.isNew,
            mappingCount: l.mappingCount,
          })),
        },
        `成功处理 ${results.languages.length} 个语言 (新增: ${newLanguages.length}, 更新: ${updatedLanguages.length})，共 ${totalMappings} 个映射`
      ),
      { status: 201 }
    );

  } catch (error) {
    console.error("批量导入多语言失败:", error);
    return Response.json(
      ApiResponse.error("服务器内部错误"),
      { status: 500 }
    );
  }
}
