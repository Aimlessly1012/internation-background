// 语言接口
export interface Language {
  id: string
  code: string
  name: string
  projectCode: string // 项目代码，方便查询和标识
  locale: Record<string, string> // 存储多语言名称映射，如 {"en": "English", "zh-tw": "繁体中文"}
  createdAt: string
  updatedAt: string
  projectId: string
}

// 创建语言请求参数
export interface CreateLanguageRequest {
  code: string
  name: string
  locale?: Record<string, string>
}

// 创建语言响应
export interface CreateLanguageResponse {
  success: boolean
  data?: Language
  message: string
}

// 语言列表响应
export interface LanguageListResponse {
  success: boolean
  data: Language[]
  message: string
}

// 删除语言响应
export interface DeleteLanguageResponse {
  success: boolean
  data?: { id: string }
  message: string
}

// 获取语言详情响应
export interface GetLanguageResponse {
  success: boolean
  data?: Language
  message: string
}

// 模块接口
export interface Module {
  id: string
  name: string
  code: string
  description?: string
  projectCode: string
  projectId: string
  createdAt: string
  updatedAt: string
}

// 语言映射项接口
export interface LanguageMapping {
  id: string
  localeKey: string   // 映射的locale key，如 "en", "zh-cn"
  localeName: string  // 映射的locale显示名称，如 "English", "简体中文"
  projectCode: string // 项目代码，方便查询和标识
  languageId: string
  moduleId: string
  module?: Module
  createdAt: string
  updatedAt: string
}

// 创建语言映射请求参数
export interface CreateLanguageMappingRequest {
  localeKey: string
  localeName: string
  moduleId?: string // 可选，如果不提供则使用默认模块
}

// 创建语言映射响应
export interface CreateLanguageMappingResponse {
  success: boolean
  data?: LanguageMapping
  message: string
}

// 更新语言映射请求参数
export interface UpdateLanguageMappingRequest {
  localeKey: string
  localeName: string
}

// 更新语言映射响应
export interface UpdateLanguageMappingResponse {
  success: boolean
  data?: LanguageMapping
  message: string
}

// 语言映射列表响应
export interface LanguageMappingListResponse {
  success: boolean
  data: LanguageMapping[]
  message: string
}

// 删除语言映射响应
export interface DeleteLanguageMappingResponse {
  success: boolean
  data?: { id: string }
  message: string
}

// 批量导入语言映射请求参数
export interface BatchImportLanguageMappingRequest {
  mappings: Array<{
    localeKey: string
    localeName: string
  }>
}

// 批量导入语言映射响应
export interface BatchImportLanguageMappingResponse {
  success: boolean
  data?: {
    total: number
    created: number
    updated: number
    mappings: LanguageMapping[]
  }
  message: string
}

// 导出语言映射响应
export interface ExportLanguageMappingResponse {
  success: boolean
  data?: {
    exportInfo: {
      projectId: string
      projectName: string
      languageId: string
      languageCode: string
      languageName: string
      format: 'flat' | 'nested'
      totalCount: number
      exportTime: string
      filename: string
    }
    translations: Record<string, any>
  }
  message: string
}

// 批量导出所有语言映射响应
export interface BatchExportAllLanguagesResponse {
  success: boolean
  data?: {
    exportInfo: {
      projectId: string
      projectName: string
      format: 'flat' | 'nested'
      totalLanguages: number
      totalMappings: number
      exportTime: string
      filename: string
      languageStats: Array<{
        code: string
        name: string
        mappingCount: number
        hasData: boolean
      }>
    }
    translations: Record<string, Record<string, any>>
  }
  message: string
}

// 批量导入多语言请求
export interface BatchImportLanguagesRequest {
  languages: Array<{
    code: string
    name: string
    mappings: Array<{
      localeKey: string
      localeName: string
    }>
  }>
}

// 批量导入多语言响应
export interface BatchImportLanguagesResponse {
  success: boolean
  data?: {
    totalLanguages: number
    newLanguages: number
    updatedLanguages: number
    totalMappings: number
    languages: Array<{
      id: string
      code: string
      name: string
      isNew: boolean
      mappingCount: number
    }>
  }
  message: string
}

// 同步映射请求和响应
export interface SyncMappingsFromLanguageRequest {
  sourceLanguageId: string // 源语言ID（通常是英文）
  translationMode: 'keep_source' | 'auto_translate' // 翻译模式
  targetLanguageIds?: string[] // 目标语言ID列表，如果为空则同步到所有其他语言
}

export interface SyncMappingsFromLanguageResponse {
  success: boolean
  data?: {
    sourceLanguage: {
      id: string
      code: string
      name: string
      mappingCount: number
    }
    targetLanguages: Array<{
      id: string
      code: string
      name: string
      newMappings: number
      existingMappings: number
      totalMappings: number
    }>
    summary: {
      totalTargetLanguages: number
      totalNewMappings: number
      totalExistingMappings: number
      totalProcessedMappings: number
    }
  }
  message: string
}

// 批量删除语言请求和响应
export interface BatchDeleteLanguagesRequest {
  languageIds: string[]
}

export interface BatchDeleteLanguagesResponse {
  success: boolean
  data?: {
    deletedLanguages: number
    deletedMappings: number
    languages: Array<{
      id: string
      code: string
      name: string
      mappingCount: number
    }>
  }
  message: string
}
