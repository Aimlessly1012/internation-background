import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/lib/api-response";
import {
  UpdateLanguageMappingRequest,
  UpdateLanguageMappingResponse,
  DeleteLanguageMappingResponse,
} from "@/types/language";

// 更新语言映射
export async function PUT(
  request: NextRequest,
  {
    params,
  }: { params: Promise<{ id: string; languageId: string; mappingId: string }> }
) {
  try {
    const { id: projectId, languageId, mappingId } = await params;
    const body: UpdateLanguageMappingRequest = await request.json();
    const { localeKey, localeName } = body;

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

    // 验证映射是否存在且属于该语言
    const existingMapping = await prisma.languageMapping.findFirst({
      where: {
        id: mappingId,
        languageId,
      },
    });

    if (!existingMapping) {
      return NextResponse.json(ApiResponse.error("语言映射不存在"), {
        status: 404,
      });
    }

    // 如果映射键发生变化，检查新键是否已被其他映射使用
    const newLocaleKey = localeKey.trim().toLowerCase();
    if (newLocaleKey !== existingMapping.localeKey) {
      const conflictMapping = await prisma.languageMapping.findFirst({
        where: {
          languageId,
          localeKey: newLocaleKey,
          id: { not: mappingId },
        },
      });

      if (conflictMapping) {
        return NextResponse.json(
          ApiResponse.error("该映射键在此语言中已存在"),
          { status: 400 }
        );
      }
    }

    // 更新语言映射
    const updatedMapping = await prisma.languageMapping.update({
      where: { id: mappingId },
      data: {
        localeKey: newLocaleKey,
        localeName: localeName.trim(),
      },
    });

    // 同时更新Language表中的locale字段
    const existingLocale = (language.locale as Record<string, string>) || {};
    const newLocale = { ...existingLocale };

    // 如果键发生变化，删除旧键
    if (newLocaleKey !== existingMapping.localeKey) {
      delete newLocale[existingMapping.localeKey];
    }

    // 设置新值
    newLocale[newLocaleKey] = localeName.trim();

    await prisma.language.update({
      where: { id: languageId },
      data: { locale: newLocale },
    });

    return NextResponse.json(
      ApiResponse.success<UpdateLanguageMappingResponse["data"]>(
        updatedMapping,
        "更新语言映射成功"
      )
    );
  } catch (error) {
    console.error("更新语言映射失败:", error);
    return NextResponse.json(ApiResponse.error("更新语言映射失败"), {
      status: 500,
    });
  }
}

// 删除语言映射
export async function DELETE(
  request: NextRequest,
  {
    params,
  }: { params: Promise<{ id: string; languageId: string; mappingId: string }> }
) {
  try {
    const { id: projectId, languageId, mappingId } = await params;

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

    // 验证映射是否存在且属于该语言
    const existingMapping = await prisma.languageMapping.findFirst({
      where: {
        id: mappingId,
        languageId,
      },
    });

    if (!existingMapping) {
      return NextResponse.json(ApiResponse.error("语言映射不存在"), {
        status: 404,
      });
    }

    // 删除语言映射
    await prisma.languageMapping.delete({
      where: { id: mappingId },
    });

    // 同时更新Language表中的locale字段
    const existingLocale = (language.locale as Record<string, string>) || {};
    const newLocale = { ...existingLocale };
    delete newLocale[existingMapping.localeKey];

    await prisma.language.update({
      where: { id: languageId },
      data: { locale: newLocale },
    });

    return NextResponse.json(
      ApiResponse.success<DeleteLanguageMappingResponse["data"]>(
        { id: mappingId },
        "删除语言映射成功"
      )
    );
  } catch (error) {
    console.error("删除语言映射失败:", error);
    return NextResponse.json(ApiResponse.error("删除语言映射失败"), {
      status: 500,
    });
  }
}
