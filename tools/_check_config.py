import re
import urllib.request
import urllib.error
import json

s = open('assets/js/config.js', encoding='utf-8').read()
url = re.search(r"url:\s*'([^']+)'", s).group(1)
key = re.search(r"anonKey:\s*'([^']+)'", s).group(1)

url_ok = bool(re.match(r'^https://[a-z0-9]+\.supabase\.co/?$', url, re.I))
key_ok = len(key) > 20
danger = ('service_role' in key) or ('sb_secret' in key)

print('[1] URL        =', url)
print('    URL 格式   =', 'PASS' if url_ok else 'FAIL')
print('[2] key 前缀   =', key[:16] + '...')
print('    key 长度   =', len(key), '->', 'PASS' if key_ok else 'FAIL')
print('[3] 误填管理员key =', '危险!' if danger else 'no (安全)')
print('[4] 综合判定  =', 'PASS 会走线上 Supabase' if (url_ok and key_ok and not danger) else 'FAIL')

print('[5] 实测 Supabase REST API（游客 anon 角色读取 content）...')
req = urllib.request.Request(
    url + '/rest/v1/content?select=ckey&limit=3',
    headers={'apikey': key, 'Authorization': 'Bearer ' + key},
)
try:
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.loads(r.read().decode('utf-8'))
        print('    HTTP', r.status, '返回', data)
        print('    结论 =', '✓ GRANT 已生效、key 有效、表可读' if isinstance(data, list) and len(data) > 0 else '⚠ 返回为空，检查数据是否导入')
except urllib.error.HTTPError as e:
    body = e.read().decode('utf-8')
    print('    HTTP 错误', e.code, body[:300])
    if 'permission denied' in body:
        print('    >> 需要去 SQL Editor 跑一遍 data/grant-fix.sql 授权')
except Exception as e:
    print('    连接失败:', type(e).__name__, str(e)[:200])
