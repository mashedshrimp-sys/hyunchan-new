/* ============================================================
 * HyunChan 粉丝站 · 站点数据（成员资料 / 合作曲 / 本地种子照片）
 * ============================================================ */

const MEMBERS = {
  bangchan: {
    key: 'bangchan',
    name: '方灿',
    en: 'Bang Chan',
    kr: '방찬',
    realName: 'Christopher Chahn Bahng',
    birth: '1997年10月3日',
    zodiac: '天秤座',
    birthplace: '韩国首尔特别市（幼年移居澳大利亚悉尼）',
    nationality: '韩裔澳大利亚籍',
    role: '队长 · 制作人 · 主唱 · 领舞 · 领Rapper',
    unit: '3RACHA（活动名 CB97）',
    agency: 'JYP Entertainment',
    debut: '2018年3月25日随 Stray Kids 出道',
    songs: [
      { name: 'Railway', from: '正规专辑《合 (HOP)》个人单曲，2024' },
      { name: 'BABY', from: '《SKZ-REPLAY 2026 Pt.1》收录，2026' },
      { name: 'Roman Empire', from: 'Fendi 合作曲 · SKZ-RECORD，2025' },
      { name: 'Connected', from: '《SKZ-REPLAY》收录自创曲，2022' },
      { name: 'i hate to admit', from: 'SKZ-RECORD 自创曲，2020' },
    ],
    skzoo: { name: 'Wolf Chan', animal: '小狼', emoji: '🐺', desc: '方灿对应的 SKZOO 角色，一只值得信赖的狼队长。' },
    brand: 'Fendi 品牌大使（2025年1月起）',
    topVideo: {
      id: 'dx9gQRCT_kM',
      title: "[BE ORIGINAL] Stray Kids '神메뉴(God's Menu)' (4K)",
      channel: 'STUDIO CHOOM',
      views: '约 7500 万+',
      note: 'STUDIO CHOOM《BE ORIGINAL》节目全历史播放量第一的视频，也是方灿个人镜头最受粉丝喜爱的直拍之一。',
    },
  },
  hyunjin: {
    key: 'hyunjin',
    name: '黄铉辰',
    en: 'Hwang Hyunjin',
    kr: '현진',
    realName: '黄铉辰（Hwang Hyun-jin）',
    birth: '2000年3月20日',
    zodiac: '双鱼座',
    birthplace: '韩国首尔特别市江东区城内洞',
    nationality: '韩国',
    role: '主舞 · 副Rapper · 门面（Visual）',
    unit: 'DANCERACHA',
    agency: 'JYP Entertainment',
    debut: '2018年3月25日随 Stray Kids 出道',
    songs: [
      { name: 'So Good', from: '正规专辑《合 (HOP)》个人单曲，2024' },
      { name: 'Love Untold', from: '《SKZ-REPLAY》收录自创曲，2022' },
      { name: 'ice.cream', from: 'SKZ-RECORD 自创曲，2022' },
      { name: 'miss you', from: 'SKZ-PLAYER 自编舞自作曲，2020' },
    ],
    skzoo: { name: 'Jiniret', animal: '雪貂', emoji: '🥟', desc: '黄铉辰对应的 SKZOO 角色，一只灵动的小雪貂。' },
    brand: 'Cartier 品牌大使',
    topVideo: {
      id: '2bBkSgQisbg',
      title: 'Hyunjin "Play With Fire (Feat. Yacht Money)" | [Stray Kids : SKZ-PLAYER]',
      channel: 'Stray Kids',
      views: '约 5560 万+',
      note: '铉辰自编舞作品，发布 24 小时内突破 300 万播放、登上 41 国 YouTube 趋势，是其个人播放量最高的视频。',
    },
  },
}

/* ---------- 合作曲 ---------- */
const COLLABS = [
  {
    key: 'redlights',
    badge: '官方 MV · 破亿',
    title: '강박 (Red Lights)',
    sub: 'Stray Kids "강박 (방찬, 현진)(Red Lights (Bang Chan, Hyunjin))" Video',
    youtubeId: 'k8Y6ZTjmCXs',
    date: '2021年9月13日发布 · 收录于正规二辑《NOEASY》',
    stats: 'MV 于 2023年11月26日突破 1 亿播放 —— Stray Kids 首支破亿的 B-side MV',
    desc: [
      '方灿与黄铉辰的第一首正式双人曲，由两人共同作词作曲（编曲：方灿、VERSACHOI）。',
      '歌曲以「执念（강박）」为主题，描写了与另一个自我的对峙；强烈的弦乐与电吉他营造出性感而狂野的氛围，被成员称为练习生时期就想尝试的曲风。',
      'MV 由 NOVV KIM 执导，编舞由 Na Tae-hoon 与 Park Gyeong-seok 完成；2021 The Fact Music Awards 上两人的初舞台成为经典现场。',
    ],
  },
  {
    key: 'escape',
    badge: '官方 Video · 4300万+',
    title: 'ESCAPE',
    sub: 'Stray Kids "ESCAPE (Bang Chan & Hyunjin)" Video',
    youtubeId: 'htzD7Piqnp8',
    date: '2025年3月24日发布 · 收录于《Mixtape : dominATE》',
    stats: '官方视频播放量约 4300 万+（2026年底统计）',
    desc: [
      '「Gangbakz（강박즈）」时隔三年多的第二首正式双人曲，由方灿、铉辰共同作词作曲（编曲：方灿、VERSACHOI）。',
      'Alternative R&B 曲风：梦幻的电吉他与迷人的雷鬼节奏交织，营造出克制而浓烈的张力。',
      '官方介绍：「抛下崩塌的世界与绝望，为寻找爱与自由一起逃离」——献给所有喜爱方灿与铉辰的粉丝的礼物。',
    ],
  },
  {
    key: 'cinema',
    badge: '粉丝见面会舞台 · 4K 饭拍',
    title: 'Cinema',
    sub: '4K | Hyunjin & Bang Chan – Cinema | Stray Kids Fanmeeting Stage (LIVE)',
    youtubeId: 'lgAXe0K2mTc',
    date: '2026年3月28日 · 第6次粉丝见面会《STAY in Our Little House》Day 1',
    stats: '原曲为李旻浩&金昇玟的《CINEMA》（收录于《Mixtape : dominATE》）',
    desc: [
      '在仁川 Inspire Arena 举行的第6次官方粉丝见面会上，方灿与铉辰以双人组合形式翻唱了《Cinema》。',
      '两人的声线一稳一扬，把这首「电影感」十足的歌曲演绎成全场最动人的舞台之一，饭拍视频在海外粉丝间广泛流传。',
      '同场见面会上两人还合作了少女时代《Genie》等特别请求舞台。',
    ],
  },
  {
    key: 'more',
    badge: '舞台合集 · 加餐',
    title: '更多双人舞台',
    sub: 'ESCAPE 巡演首舞台 & 试听高光',
    youtubeId: 'JcXg8p2PIWE',
    extraId: 'jNXL0PiXzJo',
    extraTitle: 'UNVEIL : TRACK 试听 "강박 (방찬, 현진)"',
    date: '2025年5月31日 · dominATE 巡演洛杉矶站 Day 1',
    stats: 'ESCAPE 首个巡演舞台 4K HDR 饭拍',
    desc: [
      '《ESCAPE》在 dominATE 世界巡演洛杉矶站的首次线下舞台，方灿与铉辰的双人舞段落引发全场尖叫。',
      '第二个视频为 2021年《NOEASY》回归时的 UNVEIL 试听片段，记录了 Red Lights 最初的模样。',
      '「Gangbakz」的双人舞台一直是 Stray Kids 巡演中的人气环节，期待 RUN IT 巡演带来更多合作舞台。',
    ],
  },
]

/* ---------- 本地种子合照（用户提供的 9 张） ---------- */
const SEED_PHOTOS = [
  { id: 'seed-01', src: 'photos/01-quokkawn.jpg',  members: 'both', event_name: '日常/幕后', title: '后台的笑与拳' },
  { id: 'seed-02', src: 'photos/02-dominate-tour.jpg', members: 'both', event_name: '巡演', title: 'dominATE 巡演舞台' },
  { id: 'seed-03', src: 'photos/03-hug.jpg',         members: 'both', event_name: '日常/幕后', title: '久违的拥抱' },
  { id: 'seed-04', src: 'photos/04-download.jpg',    members: 'both', event_name: '巡演', title: '舞台上的定格' },
  { id: 'seed-05', src: 'photos/05-download1.jpg',   members: 'both', event_name: '巡演', title: '只属于彼此的瞬间' },
  { id: 'seed-06', src: 'photos/06-download2.jpg',   members: 'both', event_name: '年末舞台', title: '年末的温柔' },
  { id: 'seed-07', src: 'photos/07-download3.jpg',   members: 'both', event_name: '巡演', title: '安可时刻' },
  { id: 'seed-08', src: 'photos/08-download4.jpg',   members: 'both', event_name: '巡演', title: '牵着手走下去' },
  { id: 'seed-09', src: 'photos/09-download5.jpg',   members: 'both', event_name: '巡演', title: '相视而笑' },
]

/* ---------- 成员筛选维度 ---------- */
const MEMBER_FILTERS = [
  { value: 'all',      label: '全部' },
  { value: 'bangchan', label: '方灿' },
  { value: 'hyunjin',  label: '黄铉辰' },
  { value: 'both',     label: '双人同框' },
]
function memberLabel(v) {
  return ({ bangchan: '方灿', hyunjin: '黄铉辰', both: '双人同框', group: 'Stray Kids' })[v] || v
}
