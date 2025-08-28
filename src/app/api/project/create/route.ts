import { prisma } from '@/lib/prisma'
import {
  createSuccessResponse,
  CommonErrors,
} from '@/lib/api-response'

// 创建新项目的专用接口
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, projectCode } = body

    // 验证必填字段
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return CommonErrors.BAD_REQUEST('project_name_required')
    }

    if (!projectCode || typeof projectCode !== 'string' || projectCode.trim().length === 0) {
      return CommonErrors.BAD_REQUEST('project_code_required')
    }

    // 验证项目名称长度
    if (name.trim().length > 100) {
      return CommonErrors.BAD_REQUEST('project_name_too_long')
    }

    // 验证项目代码格式（只允许字母、数字、下划线、连字符）
    const codeRegex = /^[a-zA-Z0-9_-]+$/
    if (!codeRegex.test(projectCode.trim())) {
      return CommonErrors.BAD_REQUEST('invalid_project_code_format')
    }

    // 验证项目代码长度
    if (projectCode.trim().length > 50) {
      return CommonErrors.BAD_REQUEST('project_code_too_long')
    }

    // 检查项目名称是否已存在
    const existingProjectByName = await prisma.project.findFirst({
      where: { name: name.trim() }
    })

    if (existingProjectByName) {
      return CommonErrors.BAD_REQUEST('project_name_exists')
    }

    // 检查项目代码是否已存在
    const existingProjectByCode = await prisma.project.findFirst({
      where: { projectCode: projectCode.trim() }
    })

    if (existingProjectByCode) {
      return CommonErrors.BAD_REQUEST('project_code_exists')
    }

    // 创建项目
    const newProject = await prisma.project.create({
      data: {
        name: name.trim(),
        projectCode: projectCode.trim(),
      },
    })

    return createSuccessResponse(
      newProject,
      'create_project_success',
      201
    )
  } catch (error) {
    console.error('创建项目失败:', error)
    
    // 处理特定的数据库错误
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint')) {
        return CommonErrors.BAD_REQUEST('project_name_exists')
      }
    }

    return CommonErrors.INTERNAL_SERVER_ERROR('create_project_failed')
  }
}
