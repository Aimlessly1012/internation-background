import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";
import {
  CreateLanguageMappingRequest,
  LanguageMappingListResponse,
  CreateLanguageMappingResponse,
} from "@/types/language";

// 获取语言的映射列表
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; languageId: string }> }
) {
  try {
    const { id: projectId, languageId } = await params;

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(ApiResponse.error("项目不存在"), {
        status: 404,
      });
    }

    // 验证语言是否存在且属于该项目
    const language = await prisma.language.findFirst({
      where: {
        id: languageId,
        projectId,
      },
    });

    if (!language) {
      return NextResponse.json(ApiResponse.error("语言不存在"), {
        status: 404,
      });
    }

    // 获取语言的映射列表
    const mappings = await prisma.languageMapping.findMany({
      where: { languageId },
      include: {
        module: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      ApiResponse.success<LanguageMappingListResponse["data"]>(
        mappings,
        "获取语言映射列表成功"
      )
    );
  } catch (error) {
    console.error("获取语言映射列表失败:", error);
    return NextResponse.json(ApiResponse.error("获取语言映射列表失败"), {
      status: 500,
    });
  }
}

// 创建语言映射
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; languageId: string }> }
) {
  try {
    const { id: projectId, languageId } = await params;
    const body: CreateLanguageMappingRequest = await request.json();
    const { localeKey, localeName, moduleId } = body;

    // 验证必填字段
    if (!localeKey?.trim()) {
      return NextResponse.json(ApiResponse.error("映射键不能为空"), {
        status: 400,
      });
    }

    if (!localeName?.trim()) {
      return NextResponse.json(ApiResponse.error("映射名称不能为空"), {
        status: 400,
      });
    }

    // 如果没有提供moduleId，使用默认模块
    let finalModuleId = moduleId;
    if (!moduleId) {
      const defaultModule = await prisma.module.findFirst({
        where: {
          projectId,
          code: 'default_module',
        },
      });

      if (!defaultModule) {
        return NextResponse.json(ApiResponse.error("默认模块不存在，请先创建默认模块"), {
          status: 400,
        });
      }

      finalModuleId = defaultModule.id;
    }

    // 验证项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(ApiResponse.error("项目不存在"), {
        status: 404,
      });
    }

    // 验证语言是否存在且属于该项目
    const language = await prisma.language.findFirst({
      where: {
        id: languageId,
        projectId,
      },
    });

    if (!language) {
      return NextResponse.json(ApiResponse.error("语言不存在"), {
        status: 404,
      });
    }

    // 验证模块是否存在且属于该项目
    const module = await prisma.module.findFirst({
      where: {
        id: finalModuleId,
        projectId,
      },
    });

    if (!module) {
      return NextResponse.json(ApiResponse.error("模块不存在"), {
        status: 404,
      });
    }

    // 检查同一语言和模块中映射键是否已存在
    const existingMapping = await prisma.languageMapping.findFirst({
      where: {
        languageId,
        moduleId: finalModuleId,
        localeKey: localeKey.trim().toLowerCase(),
      },
    });

    if (existingMapping) {
      return NextResponse.json(ApiResponse.error("该映射键在此语言和模块中已存在"), {
        status: 400,
      });
    }

    // 创建语言映射
    const mapping = await prisma.languageMapping.create({
      data: {
        localeKey: localeKey.trim().toLowerCase(),
        localeName: localeName.trim(),
        projectCode: project.projectCode, // 使用项目的projectCode
        languageId,
        moduleId: finalModuleId,
      },
    });

    // 同时更新Language表中的locale字段
    const existingLocale = (language.locale as Record<string, string>) || {};
    await prisma.language.update({
      where: { id: languageId },
      data: {
        locale: {
          ...existingLocale,
          [localeKey.trim().toLowerCase()]: localeName.trim(),
        },
      },
    });

    return NextResponse.json(
      ApiResponse.success<CreateLanguageMappingResponse["data"]>(
        mapping,
        "创建语言映射成功"
      ),
      { status: 201 }
    );
  } catch (error) {
    console.error("创建语言映射失败:", error);
    return NextResponse.json(ApiResponse.error("创建语言映射失败"), {
      status: 500,
    });
  }
}
