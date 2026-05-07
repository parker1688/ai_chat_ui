import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AuthGuard } from './AuthGuard'
import App from '../App'

// ========== 登录页 ==========
import Login from '../pages/Login'

// ========== 用户聊天页 ==========
import UserChat from '../pages/chat'

// ========== 布局组件 ==========
import AdminLayout from '../components/layout/AdminLayout'
import TenantLayout from '../components/layout/TenantLayout'
import AgentLayout from '../components/layout/AgentLayout'

// ========== 管理员端页面 ==========
// 仪表盘
import AdminDashboard from '../pages/admin/dashboard'

// 用户管理
import AdminUsers from '../pages/admin/users'
import AdminUserDetail from '../pages/admin/users/Detail'

// 租户管理
import AdminTenants from '../pages/admin/tenants'
import AdminTenantDetail from '../pages/admin/tenants/detail'
import AdminTenantCreate from '../pages/admin/tenants/create'
import AdminTenantEdit from '../pages/admin/tenants/edit'

// 客服管理
import AdminAgents from '../pages/admin/agents'
import AdminAgentDetail from '../pages/admin/agents/detail'

// 知识库
import AdminKnowledge from '../pages/admin/knowledge'
import AdminKnowledgeCreate from '../pages/admin/knowledge/create'
import AdminKnowledgeDetail from '../pages/admin/knowledge/detail'
import AdminKnowledgeAudit from '../pages/admin/knowledge/audit'
import AdminKnowledgeCategories from '../pages/admin/knowledge/categories'
import AdminKnowledgeStats from '../pages/admin/knowledge/stats'

// 统计分析
import AdminStatsConversations from '../pages/admin/stats/conversations'
import AdminStatsUsers from '../pages/admin/stats/users'
import AdminStatsCost from '../pages/admin/stats/cost'
import AdminStatsQuality from '../pages/admin/stats/quality'

// 会话管理
import AdminConversations from '../pages/admin/conversations'

// 系统配置
import AdminSystemBase from '../pages/admin/system/base'
import AdminSystemAi from '../pages/admin/system/ai'
import AdminSystemAvatars from '../pages/admin/system/avatars'
import AdminSystemSecurity from '../pages/admin/system/security'

// 日志管理
import AdminLogsOperation from '../pages/admin/logs/operation'
import AdminLogsLogin from '../pages/admin/logs/login'

// 学习系统
import AdminLearningDashboard from '../pages/admin/learning/dashboard'
import AdminLearningSamples from '../pages/admin/learning/samples'
import AdminLearningOptimizations from '../pages/admin/learning/optimizations'
import AdminLearningPolicy from '../pages/admin/learning/policy'

// 计费系统
import AdminBilling from '../pages/admin/billing'
import AdminBillingPlans from '../pages/admin/billing/plans'
import AdminBillDetail from '../pages/admin/billing/detail'
import AdminPaymentConfig from '../pages/admin/billing/PaymentConfig'

// 角色权限
import AdminRoles from '../pages/admin/roles'
import AdminPermissions from '../pages/admin/permissions'

// 管理员管理
import AdminAdmins from '../pages/admin/admins'
import AdminAdminsRoles from '../pages/admin/admins/roles'

// ========== 租户端页面 ==========
import TenantDashboard from '../pages/tenant/dashboard'
import TenantConversations from '../pages/tenant/conversations'
import TenantAgents from '../pages/tenant/agents'
import TenantUsers from '../pages/tenant/users'
import TenantUserDetail from '../pages/tenant/users/Detail'
import TenantStats from '../pages/tenant/stats'
import TenantBilling from '../pages/tenant/billing'
import TenantLogin from '../pages/tenant/login'

// ========== 客服端页面 ==========
import AgentConversations from '../pages/agent/conversations'
import AgentStats from '../pages/agent/stats'
import AgentSettings from '../pages/agent/settings'
import AgentLogin from '../pages/agent/login'
import IntegrationDocsPage from '../pages/shared/integration-docs'
import TenantStrategyPage from '../pages/shared/tenant-strategy'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: "login", element: <Login /> },
      { path: "chat", element: <UserChat /> },
      
      // 租户登录
      { path: "tenant/login", element: <TenantLogin /> },
      
      // 客服登录
      { path: "agent/login", element: <AgentLogin /> },
      
      // ========== 租户端 ==========
      {
        path: "tenant",
        element: <AuthGuard />,
        children: [
          {
            element: <TenantLayout />,
            children: [
              { index: true, element: <Navigate to="/tenant/dashboard" replace /> },
              { path: "dashboard", element: <TenantDashboard /> },
              { path: "conversations", element: <TenantConversations /> },
              { path: "conversations/:id", element: <TenantConversations /> },
              { path: "agents", element: <TenantAgents /> },
              { path: "users", element: <TenantUsers /> },
              { path: "users/:id", element: <TenantUserDetail /> },
              { path: "stats", element: <TenantStats /> },
              { path: "billing", element: <TenantBilling /> },
              { path: "billing/payment", element: <AdminPaymentConfig /> },
              { path: "integration-docs", element: <IntegrationDocsPage /> },
              { path: "strategy", element: <TenantStrategyPage /> }
              
            ]
          }
        ]
      },
      
      // ========== 客服端 ==========
      {
        path: "agent",
        element: <AuthGuard />,
        children: [
          {
            element: <AgentLayout />,
            children: [
              { index: true, element: <Navigate to="/agent/conversations" replace /> },
              { path: "conversations", element: <AgentConversations /> },
              { path: "stats", element: <AgentStats /> },
              { path: "settings", element: <AgentSettings /> }
            ]
          }
        ]
      },
      
      // ========== 管理员端 ==========
      {
        path: "admin",
        element: <AuthGuard />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="/admin/dashboard" replace /> },
              { path: "dashboard", element: <AdminDashboard /> },
              
              // 用户管理
              { path: "users", element: <AdminUsers /> },
              { path: "users/:id", element: <AdminUserDetail /> },
              
              // 租户管理
              { path: "tenants", element: <AdminTenants /> },
              { path: "tenants/:id", element: <AdminTenantDetail /> },
              { path: "tenants/create", element: <AdminTenantCreate /> },
              { path: "tenants/edit/:id", element: <AdminTenantEdit /> },
              
              // 客服管理
              { path: "agents", element: <AdminAgents /> },
              { path: "agents/:id", element: <AdminAgentDetail /> },
              
              // 知识库
              { path: "knowledge", element: <AdminKnowledge /> },
              { path: "knowledge/create", element: <AdminKnowledgeCreate /> },
              { path: "knowledge/:id/edit", element: <AdminKnowledgeDetail /> },
              { path: "knowledge/:id", element: <AdminKnowledgeDetail /> },
              { path: "knowledge/audit", element: <AdminKnowledgeAudit /> },
              { path: "knowledge/categories", element: <AdminKnowledgeCategories /> },
              { path: "knowledge/stats", element: <AdminKnowledgeStats /> },
              
              // 统计分析
              { path: "stats", element: <Navigate to="/admin/stats/conversations" replace /> },
              { path: "stats/conversations", element: <AdminStatsConversations /> },
              { path: "stats/users", element: <AdminStatsUsers /> },
              { path: "stats/cost", element: <AdminStatsCost /> },
              { path: "stats/quality", element: <AdminStatsQuality /> },
              
              // 会话管理
              { path: "conversations", element: <AdminConversations /> },
              { path: "conversations/:id", element: <AdminConversations /> },
              
              // 系统配置
              { path: "system", element: <Navigate to="/admin/system/base" replace /> },
              { path: "system/base", element: <AdminSystemBase /> },
              { path: "system/ai", element: <AdminSystemAi /> },
              { path: "system/learning", element: <Navigate to="/admin/learning/policy" replace /> },
              { path: "system/avatars", element: <AdminSystemAvatars /> },
              { path: "system/security", element: <AdminSystemSecurity /> },
              
              // 日志管理
              { path: "logs", element: <Navigate to="/admin/logs/operation" replace /> },
              { path: "logs/operation", element: <AdminLogsOperation /> },
              { path: "logs/login", element: <AdminLogsLogin /> },
              
              // 学习系统
              { path: "learning", element: <Navigate to="/admin/learning/dashboard" replace /> },
              { path: "learning/dashboard", element: <AdminLearningDashboard /> },
              { path: "learning/samples", element: <AdminLearningSamples /> },
              { path: "learning/optimizations", element: <AdminLearningOptimizations /> },
              { path: "learning/policy", element: <AdminLearningPolicy /> },
              
              // 计费系统
              { path: "billing", element: <Navigate to="/admin/billing/list" replace /> },
              { path: "billing/list", element: <AdminBilling /> },
              { path: "billing/plans", element: <AdminBillingPlans /> },
              { path: "billing/payment", element: <AdminPaymentConfig /> },
              { path: "billing/:id", element: <AdminBillDetail /> },
              
              // 角色权限
              { path: "roles", element: <AdminRoles /> },
              { path: "permissions", element: <AdminPermissions /> },
              
              // 管理员管理
              { path: "admins", element: <Navigate to="/admin/admins/list" replace /> },
              { path: "admins/list", element: <AdminAdmins /> },
              { path: "admins/roles", element: <AdminAdminsRoles /> },
              { path: "integration-docs", element: <IntegrationDocsPage /> },
              { path: "tenant-strategy", element: <Navigate to="/admin/learning/policy" replace /> }
            ]
          }
        ]
      }
    ]
  }
])

export default router