# 模块化语言映射设计文档

## 概述

为了支持将语言映射分配到不同的模块中，我们对数据库结构进行了扩展，添加了模块管理功能。这样可以让用户更好地组织和管理多语言内容。

## 数据库设计修改

### 1. 新增 Module 模型

```prisma
model Module {
  id          String            @id @default(auto()) @map("_id") @db.ObjectId
  name        String            // 模块名称，如 "用户管理", "订单系统"
  code        String            // 模块代码，如 "user_management", "order_system"
  description String?           // 模块描述
  projectCode String            // 项目代码，方便查询和标识
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt
  project     Project           @relation(fields: [projectId], references: [id], onDelete: Cascade)
  projectId   String            @db.ObjectId
  mappings    LanguageMapping[] // 关联的语言映射
  @@unique([projectId, code]) // 确保同一个项目中的模块代码唯一
}
```

### 2. 修改 LanguageMapping 模型

```prisma
model LanguageMapping {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  localeKey   String   // 映射的locale key，如 "en", "zh-cn"
  localeName  String   // 映射的locale显示名称，如 "English", "简体中文"
  projectCode String   // 项目代码，方便查询和标识
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  language    Language @relation(fields: [languageId], references: [id], onDelete: Cascade)
  languageId  String   @db.ObjectId
  module      Module   @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  moduleId    String   @db.ObjectId
  @@unique([languageId, moduleId, localeKey]) // 确保同一个语言和模块中的locale key唯一
}
```

### 3. 修改 Project 模型

```prisma
model Project {
  id          String     @id @default(auto()) @map("_id") @db.ObjectId
  name        String
  projectCode String
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  languages   Language[]
  modules     Module[]   // 新增：关联的模块
}
```

## 主要功能

### 1. 模块管理
- **创建模块**: 用户可以创建新的模块来组织语言映射
- **编辑模块**: 修改模块的名称、代码和描述
- **删除模块**: 删除不需要的模块（默认模块不可删除）
- **模块列表**: 显示项目下的所有模块

### 2. 语言映射模块化
- **模块分配**: 创建语言映射时必须选择所属模块
- **模块筛选**: 可以按模块查看和管理语言映射
- **唯一性约束**: 同一语言和模块中的映射键必须唯一

### 3. 默认模块
- 系统自动为每个项目创建"默认模块"
- 现有数据迁移到默认模块
- 默认模块不可删除，但可以修改名称和描述

## API 接口

### 模块管理接口

#### 获取模块列表
```
GET /api/project/{projectId}/modules
```

#### 创建模块
```
POST /api/project/{projectId}/modules
Body: {
  "name": "模块名称",
  "code": "模块代码",
  "description": "模块描述"
}
```

#### 获取模块详情
```
GET /api/project/{projectId}/modules/{moduleId}
```

#### 更新模块
```
PUT /api/project/{projectId}/modules/{moduleId}
Body: {
  "name": "新模块名称",
  "code": "新模块代码",
  "description": "新模块描述"
}
```

#### 删除模块
```
DELETE /api/project/{projectId}/modules/{moduleId}
```

### 语言映射接口更新

#### 创建语言映射（更新）
```
POST /api/project/{projectId}/language/{languageId}/mapping
Body: {
  "localeKey": "映射键",
  "localeName": "映射名称",
  "moduleId": "模块ID"  // 新增必填字段
}
```

## 前端组件

### 1. 模块管理组件
- `ModuleList.tsx`: 模块列表显示和管理
- `CreateModuleModal.tsx`: 创建模块的模态框
- `EditModuleModal.tsx`: 编辑模块的模态框

### 2. Hook
- `useModules.ts`: 模块管理的状态和操作

### 3. 语言映射组件更新
- `CreateLanguageMappingModal.tsx`: 更新以支持模块选择

## 数据迁移

### 迁移脚本
- `scripts/migrate-to-modules.js`: 将现有数据迁移到模块结构
- 自动为每个项目创建默认模块
- 将现有语言映射关联到默认模块

### 迁移步骤
1. 更新数据库结构
2. 运行迁移脚本
3. 验证迁移结果

## 使用示例

### 1. 创建模块
```javascript
const module = await createModule({
  name: "用户管理",
  code: "user_management",
  description: "用户相关的多语言内容"
});
```

### 2. 创建带模块的语言映射
```javascript
const mapping = await createLanguageMapping({
  localeKey: "welcome_message",
  localeName: "欢迎使用我们的应用",
  moduleId: "module_id_here"
});
```

### 3. 按模块获取语言映射
```javascript
const mappings = await getLanguageMappings({
  languageId: "language_id",
  moduleId: "module_id" // 可选，按模块筛选
});
```

## 优势

1. **更好的组织**: 语言映射按功能模块分类，便于管理
2. **团队协作**: 不同团队可以负责不同模块的多语言内容
3. **扩展性**: 支持大型项目的多语言管理需求
4. **向后兼容**: 现有数据自动迁移，不影响现有功能

## 注意事项

1. **默认模块**: 每个项目都有默认模块，不可删除
2. **唯一性**: 同一语言和模块中的映射键必须唯一
3. **级联删除**: 删除模块会同时删除相关的语言映射
4. **数据完整性**: 所有语言映射都必须关联到模块

## 后续扩展

1. **模块权限**: 可以为不同用户分配模块管理权限
2. **模块统计**: 显示每个模块的语言映射数量
3. **批量操作**: 支持批量移动语言映射到不同模块
4. **模块模板**: 提供预定义的模块模板
