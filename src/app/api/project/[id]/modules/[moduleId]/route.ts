import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiResponse } from '@/lib/api-response';

// 获取单个模块详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; moduleId: string }> }
) {
  try {
    const { id: projectId, moduleId } = await params;

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(ApiResponse.error('项目不存在'), { status: 404 });
    }

    // 获取模块详情
    const module = await prisma.module.findFirst({
      where: {
        id: moduleId,
        projectId,
      },
      include: {
        mappings: {
          include: {
            language: true,
          },
        },
      },
    });

    if (!module) {
      return NextResponse.json(ApiResponse.error('模块不存在'), { status: 404 });
    }

    return NextResponse.json(ApiResponse.success(module, '获取模块详情成功'));
  } catch (error) {
    console.error('获取模块详情失败:', error);
    return NextResponse.json(ApiResponse.error('获取模块详情失败'), { status: 500 });
  }
}

// 更新模块
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; moduleId: string }> }
) {
  try {
    const { id: projectId, moduleId } = await params;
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

    // 验证模块是否存在
    const existingModule = await prisma.module.findFirst({
      where: {
        id: moduleId,
        projectId,
      },
    });

    if (!existingModule) {
      return NextResponse.json(ApiResponse.error('模块不存在'), { status: 404 });
    }

    // 检查新代码是否与其他模块冲突
    if (code !== existingModule.code) {
      const codeConflict = await prisma.module.findFirst({
        where: {
          projectId,
          code,
          id: { not: moduleId },
        },
      });

      if (codeConflict) {
        return NextResponse.json(ApiResponse.error('模块代码已存在'), { status: 400 });
      }
    }

    // 更新模块
    const updatedModule = await prisma.module.update({
      where: { id: moduleId },
      data: {
        name,
        code,
        description,
      },
    });

    return NextResponse.json(ApiResponse.success(updatedModule, '更新模块成功'));
  } catch (error) {
    console.error('更新模块失败:', error);
    return NextResponse.json(ApiResponse.error('更新模块失败'), { status: 500 });
  }
}

// 删除模块
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; moduleId: string }> }
) {
  try {
    const { id: projectId, moduleId } = await params;

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(ApiResponse.error('项目不存在'), { status: 404 });
    }

    // 验证模块是否存在
    const module = await prisma.module.findFirst({
      where: {
        id: moduleId,
        projectId,
      },
    });

    if (!module) {
      return NextResponse.json(ApiResponse.error('模块不存在'), { status: 404 });
    }

    // 检查是否为默认模块
    if (module.code === 'default_module') {
      return NextResponse.json(ApiResponse.error('不能删除默认模块'), { status: 400 });
    }

    // 删除模块（会级联删除相关的语言映射）
    await prisma.module.delete({
      where: { id: moduleId },
    });

    return NextResponse.json(ApiResponse.success(null, '删除模块成功'));
  } catch (error) {
    console.error('删除模块失败:', error);
    return NextResponse.json(ApiResponse.error('删除模块失败'), { status: 500 });
  }
}
