/**
 * 数据迁移脚本：为现有的 Language 和 LanguageMapping 添加 projectCode 字段
 * 运行方式: node scripts/migrate-project-code.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('开始迁移数据...');

  try {
    // 1. 获取所有项目的 projectCode
    const projects = await prisma.project.findMany({
      select: {
        id: true,
        projectCode: true,
      },
    });

    console.log(`发现 ${projects.length} 个项目`);

    // 2. 为每个项目的语言添加 projectCode
    for (const project of projects) {
      console.log(`处理项目: ${project.projectCode} (${project.id})`);

      // 获取该项目下的所有语言
      const languages = await prisma.language.findMany({
        where: {
          projectId: project.id,
          OR: [
            { projectCode: null },
            { projectCode: '' },
          ],
        },
        select: {
          id: true,
          code: true,
        },
      });

      if (languages.length > 0) {
        console.log(`  更新 ${languages.length} 个语言的 projectCode`);
        
        // 批量更新语言的 projectCode
        const languageIds = languages.map(lang => lang.id);
        await prisma.language.updateMany({
          where: {
            id: { in: languageIds },
          },
          data: {
            projectCode: project.projectCode,
          },
        });
        
        console.log(`  语言更新完成: ${languages.map(l => l.code).join(', ')}`);
      }

      // 3. 获取该项目下所有语言的映射
      const mappings = await prisma.languageMapping.findMany({
        where: {
          language: {
            projectId: project.id,
          },
          OR: [
            { projectCode: null },
            { projectCode: '' },
          ],
        },
        select: {
          id: true,
          localeKey: true,
        },
      });

      if (mappings.length > 0) {
        console.log(`  更新 ${mappings.length} 个语言映射的 projectCode`);
        
        // 批量更新映射的 projectCode
        const mappingIds = mappings.map(mapping => mapping.id);
        await prisma.languageMapping.updateMany({
          where: {
            id: { in: mappingIds },
          },
          data: {
            projectCode: project.projectCode,
          },
        });
        
        console.log(`  映射更新完成`);
      }
    }

    // 4. 验证迁移结果
    console.log('\n验证迁移结果...');
    
    const totalLanguages = await prisma.language.count();
    const totalMappings = await prisma.languageMapping.count();

    console.log(`总共有 ${totalLanguages} 个语言`);
    console.log(`总共有 ${totalMappings} 个映射`);

    if (projects.length > 0) {
      console.log('\n✅ 迁移成功完成！');
    } else {
      console.log('\n⚠️  没有发现任何项目，可能数据库是空的');
    }

  } catch (error) {
    console.error('迁移过程中发生错误:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('迁移失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
