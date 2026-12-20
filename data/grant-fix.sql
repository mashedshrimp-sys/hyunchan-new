-- ============================================================
-- 增量权限修复脚本（不删表、不丢数据）
-- 用途：解决 "permission denied for table xxx" / 401 错误
-- 背景：新版 Supabase 默认不再给 anon/authenticated 角色 GRANT 表权限，
--       仅有 RLS 策略还不够，必须显式 GRANT。
-- 用法：SQL Editor → New query → 粘贴全部内容 → Run
-- ============================================================

-- 1) 公开读：anon（游客）和 authenticated（登录用户）都要能 SELECT
grant select on content, events, photos, videos to anon, authenticated;

-- 2) 登录用户可增删改（写操作仍受 RLS "auth write" 策略约束）
grant insert, update, delete on content, events, photos, videos to authenticated;

-- 3) settings 表：仅登录用户可读写（管理员判定用）
grant select, insert, update, delete on settings to authenticated;

-- 4) 自增序列权限：后台新增照片/行程/视频时需要生成新 id
do $$
declare
  t text;
  seq text;
begin
  foreach t in array array['content','events','photos','videos'] loop
    seq := pg_get_serial_sequence('public.' || t, 'id');
    if seq is not null then
      execute format('grant usage, select on sequence %s to authenticated', seq);
    end if;
  end loop;
end $$;

-- 完成后回到前台刷新页面，数据应正常显示。
-- 验证：SELECT count(*) FROM content; 应返回 9。
