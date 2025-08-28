import { prisma } from '@/lib/prisma'
import {
  createSuccessResponse,
  CommonErrors,
} from '@/lib/api-response'

// 删除项目
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 验证项目ID
    if (!id || typeof id !== 'string') {
      return CommonErrors.BAD_REQUEST('invalid_project_id')
    }

    // 检查项目是否存在
    const existingProject = await prisma.project.findUnique({
      where: { id },
    })

    if (!existingProject) {
      return CommonErrors.NOT_FOUND('project_not_found')
    }

    // 删除项目
    await prisma.project.delete({
      where: { id },
    })

    return createSuccessResponse(
      { id },
      'delete_project_success',
      200
    )
  } catch (error) {
    console.error('删除项目失败:', error)
    
    // 处理特定的数据库错误
    if (error instanceof Error) {
      if (error.message.includes('Record to delete does not exist')) {
        return CommonErrors.NOT_FOUND('project_not_found')
      }
      if (error.message.includes('Foreign key constraint')) {
        return CommonErrors.BAD_REQUEST('project_has_dependencies')
      }
    }

    return CommonErrors.INTERNAL_SERVER_ERROR('delete_project_failed')
  }
}

// 获取单个项目详情
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 验证项目ID
    if (!id || typeof id !== 'string') {
      return CommonErrors.BAD_REQUEST('invalid_project_id')
    }

    // 查询项目详情
    const project = await prisma.project.findUnique({
      where: { id },
    })

    if (!project) {
      return CommonErrors.NOT_FOUND('project_not_found')
    }

    return createSuccessResponse(
      project,
      'get_project_success',
      200
    )
  } catch (error) {
    console.error('获取项目详情失败:', error)
    return CommonErrors.INTERNAL_SERVER_ERROR('get_project_failed')
  }
}

// 更新项目
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, projectCode } = body

    // 验证项目ID
    if (!id || typeof id !== 'string') {
      return CommonErrors.BAD_REQUEST('invalid_project_id')
    }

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

    // 检查项目是否存在
    const existingProject = await prisma.project.findUnique({
      where: { id },
    })

    if (!existingProject) {
      return CommonErrors.NOT_FOUND('project_not_found')
    }

    // 检查项目名称是否已被其他项目使用
    const existingProjectByName = await prisma.project.findFirst({
      where: { 
        name: name.trim(),
        id: { not: id } // 排除当前项目
      }
    })

    if (existingProjectByName) {
      return CommonErrors.BAD_REQUEST('project_name_exists')
    }

    // 检查项目代码是否已被其他项目使用
    const existingProjectByCode = await prisma.project.findFirst({
      where: { 
        projectCode: projectCode.trim(),
        id: { not: id } // 排除当前项目
      }
    })

    if (existingProjectByCode) {
      return CommonErrors.BAD_REQUEST('project_code_exists')
    }

    // 更新项目
    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        name: name.trim(),
        projectCode: projectCode.trim(),
      },
    })

    return createSuccessResponse(
      updatedProject,
      'update_project_success',
      200
    )
  } catch (error) {
    console.error('更新项目失败:', error)
    
    // 处理特定的数据库错误
    if (error instanceof Error) {
      if (error.message.includes('Record to update not found')) {
        return CommonErrors.NOT_FOUND('project_not_found')
      }
    }

    return CommonErrors.INTERNAL_SERVER_ERROR('update_project_failed')
  }
}
