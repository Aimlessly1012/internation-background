import { NextResponse } from 'next/server'

// 成功响应的数据类型
export interface ApiSuccessResponse<T = any> {
  success: true
  data: T
  message: string
}

// 错误响应的数据类型
export interface ApiErrorResponse {
  success: false
  error: string
  message: string
}

// 通用API响应类型
export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse

// 分页数据接口
export interface PaginationData {
  pageIndex: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

// 分页响应数据类型
export interface PaginatedData<T> {
  items: T[]
  pagination: PaginationData
}

/**
 * 创建成功响应
 * @param data 响应数据
 * @param message 响应消息
 * @param status HTTP状态码，默认200
 */
export function createSuccessResponse<T>(
  data: T,
  message: string,
  status: number = 200
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      message,
    },
    { status }
  )
}

/**
 * 创建分页成功响应
 * @param items 数据列表
 * @param pagination 分页信息
 * @param message 响应消息
 * @param status HTTP状态码，默认200
 */
export function createPaginatedResponse<T>(
  items: T[],
  pagination: PaginationData,
  message: string,
  status: number = 200
): NextResponse<ApiSuccessResponse<PaginatedData<T>>> {
  return createSuccessResponse(
    {
      items,
      pagination,
    },
    message,
    status
  )
}

/**
 * 创建错误响应
 * @param error 错误代码
 * @param message 错误消息
 * @param status HTTP状态码，默认500
 */
export function createErrorResponse(
  error: string,
  message: string,
  status: number = 500
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error,
      message,
    },
    { status }
  )
}

/**
 * 创建分页信息
 * @param pageIndex 当前页码索引
 * @param pageSize 每页条数
 * @param total 总记录数
 */
export function createPaginationData(
  pageIndex: number,
  pageSize: number,
  total: number
): PaginationData {
  const totalPages = Math.ceil(total / pageSize)
  return {
    pageIndex,
    pageSize,
    total,
    totalPages,
    hasNext: pageIndex < totalPages,
    hasPrev: pageIndex > 1,
  }
}

/**
 * 常用错误响应
 */
export const CommonErrors = {
  INTERNAL_SERVER_ERROR: (message: string = 'internal_server_error') =>
    createErrorResponse('internal_server_error', message, 500),
  
  BAD_REQUEST: (message: string = 'bad_request') =>
    createErrorResponse('bad_request', message, 400),
  
  NOT_FOUND: (message: string = 'not_found') =>
    createErrorResponse('not_found', message, 404),
  
  UNAUTHORIZED: (message: string = 'unauthorized') =>
    createErrorResponse('unauthorized', message, 401),
  
  FORBIDDEN: (message: string = 'forbidden') =>
    createErrorResponse('forbidden', message, 403),
  
  VALIDATION_ERROR: (message: string = 'validation_error') =>
    createErrorResponse('validation_error', message, 422),
}

/**
 * API响应工具类
 */
export const ApiResponse = {
  /**
   * 创建成功响应
   */
  success: <T>(data: T, message: string = 'success') => ({
    success: true as const,
    data,
    message,
  }),

  /**
   * 创建错误响应
   */
  error: (message: string, error?: string) => ({
    success: false as const,
    error: error || 'error',
    message,
  }),

  /**
   * 创建分页成功响应
   */
  paginated: <T>(items: T[], pagination: PaginationData, message: string = 'success') => ({
    success: true as const,
    data: {
      items,
      pagination,
    },
    message,
  }),
}
