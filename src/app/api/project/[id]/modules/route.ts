import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiResponse } from '@/lib/api-response';

// 获取项目的所有模块
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(ApiResponse.error('项目不存在'), { status: 404 });
    }

    // 获取项目的所有模块
    const modules = await prisma.module.findMany({
      where: { projectId },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(ApiResponse.success(modules, '获取模块列表成功'));
  } catch (error) {
    console.error('获取模块列表失败:', error);
    return NextResponse.json(ApiResponse.error('获取模块列表失败'), { status: 500 });
  }
}

// 创建新模块
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: projectId } = await params;
    const body = await request.json();
    const { name, code, description } = body;

    // 验证必填字段
    if (!name || !code) {
      return NextResponse.json(ApiResponse.error('模块名称和代码为必填项'), { status: 400 });
    }

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(ApiResponse.error('项目不存在'), { status: 404 });
    }

    // 检查模块代码是否已存在
    const existingModule = await prisma.module.findFirst({
      where: {
        projectId,
        code,
      },
    });

    if (existingModule) {
      return NextResponse.json(ApiResponse.error('模块代码已存在'), { status: 400 });
    }

    // 创建新模块
    const module = await prisma.module.create({
      data: {
        name,
        code,
        description,
        projectCode: project.projectCode,
        projectId,
      },
    });

    return NextResponse.json(ApiResponse.success(module, '创建模块成功'));
  } catch (error) {
    console.error('创建模块失败:', error);
    return NextResponse.json(ApiResponse.error('创建模块失败'), { status: 500 });
  }
}
