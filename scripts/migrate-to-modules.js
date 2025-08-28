const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function migrateToModules() {
  try {
    console.log('开始迁移数据到模块结构...');

    // 1. 获取所有项目
    const projects = await prisma.project.findMany();
    console.log(`找到 ${projects.length} 个项目`);

    for (const project of projects) {
      console.log(`处理项目: ${project.name} (${project.projectCode})`);

      // 2. 为每个项目创建默认模块（如果不存在）
      let defaultModule = await prisma.module.findFirst({
        where: {
          projectId: project.id,
          code: 'default_module',
        },
      });

      if (!defaultModule) {
        defaultModule = await prisma.module.create({
          data: {
            name: '默认模块',
            code: 'default_module',
            description: '系统自动创建的默认模块',
            projectCode: project.projectCode,
            projectId: project.id,
          },
        });
        console.log(`为项目 ${project.name} 创建默认模块: ${defaultModule.name}`);
      } else {
        console.log(`项目 ${project.name} 的默认模块已存在: ${defaultModule.name}`);
      }

      // 3. 获取该项目下的所有语言映射
      const languageMappings = await prisma.languageMapping.findMany({
        where: {
          projectCode: project.projectCode,
        },
        include: {
          language: true,
        },
      });

      console.log(`找到 ${languageMappings.length} 个语言映射需要迁移`);

      // 4. 更新每个语言映射，关联到默认模块
      for (const mapping of languageMappings) {
        await prisma.languageMapping.update({
          where: {
            id: mapping.id,
          },
          data: {
            moduleId: defaultModule.id,
          },
        });
      }

      console.log(`项目 ${project.name} 的迁移完成`);
    }

    console.log('所有数据迁移完成！');

    // 5. 验证迁移结果 - 使用简单的查询避免MongoDB语法问题
    const totalMappings = await prisma.languageMapping.count();
    const allMappings = await prisma.languageMapping.findMany({
      select: {
        moduleId: true,
      },
    });
    
    const mappingsWithModules = allMappings.filter(mapping => mapping.moduleId !== null).length;

    console.log(`迁移验证:`);
    console.log(`- 总语言映射数: ${totalMappings}`);
    console.log(`- 已关联模块的映射数: ${mappingsWithModules}`);

    if (totalMappings === mappingsWithModules) {
      console.log('✅ 迁移验证成功！所有语言映射都已正确关联到模块');
    } else {
      console.log('❌ 迁移验证失败！存在未关联模块的语言映射');
    }

  } catch (error) {
    console.error('迁移过程中发生错误:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  migrateToModules()
    .then(() => {
      console.log('迁移脚本执行完成');
      process.exit(0);
    })
    .catch((error) => {
      console.error('迁移脚本执行失败:', error);
      process.exit(1);
    });
}

module.exports = { migrateToModules };
