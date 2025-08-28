// 项目接口
export interface Project {
  id: string
  name: string
  projectCode: string
  createdAt: string
  updatedAt: string
}

// 分页响应接口
export interface ProjectListResponse {
  success: boolean
  data: {
    items: Project[]
    pagination: {
      pageIndex: number
      pageSize: number
      total: number
      totalPages: number
      hasNext: boolean
      hasPrev: boolean
    }
  }
  message: string
}

// 项目列表查询参数
export interface ProjectListParams {
  pageIndex?: number
  pageSize?: number
  search?: string
}

// 创建项目请求参数
export interface CreateProjectRequest {
  name: string
  projectCode: string
}

// 创建项目响应
export interface CreateProjectResponse {
  success: boolean
  data?: Project
  message: string
}

// 更新项目请求参数
export interface UpdateProjectRequest {
  name: string
  projectCode: string
}

// 更新项目响应
export interface UpdateProjectResponse {
  success: boolean
  data?: Project
  message: string
}

// 删除项目响应
export interface DeleteProjectResponse {
  success: boolean
  data?: { id: string }
  message: string
}

// 获取项目详情响应
export interface GetProjectResponse {
  success: boolean
  data?: Project
  message: string
}
