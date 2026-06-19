# Supabase 集成指南

## 步骤1：创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 "Start your project" 或 "Sign in"
3. 创建新项目：
   - 组织名称：输入您的组织名称
   - 项目名称：输入项目名称（如：timeline-app）
   - 数据库密码：设置强密码并记住它
   - 区域：选择最近的区域（如：Southeast Asia）
4. 等待项目创建完成（通常需要1-2分钟）

## 步骤2：获取 API 密钥

1. 在项目仪表板中，点击左侧菜单的 "Settings" → "API"
2. 复制以下信息：
   - **Project URL**（项目URL）
   - **anon public key**（匿名公开密钥）
3. 保存这些信息，稍后需要用到

## 步骤3：创建数据库表

1. 在 Supabase 仪表板中，点击左侧菜单的 "SQL Editor"
2. 点击 "New query"
3. 复制 `supabase-schema.sql` 文件中的内容
4. 粘贴到 SQL 编辑器中
5. 点击 "Run" 执行 SQL 脚本

## 步骤4：配置应用

1. 在项目根目录创建 `supabase-config.js` 文件
2. 填入您的 Supabase 项目信息：

```javascript
const SUPABASE_CONFIG = {
    url: 'YOUR_SUPABASE_PROJECT_URL',
    key: 'YOUR_SUPABASE_ANON_KEY'
};
```

## 步骤5：更新 HTML 文件

在 `index.html` 的 `<head>` 标签中添加 Supabase 客户端库：

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

## 步骤6：测试连接

1. 打开浏览器访问 `http://localhost:8080`
2. 尝试注册新用户
3. 检查 Supabase 仪表板的 "Table Editor" 查看数据是否正确存储

## 常见问题

### 连接失败
- 检查 API 密钥是否正确
- 确认项目 URL 格式正确
- 检查网络连接

### 数据未保存
- 检查数据库表是否正确创建
- 查看浏览器控制台是否有错误信息
- 确认 Row Level Security (RLS) 策略设置

### 性能问题
- 检查是否创建了适当的索引
- 考虑添加数据分页功能

## 安全建议

1. **生产环境**：使用服务端密钥而非匿名密钥
2. **RLS 策略**：为每个表设置适当的行级安全策略
3. **密码加密**：在生产环境中使用 bcrypt 等加密算法存储密码
4. **输入验证**：在客户端和服务端都进行输入验证