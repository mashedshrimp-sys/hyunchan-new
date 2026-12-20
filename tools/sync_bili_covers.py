# -*- coding: utf-8 -*-
"""
B 站封面自动补录工具（HyunChan 粉丝站）

用途：
  1. report 模式：扫描 videos 表导出文件，找出「B 站视频但封面为空 / 封面不是 B 站 pic」的记录，
     经 B 站 view API 抓真实封面地址（http 自动升级 https），输出 SQL UPDATE 语句。
  2. fetch 模式：直接对若干 BV 号抓封面，打印 BV -> 封面地址映射。

数据流（report 模式）：
  1. 用数据库管理工具执行 SELECT id, tab, platform, bvid, cover FROM videos ORDER BY id;
     结果另存为 videos.json（JSON 数组）。
  2. 运行本脚本：python tools/sync_bili_covers.py report videos.json
  3. 将输出的 SQL 逐条（或合并为一条事务）在数据库管理工具里执行（write 模式）。

依赖：Python 3.8+ 标准库，无第三方依赖。
"""
import json
import sys
import io
import time
import urllib.request
import urllib.parse
import http.cookiejar

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0 Safari/537.36')


def make_opener():
    """带 buvid3 cookie 的 opener（B 站匿名 API 需要）"""
    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    opener.addheaders = [('User-Agent', UA), ('Referer', 'https://www.bilibili.com')]
    opener.open('https://www.bilibili.com', timeout=15).read(100)
    return opener


def fetch_pic(opener, bvid):
    """返回 https 封面地址；失败返回 None"""
    url = 'https://api.bilibili.com/x/web-interface/view?' + urllib.parse.urlencode({'bvid': bvid})
    for attempt in range(3):
        try:
            j = json.load(opener.open(url, timeout=20))
            if j.get('code') == 0 and j['data'].get('pic'):
                pic = j['data']['pic']
                if pic.startswith('//'):
                    pic = 'https:' + pic
                elif pic.startswith('http://'):
                    pic = 'https://' + pic[len('http://'):]
                return pic
            if j.get('code') == -404:
                return None  # 视频不存在，不再重试
        except Exception as e:
            print('  [warn] %s 第%d次请求失败: %s' % (bvid, attempt + 1, e), file=sys.stderr)
        time.sleep(2 * (attempt + 1))
    return None


def sql_escape(s):
    return s.replace("'", "''")


def cmd_fetch(bvids):
    opener = make_opener()
    for bv in bvids:
        pic = fetch_pic(opener, bv)
        print('%s\t%s' % (bv, pic or 'FAILED'))
        time.sleep(1)  # 友好限速


def cmd_report(path):
    rows = json.load(open(path, encoding='utf-8'))
    targets = []
    for r in rows:
        if r.get('platform') == 'bilibili' and r.get('bvid'):
            cov = r.get('cover') or ''
            # 封面为空、或不是有效 http(s) 外链 / dataURL 的，需要补录
            if not cov:
                targets.append(r)
    print('# 待补录: %d 条' % len(targets))
    if not targets:
        print('-- 无缺失封面，无需操作')
        return
    opener = make_opener()
    stmts = []
    for r in targets:
        pic = fetch_pic(opener, r['bvid'])
        if pic:
            stmts.append("UPDATE videos SET cover='%s' WHERE id=%s; -- %s %s"
                         % (sql_escape(pic), r['id'], r['bvid'], (r.get('title') or '')[:30]))
            print('[ok]   id=%s %s -> %s' % (r['id'], r['bvid'], pic))
        else:
            print('[miss] id=%s %s 抓不到封面（视频可能已删除或接口限流）' % (r['id'], r['bvid']))
        time.sleep(1)
    out = path.rsplit('.', 1)[0] + '.covers.sql'
    with open(out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(stmts) + '\n')
    print('\n# SQL 已写入: %s（共 %d 条，请经数据库管理工具执行）' % (out, len(stmts)))


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'fetch':
        cmd_fetch(sys.argv[2:])
    elif len(sys.argv) == 3 and sys.argv[1] == 'report':
        cmd_report(sys.argv[2])
    else:
        print(__doc__)
        sys.exit(1)
