import { prisma } from '@/lib/prisma'
import {
  createPaginatedResponse,
  createPaginationData,
  CommonErrors,
} from '@/lib/api-response'

// 获取项目列表
export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const pageIndex = parseInt(url.searchParams.get('pageIndex') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
    const search = url.searchParams.get('search') || ''

    // 验证分页参数
    if (pageIndex < 1 || pageSize < 1 || pageSize > 100) {
      return CommonErrors.BAD_REQUEST('invalid_pagination_parameters')
    }

    // 计算跳过的记录数
    const skip = (pageIndex - 1) * pageSize

    // 构建查询条件
    const where = search
      ? {
          name: {
            contains: search,
            mode: 'insensitive' as const,
          },
        }
      : {}

    // 并行查询项目列表和总数
    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: {
          updatedAt: 'desc',
        },
      }),
      prisma.project.count({ where }),
    ])

    // 创建分页信息
    const pagination = createPaginationData(pageIndex, pageSize, total)

    return createPaginatedResponse(
      projects,
      pagination,
      'get_project_list_success'
    )
  } catch (error) {
    console.error('获取项目列表失败:', error)
    return CommonErrors.INTERNAL_SERVER_ERROR('get_project_list_failed')
  }
}
