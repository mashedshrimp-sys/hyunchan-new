/* ============================================================
 * HyunChan 粉丝站 · 数据层配置（Supabase 版）
 * ------------------------------------------------------------
 * 部署前必填：在下方 SUPABASE_CONFIG 填入项目的 URL 与 anon public key。
 * 未填写时：前台自动读取 data/backup/*.json 本地快照，页面照常展示；
 *           后台会提示"尚未配置 Supabase"。这样本地预览无需后端也能跑通。
 *
 * 安全说明：anon public / sb_publishable key 可公开；service_role / secret key 绝对不要放这里。
 * 数据读写权限由 Supabase 的 RLS 策略控制（见 data/seed.sql）。
 * ============================================================ */
const SUPABASE_CONFIG = {
  url: 'https://jqxznkhpbiyvyugppurx.supabase.co',      // 例：https://abcdefghijklmno.supabase.co
  anonKey: 'sb_publishable_MzNtG5eSUccOBIEWKNt3oA_xSsm4rBq',  // 例：sb_publishable_xxx 或 eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....
}

function isConfigured() {
  return /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/i.test(SUPABASE_CONFIG.url) && SUPABASE_CONFIG.anonKey.length > 20
}

let _cloud = null
let _sdkPromise = null
/* 用动态 import 加载 supabase-js v2（ESM），避免阻塞页面渲染 */
function ensureSdk() {
  if (!_sdkPromise) {
    _sdkPromise = import('https://esm.sh/@supabase/supabase-js@2')
      .then(m => {
        if (!m.createClient) throw new Error('SDK 未暴露 createClient')
        return m.createClient
      })
      .catch(e => { _sdkPromise = null; throw new Error('Supabase SDK 加载失败：' + (e.message || e)) })
  }
  return _sdkPromise
}

/* 兼容适配层：把 Supabase 客户端包装成旧 SDK 的调用形态，
   使各页面与后台已有的 cloud.database.from(...).select/eq/order 代码保持不变。 */
function makeAdapter(sb) {
  return {
    database: {
      from(table) { return sb.from(table) },
    },
    auth: {
      async sendOtp({ email }) {
        const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })
        if (error) return { error }
        // Supabase 用 email+token 校验，无需 verificationId；保留字段仅为兼容旧调用
        return { data: { verificationId: email, isExistingUser: true } }
      },
      async verifyOtp({ email, token }) {
        const { data, error } = await sb.auth.verifyOtp({ email, token, type: 'email' })
        if (error) return { error }
        const u = data.user || {}
        const session = {
          user: {
            id: u.id,
            email: u.email,
            name: (u.user_metadata && (u.user_metadata.name || u.user_metadata.full_name)) || (u.email || '').split('@')[0],
          },
          access_token: data.session && data.session.access_token,
        }
        return { data: session }
      },
      async signOut() {
        const { error } = await sb.auth.signOut()
        return { error }
      },
      async getSession() {
        const { data, error } = await sb.auth.getSession()
        if (error) return { data: null, error }
        if (!data || !data.session) return { data: null }
        const u = data.session.user || {}
        return {
          data: {
            user: {
              id: u.id,
              email: u.email,
              name: (u.user_metadata && (u.user_metadata.name || u.user_metadata.full_name)) || (u.email || '').split('@')[0],
            },
            access_token: data.session.access_token,
          },
        }
      },
    },
  }
}

async function getCloud() {
  if (!isConfigured()) throw new Error('尚未配置 Supabase：请在 assets/js/config.js 填入 url 与 anonKey')
  const createClient = await ensureSdk()
  if (!_cloud) {
    const sb = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    })
    _cloud = makeAdapter(sb)
  }
  return _cloud
}

/* ---------- 通用工具 ---------- */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function $(sel, root) { return (root || document).querySelector(sel) }
function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)) }

function fmtDate(d) {
  const dt = new Date(d + 'T00:00:00')
  return `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日`
}
function fmtRange(start, end) {
  if (!end || end === start) return fmtDate(start)
  const a = new Date(start + 'T00:00:00'), b = new Date(end + 'T00:00:00')
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getFullYear()}年${a.getMonth() + 1}月${a.getDate()}日 - ${b.getDate()}日`
  }
  return `${fmtDate(start)} - ${fmtDate(end)}`
}
function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function addMonths(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00')
  d.setMonth(d.getMonth() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

/* ---------- 活动类型（颜色图例） ---------- */
const EVENT_TYPES = {
  concert:     { label: '演唱会',     color: '#e5484d' },
  fanmeeting:  { label: '粉丝见面会', color: '#f0a832' },
  popup:       { label: '线下快闪',   color: '#2dd4bf' },
  endorsement: { label: '代言/品牌',  color: '#b07cf5' },
  tv:          { label: '放送/年末舞台', color: '#5ea0f5' },
  release:     { label: '发行',       color: '#f274b8' },
  milestone:   { label: '纪念节点',   color: '#e6c34c' },
  other:       { label: '其他',       color: '#9aa3b2' },
}
function typeMeta(t) { return EVENT_TYPES[t] || EVENT_TYPES.other }

/* ---------- 导航 ---------- */
const NAV_ITEMS = [
  { href: 'index.html',    key: 'home',     label: '主页' },
  { href: 'profiles.html', key: 'profiles', label: '人物简介' },
  { href: 'timeline.html', key: 'timeline', label: '时间线' },
  { href: 'schedule.html', key: 'schedule', label: '日程展示' },
  { href: 'gallery.html',  key: 'gallery',  label: '双人合照' },
  { href: 'media.html',    key: 'media',    label: '视听库' },
]
function renderNav(activeKey) {
  const host = $('#site-nav')
  if (!host) return
  host.innerHTML = `
    <div class="nav-inner">
      <a class="nav-logo" href="index.html">
        <span class="logo-badge">HC</span>
        <span class="logo-text">HyunChan <em>방찬 × 현진</em></span>
      </a>
      <button class="nav-toggle" aria-label="菜单" onclick="document.body.classList.toggle('nav-open')">☰</button>
      <nav class="nav-links">
        ${NAV_ITEMS.map(it => `<a href="${it.href}" class="${it.key === activeKey ? 'active' : ''}">${it.label}</a>`).join('')}
      </nav>
    </div>`
}
function renderFooter() {
  const host = $('#site-footer')
  if (!host) return
  host.innerHTML = `
    <div class="footer-inner">
      <p>HyunChan 粉丝站 · 非官方粉丝制作 · 资料来源于网络公开信息，行程以官方公告为准</p>
      <p class="footer-admin"><a href="admin.html">管理后台</a> · 粉丝见面会等最新行程可由管理员在后台维护</p>
    </div>`
}

/* ---------- 本地快照降级（未配置 Supabase 时读取） ---------- */
async function fetchLocal(name) {
  const r = await fetch('data/backup/' + name + '.json', { cache: 'no-store' })
  if (!r.ok) throw new Error('本地数据读取失败：' + name)
  return r.json()
}

/* ---------- 数据读取（公开读，无需登录） ---------- */
async function fetchCloudPhotos() {
  if (!isConfigured()) return fetchLocal('photos')
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('photos')
    .select('id,members,event_name,tags,title,image,created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}
async function fetchCloudEvents() {
  if (!isConfigured()) return fetchLocal('events')
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('events')
    .select('id,member,type,title,location,start_date,end_date,note')
    .order('start_date', { ascending: true })
  if (error) throw error
  return data || []
}
/* 文案/头像键值：ckey → value（如 home_lead / avatar_bangchan） */
async function fetchCloudContent() {
  let rows
  if (!isConfigured()) {
    rows = await fetchLocal('content')
  } else {
    const cloud = await getCloud()
    const { data, error } = await cloud.database.from('content').select('ckey,value')
    if (error) throw error
    rows = data || []
  }
  const map = {}
  ;(rows || []).forEach(r => { map[r.ckey] = r.value })
  return map
}
/* 视听库视频列表（platform: youtube 用 youtube_id 播放；bilibili 用 bvid 播放） */
async function fetchCloudVideos() {
  if (!isConfigured()) return fetchLocal('videos')
  const cloud = await getCloud()
  const { data, error } = await cloud.database
    .from('videos')
    .select('id,tab,badge,title,sub,youtube_id,extra_id,extra_title,date_line,stats,description,cover,sort,platform,bvid')
    .order('sort', { ascending: true })
  if (error) throw error
  return data || []
}

/* ---------- 照片标签工具（人物姓名 / 所属活动名称 统一走标签匹配） ---------- */
const MEMBER_TAG_ZH = { bangchan: '方灿', hyunjin: '黄铉辰' }
function photoTags(p) {
  if (p.tags) {
    const arr = String(p.tags).split(/[,，]/).map(s => s.trim()).filter(Boolean)
    if (arr.length) return arr
  }
  const arr = []
  if (p.members) arr.push(p.members)
  if (p.event_name) arr.push(p.event_name)
  return arr
}
function photoHasMember(p, m) {
  const t = photoTags(p)
  const has = k => t.includes(k)
  if (m === 'both') return has('both') || has('双人同框') || ((has('bangchan') || has('方灿')) && (has('hyunjin') || has('黄铉辰')))
  return has(m) || has(MEMBER_TAG_ZH[m]) || has('both') || has('双人同框')
}
function photoEventTags(p) {
  const memberLike = new Set(['bangchan', 'hyunjin', 'both', '方灿', '黄铉辰', '双人同框', 'group', 'Stray Kids'])
  return photoTags(p).filter(t => !memberLike.has(t))
}
function photoMemberLabel(p) {
  const t = photoTags(p)
  const has = k => t.includes(k)
  const bc = has('bangchan') || has('方灿'), hj = has('hyunjin') || has('黄铉辰')
  if (has('both') || has('双人同框') || (bc && hj)) return '双人同框'
  if (bc) return '方灿'
  if (hj) return '黄铉辰'
  return '未标注'
}

/* ---------- 轻提示 ---------- */
function toast(msg, kind) {
  let box = $('#toast-box')
  if (!box) {
    box = document.createElement('div')
    box.id = 'toast-box'
    document.body.appendChild(box)
  }
  const t = document.createElement('div')
  t.className = 'toast ' + (kind || '')
  t.textContent = msg
  box.appendChild(t)
  setTimeout(() => t.classList.add('show'), 10)
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300) }, 3200)
}
