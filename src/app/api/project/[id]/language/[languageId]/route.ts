import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ApiResponse } from '@/lib/api-response'
import { DeleteLanguageResponse, GetLanguageResponse } from '@/types/language'

// 获取语言详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; languageId: string }> }
) {
  try {
    const { id: projectId, languageId } = await params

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

    // 获取语言详情
    const language = await prisma.language.findFirst({
      where: {
        id: languageId,
        projectId
      }
    })

    if (!language) {
      return NextResponse.json(
        ApiResponse.error('语言不存在'),
        { status: 404 }
      )
    }

    return NextResponse.json(
      ApiResponse.success<GetLanguageResponse['data']>(
        language,
        '获取语言详情成功'
      )
    )
  } catch (error) {
    console.error('获取语言详情失败:', error)
    return NextResponse.json(
      ApiResponse.error('获取语言详情失败'),
      { status: 500 }
    )
  }
}

// 删除语言
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; languageId: string }> }
) {
  try {
    const { id: projectId, languageId } = await params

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

    // 验证语言是否存在且属于该项目
    const language = await prisma.language.findFirst({
      where: {
        id: languageId,
        projectId
      }
    })

    if (!language) {
      return NextResponse.json(
        ApiResponse.error('语言不存在'),
        { status: 404 }
      )
    }

    // 删除语言
    await prisma.language.delete({
      where: { id: languageId }
    })

    return NextResponse.json(
      ApiResponse.success<DeleteLanguageResponse['data']>(
        { id: languageId },
        '删除语言成功'
      )
    )
  } catch (error) {
    console.error('删除语言失败:', error)
    return NextResponse.json(
      ApiResponse.error('删除语言失败'),
      { status: 500 }
    )
  }
}
