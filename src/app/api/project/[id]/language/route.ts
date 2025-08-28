import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ApiResponse } from '@/lib/api-response'
import { CreateLanguageRequest, LanguageListResponse, CreateLanguageResponse } from '@/types/language'

// 获取项目的语言列表
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    })

    if (!project) {
      return NextResponse.json(
        ApiResponse.error('项目不存在'),
        { status: 404 }
      )
    }

    // 获取项目的语言列表
    const languages = await prisma.language.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(
      ApiResponse.success<LanguageListResponse['data']>(
        languages,
        '获取语言列表成功'
      )
    )
  } catch (error) {
    console.error('获取语言列表失败:', error)
    return NextResponse.json(
      ApiResponse.error('获取语言列表失败'),
      { status: 500 }
    )
  }
}

// 创建语言
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params
    const body: CreateLanguageRequest = await request.json()
    const { code, name, locale = {} } = body

    // 验证必填字段
    if (!code?.trim()) {
      return NextResponse.json(
        ApiResponse.error('语言代码不能为空'),
        { status: 400 }
      )
    }

    if (!name?.trim()) {
      return NextResponse.json(
        ApiResponse.error('语言名称不能为空'),
        { status: 400 }
      )
    }

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    })

    if (!project) {
      return NextResponse.json(
        ApiResponse.error('项目不存在'),
        { status: 404 }
      )
    }

    // 验证语言代码格式 [[memory:3292393]]
    const codeRegex = /^[a-zA-Z]+[a-zA-Z0-9_]*$/
    if (!codeRegex.test(code.trim())) {
      return NextResponse.json(
        ApiResponse.error('语言代码格式无效，应使用英文单词，可包含下划线'),
        { status: 400 }
      )
    }

    // 检查同一项目中语言代码是否已存在
    const existingLanguage = await prisma.language.findFirst({
      where: {
        projectId,
        code: code.trim()
      }
    })

    if (existingLanguage) {
      return NextResponse.json(
        ApiResponse.error('该语言代码在此项目中已存在'),
        { status: 400 }
      )
    }

    // 创建语言
    const language = await prisma.language.create({
      data: {
        code: code.trim(),
        name: name.trim(),
        projectCode: project.projectCode, // 使用项目的projectCode
        locale,
        projectId
      }
    })

    return NextResponse.json(
      ApiResponse.success<CreateLanguageResponse['data']>(
        language,
        '创建语言成功'
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error('创建语言失败:', error)
    return NextResponse.json(
      ApiResponse.error('创建语言失败'),
      { status: 500 }
    )
  }
}
