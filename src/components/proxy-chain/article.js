// The Markdown remains readable without JavaScript. Only enhance the walkthrough.
const article = document.getElementById('proxy-chain')
const flow = article.querySelector('#flow')
const headings = [...flow.querySelectorAll('h3')]
const chapters = [...flow.querySelectorAll('h2')]
if (headings.length !== 13 || chapters.length !== 5) throw Error('链式代理的正文与图解章节不匹配')
const walk = document.createElement('div')
walk.append(article.querySelector('template').content.cloneNode(true))
chapters[0].before(walk)
while (walk.nextSibling && walk.nextSibling !== chapters.at(-1)) walk.append(walk.nextSibling)

const symbols = [
  '<rect x="4" y="6" width="24" height="17" rx="1.8"/><path d="M1 26h30M12 26h8"/>',
  '<path d="M5 6h22v20H5zM1 16h20m-5-5 5 5-5 5"/>',
  '<path d="M27 11V6H5v20h22v-5M11 16h20m-5-5 5 5-5 5"/>',
  '<circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5" ry="12"/><path d="M4 16h24M7 9h18M7 23h18"/>',
]
const $ = (id) => article.querySelector('#' + CSS.escape(id)),
  pad = (i) => String(i).padStart(2, '0')
const colors = ['#282c27', '#9a4730', '#656760', '#242622'],
  [M, H, O, W] = colors
const A = '198.51.100.11',
  B = '192.0.2.34',
  C = '203.0.113.80',
  home = '192.0.2.9',
  tun = '172.19.0.1',
  lan = '192.168.1.23',
  vm = '10.138.0.5'
const site = 'chatgpt.com'
const question = ['你好，', '帮我解释一下 ', 'TCP 协议']
const answer = ['TCP ', '是可靠的', '字节流协议。']
const promptText = question.join('')
const answerText = answer.join('')
const hk = {
  type: 'anytls',
  tag: '香港 01',
  server: A,
  server_port: 17001,
  password: '〈订阅凭据〉',
  tls: { enabled: true, server_name: 'hk01.example', alpn: ['h2'] },
}
const oregon = {
  type: 'anytls',
  tag: 'Oregon',
  server: B,
  server_port: 8443,
  detour: hk.tag,
  password: '〈出口凭据〉',
  tls: { enabled: true, server_name: 'or.example', certificate_public_key_sha256: ['〈公钥指纹〉'] },
}
const routeRules = [{ action: 'sniff' }, { domain: [site], action: 'route', outbound: oregon.tag }]
const listener = {
  type: 'anytls',
  listen: '0.0.0.0',
  listen_port: oregon.server_port,
  users: [{ password: oregon.password }],
  tls: { enabled: true, certificate_path: '/etc/sing-box/or.crt', key_path: '/etc/sing-box/or.key' },
}
const nodes = [
  ['Mac · SFM', tun, 'TUN'],
  [hk.tag, A, hk.server_port],
  [oregon.tag, B, oregon.server_port],
  ['ChatGPT', C, 443],
]
$('map').innerHTML = nodes
  .map(
    ([name, ip, port], i) =>
      (i ? '<div class="link"><b>' + ['', 'A', 'B', 'C'][i] + '</b><i></i></div>' : '') +
      `<button class="point" aria-expanded="false" aria-controls="machine" aria-label="查看 ${name} 的配置和连接">
 <svg viewBox="0 0 32 32" aria-hidden="true">${symbols[i]}</svg><span><b>${name}</b><small><span class="ip">${ip}${i ? ':' : ' / '}</span>${port}</small></span></button>`,
  )
  .join('')
const fig = (name, s, info = '', dark = false) =>
  '<div class="fig ' +
  (dark ? 'dark' : '') +
  '"><div class="figtitle">' +
  name +
  '<span>' +
  info +
  '</span></div>' +
  s +
  '</div>'
const code = (title, s, sub = '配置节选') => fig(title, '<pre>' + s + '</pre>', sub, true)
const kv = (a) =>
  '<div class="kv">' +
  a.map(([k, v]) => '<div class="k">' + k + '</div><div class="val">' + v + '</div>').join('') +
  '</div>'
const tip = (t) => '<div class="tip">' + t + '</div>',
  para = (t) => '<p>' + t + '</p>',
  explain = (t) => '<div class="explain">' + t + '</div>'

const field = (name, ip, p) =>
  '<div><small>' + name + '</small><b>' + ip + '<span class="port">:' + p + '</span></b></div>'
const sock = (a, b) => '<div class="sock">' + field(...a) + '<strong>→</strong>' + field(...b) + '</div>'
const band = (a) =>
  '<div class="stack">' +
  a
    .map(
      ([l, t, c]) =>
        '<div class="band" style="--t:' + (c || M) + '"><b>' + l + '</b><span>' + t + '</span></div>',
    )
    .join('') +
  '</div>'

// The provider's implementation is unknown. Show only its observable contract.
const connections = [
  [
    'Mac · Chrome 与 SFM',
    [
      ['浏览器', tun + ':53124 → ' + C + ':443'],
      ['Wi-Fi', lan + ':54001 → ' + A + ':17001'],
      ['家庭 NAT', home + ':62001 → ' + A + ':17001'],
    ],
    'SFM · 选路节选',
    `domain     ${site}
outbound   ${oregon.tag}
detour     ${hk.tag}
TUN        ${tun}/30 · MTU 1400`,
  ],
  [
    '香港 01 · 服务商入口',
    [
      ['监听', A + ':17001 · AnyTLS'],
      ['接入 A', home + ':62001'],
      ['拨出 B', A + ':46002 → ' + B + ':8443'],
    ],
    '服务端行为示意',
    `TLS 名称   ${hk.tls.server_name}
认证       订阅凭据
目标来源   外层 AnyTLS 流
转发       流 1 ↔ TCP B`,
  ],
  [
    'Oregon · Google Cloud 虚拟机',
    [
      ['公网', B + ':8443 → ' + vm + ':8443'],
      ['接入 B', A + ':46002'],
      ['拨出 C', vm + ':51003 → ' + C + ':443'],
    ],
    'sing-box · 监听与出站',
    `inbound    anytls · 0.0.0.0:8443
TLS 名称   ${oregon.tls.server_name}
认证       出口凭据
outbound   direct`,
  ],
  [
    'ChatGPT · HTTPS 服务',
    [
      ['域名', site],
      ['接入 C', B + ':51003 → ' + C + ':443'],
      ['TLS 对端', 'Mac 上的 Chrome'],
    ],
    '浏览器请求 · 教学模拟',
    `:method     POST
:authority  ${site}
:path       /chat
协议        TLS 1.3 · HTTP/2`,
  ],
]
const points = [...$('map').querySelectorAll('button')]
const machine = $('machine')
function inspectMachine(i) {
  points.forEach((button, n) => button.setAttribute('aria-expanded', n === i))
  machine.hidden = i < 0
  if (i < 0) return
  const [title, rows, caption, config] = connections[i]
  $('machine-title').textContent = title
  const excerpt =
    i === 3 && !journey[0].chat ? config.replace('POST', 'GET').replace('/chat', '/') : config
  $('machine-body').innerHTML = kv(rows) + code(caption, excerpt, '示意')
  machine.scrollTop = 0
}
points.forEach(
  (button, i) =>
    (button.onclick = () => {
      stopPlay()
      inspectMachine(button.getAttribute('aria-expanded') === 'true' ? -1 : i)
    }),
)
function dismissMachine() {
  const sender = points.find((button) => button.getAttribute('aria-expanded') === 'true')
  inspectMachine(-1)
  sender?.focus({ preventScroll: true })
}
$('close-machine').onclick = dismissMachine

const split = (a, b) => '<div class="cols">' + a + b + '</div>'
let widgets = [],
  steps = []
function widget(labels, views, index = 0) {
  const id = 'control' + widgets.length
  widgets.push({ id, views, index })
  return (
    '<div id="' +
    id +
    '" class="switch-tabs">' +
    labels.map((t, j) => '<button aria-pressed="' + (index === j) + '">' + t + '</button>').join('') +
    '</div><div id="' +
    id +
    'out" aria-live="polite">' +
    views[index] +
    '</div>'
  )
}
const registry = new Map()
const packet = (title, items, at = 0, caption = '', note = '') => ({ title, items, at, caption, note })
function decoder(id, title, pages, offset = 0, card = false) {
  const d = { id, title, pages, offset, page: 0, decoded: false, choices: pages.map((p) => p.at) }
  registry.set(id, d)
  const navigation =
    pages.length === 1
      ? ''
      : '<div class="navmsg"><button data-shift="-1" aria-label="上一条消息">←</button><select aria-label="选择' +
        title +
        '的消息">' +
        pages
          .map((p, i) => '<option value="' + i + '">' + pad(i + 1) + ' · ' + p.title + '</option>')
          .join('') +
        '</select><button data-shift="1" aria-label="下一条消息">→</button></div>'
  return (
    '<div id="' +
    id +
    '" class="decoder' +
    (card ? ' fig' : '') +
    '" data-mode="raw"><div class="figtitle">' +
    title +
    '<button type="button" class="decode-toggle" aria-pressed="false" aria-controls="' +
    id +
    '-fields">解码</button></div>' +
    navigation +
    '<div class="transport"></div><div id="' +
    id +
    '-fields" class="hexrow"></div><div class="readout" aria-live="polite"></div></div>'
  )
}
function paint(root, rebuild = false) {
  const d = registry.get(root.id),
    p = d.pages[d.page],
    i = d.choices[d.page],
    list = root.querySelector('.hexrow'),
    mode = root.querySelector('.decode-toggle')
  root.dataset.mode = d.decoded ? 'read' : 'raw'
  mode.setAttribute('aria-pressed', d.decoded)
  mode.textContent = d.decoded ? '原始值' : '解码'
  if (rebuild) {
    const sel = root.querySelector('select')
    if (sel) {
      sel.value = String(d.page)
      root.querySelectorAll('[data-shift]').forEach((b) => {
        b.disabled = d.page + +b.dataset.shift < 0 || d.page + +b.dataset.shift >= d.pages.length
      })
    }
    const caption = root.querySelector('.transport')
    caption.innerHTML = '<span>' + (p.caption || '') + '</span><span>' + p.note + '</span>'
    const n = p.items.length
    list.innerHTML = p.items
      .map(
        (x, j) =>
          '<button class="' +
          ((n % 3 === 1 && j >= n - 4) || (n % 3 === 2 && j >= n - 2) ? 'wide' : '') +
          '" data-index="' +
          j +
          '" type="button"><small>' +
          x[1] +
          '</small><span class="value"></span></button>',
      )
      .join('')
  }
  ;[...list.children].forEach((btn, k) => {
    const v = p.items[k]
    btn.setAttribute('aria-pressed', k === i)
    btn.lastElementChild.textContent = d.decoded ? v[3] : v[0]
  })
  const [raw, name, note, value, full = '', expanded = ''] = p.items[i]
  const hex = full || raw,
    valid = /^[A-F0-9]{2}( [A-F0-9]{2})*$/.test(hex)
  let position = ''
  if (d.offset !== null) {
    const first = p.items
      .slice(0, i)
      .reduce(
        (s, x) => s + (x[4] || x[0]).split(' ').length,
        d.offset + (d.id.startsWith('http-') && d.page % 2 ? 9 : 0),
      )
    const end = first + hex.split(' ').length - 1
    position = ' · 偏移 ' + pad(first) + (end === first ? '' : '–' + pad(end))
  }
  let bits =
    valid && hex.length <= 11
      ? '<br>BIN　' +
        hex
          .split(' ')
          .map((s) => parseInt(s, 16).toString(2).padStart(8, '0'))
          .join(' ')
      : ''
  const markup =
    '<div class="result"><strong>' +
    name +
    position +
    '</strong><b>' +
    (expanded || value) +
    '</b></div><div class="bits">' +
    (valid ? 'HEX　' : '') +
    hex +
    bits +
    '</div><p>' +
    note +
    '</p>'
  const readout = root.querySelector('.readout')
  if (readout.innerHTML !== markup) readout.innerHTML = markup
}
function mountDecoders(root) {
  root.querySelectorAll('.decoder').forEach((el) => paint(el, true))
}
function headerDecoder(kind, title, items, initial) {
  const isIP = kind === 'ipv4'
  const values = isIP
    ? ['IPv4 · 20 B', '40 B', '4660 · DF', '64 · TCP', '0x4037', '172.19.0.1', '203.0.113.80']
    : ['53124', '443 · HTTPS', '16909060', '0 · 无效', '20 B · SYN', '65535 B', '0xF237 · 0']
  return decoder(
    kind,
    title,
    [
      packet(
        '',
        items.map((x, i) => [...x, values[i]]),
        initial,
        '包内偏移',
        '' + (isIP ? '00–19' : '20–39'),
      ),
    ],
    isIP ? 0 : 20,
    true,
  )
}
function auth(id, layer) {
  return decoder(
    id,
    layer + ' · 会话认证',
    [
      packet(
        '',
        [
          [
            '•• •• …',
            '认证摘要',
            '客户端写入 32 字节的认证摘要。这个值属于敏感凭据，演示始终隐藏真实内容。',
            '已隐藏',
            '32 字节 · 已隐去',
            'SHA-256 摘要 · 32 B',
          ],
          [
            '00 1E',
            '填充长度',
            '长度按网络字节序编码。sing-anytls v0.0.11 的默认初始策略为 0=30-30，因此首次认证填充 30 字节。',
            '30 B',
          ],
          [
            '00 00 00 …',
            '填充数据',
            '服务端按上一步给定的长度跳过这些字节。它们不会变成代理目标或网页内容。',
            '30 个零字节',
            Array(30).fill('00').join(' '),
          ],
        ],
        1,
        '客户端 → 服务端',
        'TLS 内 · 64 B',
      ),
    ],
    null,
  )
}
function openStream(id, layer) {
  return decoder(id, layer + ' · 创建流', [
    packet(
      'Settings',
      [
        ['04', '命令', '客户端先用 cmdSettings 报告会话参数。', '设置'],
        ['00 00 00 00', '流 ID', '流号 0 用来交换会话级信息。', '会话级'],
        [
          '00 03',
          '负载长度',
          '只保留 v=2 这一项，负载为 3 字节。实际发送的设置还包含客户端标识和填充策略摘要。',
          '3 B',
        ],
        [
          '76 3D 32',
          '设置内容',
          '按 ASCII 读取，76 是 v，3D 是等号，32 是字符 2。这个版本号属于 AnyTLS 会话层。',
          'v=2',
        ],
      ],
      3,
      '会话级设置',
      '简化示例',
    ),
    packet(
      'SYN',
      [
        [
          '01',
          '命令',
          'cmdSYN 在已有会话中创建逻辑流，无须重新连接当前代理。代理读到目标地址后，才会向下一跳发起 TCP 握手。',
          '开流 SYN',
        ],
        ['00 00 00 01', '流 ID', '第一条逻辑流的编号为 1。下一帧 cmdPSH 继续使用这个编号。', '流 1'],
        ['00 00', '负载长度', 'SYN 帧只有 7 字节帧头，目标地址由随后的 PSH 帧携带。', '0 B'],
      ],
      0,
      '新流 · 开始传输',
      '7 B',
    ),
  ])
}
function addrFrame(ip, port) {
  const outer = ip === B
  const h = port.toString(16).padStart(4, '0').toUpperCase().match(/../g).join(' ')
  return decoder(outer ? 'outer-frame' : 'inner-frame', 'AnyTLS · 目标地址帧', [
    packet(
      '',
      [
        [
          '02',
          '命令',
          'cmdPSH 传输流数据。第一份流数据写入目标地址。它和 TCP 的 PSH 标志分属两个协议。',
          '数据 PSH',
        ],
        [
          '00 00 00 01',
          '流 ID',
          '本帧使用开流时指定的流 1。内外会话独立，即使编号相同也不会混在一起。',
          '流 1',
        ],
        [
          '00 07',
          '负载长度',
          '1 字节地址类型、4 字节 IPv4、2 字节端口相加为 7 字节。不含前面的 7 字节帧头。',
          '7 B',
        ],
        [
          '01',
          '地址类型',
          '值 01 让接收端按 IPv4 读取随后 4 个字节。若为 03，则按长度和域名读取。',
          'IPv4',
        ],
        [
          iphex(ip),
          '目标 IP',
          outer
            ? '入口代理把这四个字节读成出口代理的公网地址，准备拨出 TCP B。'
            : '出口代理读出的是网站示例 IP。对比第 06 步，同一位置从出口代理地址换成了网站地址。',
          ip,
        ],
        [
          h,
          '目标端口',
          '高位在前，' +
            parseInt(h.slice(0, 2), 16) +
            ' × 256 + ' +
            parseInt(h.slice(3), 16) +
            ' = ' +
            port +
            '。' +
            (outer ? '这是出口代理的 AnyTLS 监听端口。' : '这是网站的 HTTPS 端口。'),
          String(port),
        ],
      ],
      4,
      outer ? '发给入口 · 请接通出口代理' : '发给出口代理 · 请接通网站',
      '7 B 帧头 + 7 B 负载',
    ),
  ])
}
const asciiHex = (s) =>
  [...s].map((c) => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join(' ')
function tls(which) {
  const endpoint = ['香港 01', 'Oregon', 'ChatGPT'][which],
    client = which === 2 ? 'Chrome' : 'SFM'
  const host = [hk.tls.server_name, oregon.tls.server_name, site][which]
  const send = client + ' → ' + endpoint,
    receive = endpoint + ' → ' + client
  const first = (raw, name, desc, short) => [raw, '握手类型', desc, short, '', name]
  const ch = [
    first(
      '01',
      'ClientHello',
      '客户端发出握手提议，提供版本、算法、服务器名和密钥交换参数。这里的 01 处于 TLS 握手消息头中。',
      '客户端问候',
    ),
    [
      '03 03',
      '兼容版本',
      'legacy_version 保留 TLS 1.2 的编码，真正支持的版本由 supported_versions 扩展声明。',
      'TLS 1.2 占位',
    ],
    [
      '13 01 13 02',
      '可选套件',
      '列出两项候选。13 01 对应 TLS_AES_128_GCM_SHA256，13 02 对应 TLS_AES_256_GCM_SHA384。服务端稍后只选其中一项。',
      'AES128 / 256',
    ],
    [
      '03 04',
      '支持版本',
      '这里抽取 supported_versions 列表中的一个值。03 04 代表客户端支持 TLS 1.3。',
      'TLS 1.3',
    ],
    [
      '00 1D',
      '密钥交换组',
      '客户端 key_share 的组标识。后面还会跟随本次会话的公开密钥份额，示例省略。',
      'X25519',
    ],
    [
      asciiHex(host).slice(0, 8) + ' …',
      'SNI 主机名',
      which === 2
        ? '浏览器要验证的网站名。未使用 ECH 时，这个字段通常在 ClientHello 中可见。'
        : '本次代理握手使用对应的代理服务器名。它和浏览器握手里的网站名分开。',
      host,
      asciiHex(host),
      host,
    ],
  ]
  if (which !== 1)
    ch.push([
      '02 68 32',
      'ALPN 候选',
      '02 表示协议名有 2 字节，68 32 是 h2 的 ASCII 编码。' +
        (which === 0
          ? '本例中入口服务端未选择这个候选协议。'
          : '浏览器提议使用 HTTP/2，等服务端确认。'),
      'h2',
    ])
  const ee = [
    first(
      '08',
      'EncryptedExtensions',
      '从这里开始，以解密后的握手消息为例。被动观察公网包只能看到受保护的 TLS 记录。',
      '加密扩展',
    ),
  ]
  if (which === 2)
    ee.push(
      ['00 10', '扩展类型', '扩展编号 16 代表 ALPN，TLS 1.3 服务端在这里确认应用协议。', 'ALPN'],
      ['00 05', '扩展长度', '5 字节包含 2 字节列表长度、1 字节协议名长度和 2 字节协议名。', '5 B'],
      ['00 03', '列表长度', '后面只保留服务端选中的一个协议名及其长度。', '3 B'],
      [
        '02 68 32',
        '协议选择',
        '网站选中 h2。握手完成后浏览器按 HTTP/2 发送请求。',
        'h2',
      ],
    )
  else
    ee.push([
      '00 00',
      '扩展列表长度',
      '假设代理未选择 ALPN，也未返回其他扩展。扩展列表为空，消息体只有这两个表示长度的字节。',
      '空列表',
    ])
  return decoder(
    'tls' + which,
    'TLS ' + ['①', '②', '③'][which] + ' · 握手字段',
    [
      packet('ClientHello', ch, 5, send, '提议参数'),
      packet(
        'ServerHello',
        [
          first(
            '02',
            'ServerHello',
            '服务端回复本次协商选定的版本、加密套件与密钥交换参数。',
            '服务端问候',
          ),
          [
            '03 03',
            '兼容版本',
            'ServerHello 仍把 legacy_version 设为 03 03。不要用它判断本次最终版本。',
            'TLS 1.2 占位',
          ],
          [
            '13 01',
            '选中套件',
            '从客户端提出的两项中选择一项。TLS_AES_128_GCM_SHA256 使用 128 位 AES 密钥，握手摘要长度为 32 字节。',
            'AES-128-GCM',
          ],
          ['00', '兼容压缩', 'TLS 1.3 中此字段固定为 0，表示不采用旧式 TLS 压缩。', '不压缩'],
          ['03 04', '协商版本', '服务端在 supported_versions 扩展中选定 TLS 1.3。', 'TLS 1.3'],
          [
            '00 1D',
            '选中组',
            '这里采用 X25519。双方各自发送不同的密钥份额。后续握手消息使用协商得到的握手密钥保护。',
            'X25519',
          ],
        ],
        2,
        receive,
        '确认参数',
      ),
      packet('EncryptedExtensions', ee, ee.length - 1, receive, '加密后 · 示意'),
      packet(
        'Certificate',
        [
          first(
            '0B',
            'Certificate',
            '服务端发来证书链。' +
              (which === 1
                ? '本例使用公钥指纹固定。sing-box 1.14.11 的标准 TLS 客户端以指纹匹配替代常规的证书链和主机名校验。'
                : '客户端核对服务端身份与证书链。'),
            '证书链',
          ),
          [
            '00',
            '请求上下文长度',
            '服务端在主握手中发送的证书消息使用空的 certificate_request_context。',
            '0 B',
          ],
          [
            '00 03 05',
            '证书列表长度',
            '假设只发送一张 768 字节证书。3 字节证书长度 + 768 字节证书 + 2 字节空扩展长度 = 773 字节。',
            '773 B',
          ],
          [
            '00 03 00',
            '单张证书长度',
            '三字节无符号整数 0x000300 = 768。证书本体和扩展未展示，长度是教学示例。',
            '768 B',
          ],
        ],
        2,
        receive,
        '解密后 · 假设长度',
      ),
      packet(
        'CertificateVerify',
        [
          first(
            '0F',
            'CertificateVerify',
            '服务端对包含握手上下文的信息签名，证明持有与证书匹配的私钥。',
            '证书验证',
          ),
          [
            '08 04',
            '签名方案',
            '本例假设服务端使用 RSA 证书，客户端支持 rsa_pss_rsae_sha256。签名方案与 TLS 加密套件是不同字段。',
            'RSA-PSS',
          ],
          [
            '01 00',
            '签名长度',
            '0x0100 等于 256 字节。本例对应 2048 位 RSA 签名，后面的签名字节省略。',
            '256 B',
          ],
        ],
        1,
        receive,
        '解密后 · 示例',
      ),
      ...[false, true].map((out) =>
        packet(
          out ? 'Finished · 客户端' : 'Finished · 服务端',
          [
            first(
              '14',
              'Finished',
              '这是十六进制的 14，即十进制 20。' +
                (out
                  ? '客户端完成验证后发送自己的 Finished。'
                  : '服务端先发送 Finished，客户端校验它以确认此前握手内容一致。'),
              '握手确认',
            ),
            [
              '00 00 20',
              '消息体长度',
              '握手消息头用 3 字节表示正文长度，本例为 32 字节，与所选套件的 SHA-256 输出长度一致。',
              '32 B',
            ],
            [
              '•• •• …',
              '验证数据',
              out
                ? '客户端使用自己的握手密钥与更新后的握手记录计算验证值。两个方向的验证数据不同。' +
                  (which === 2 ? '随后发送 HTTP/2 数据。' : '随后发送 AnyTLS 认证数据。')
                : '验证数据由服务端依据握手记录与相应密钥生成。这里不展示实际验证值。',
              out ? '客户端确认' : '服务端确认',
              'verify_data · 32 B · 已省略',
            ],
          ],
          2,
          out ? send : receive,
          out ? '客户端完成' : '服务端完成',
        ),
      ),
    ],
    null,
  )
}

// Simplified HTTP/2 exchanges. Encode the displayed strings to keep offsets and frame lengths in sync.
function httpPacket(reply, chat) {
  const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0')
  const bytes = (s) => [...new TextEncoder().encode(s)]
  const literal = (name, s, note) => {
    const raw = bytes(s).map(hex).join(' ')
    return [raw.length > 11 ? raw.slice(0, 8) + ' …' : raw, name, note, s, raw]
  }
  const media = chat ? 'text/plain' : 'text/html'
  const fields = reply
    ? [
        ['88', '状态码', 'HPACK 静态表第 8 项表示 :status 200。HTTP/2 不传输 OK 这样的原因短语。', '200'],
        ['0F 10', '字段名', '前缀 15 加上 16，得到静态表第 31 项 content-type。', 'content-type'],
        [hex(media.length), '值长度', '最高位为 0，媒体类型按原始 ASCII 字节读取。', media.length + ' B'],
        literal(
          '媒体类型',
          media,
          chat ? '本例用纯文本表示回答，省略流式事件。' : '浏览器按 HTML 解析示例首页。',
        ),
      ]
    : [
        [
          chat ? '83' : '82',
          ':method',
          chat ? 'HPACK 静态表第 3 项表示 POST。' : 'HPACK 静态表第 2 项表示 GET。',
          chat ? 'POST' : 'GET',
        ],
        ['87', ':scheme', '静态表第 7 项表示 HTTPS。', 'https'],
        ['01', ':authority 名称', '只引用静态表第 1 项的字段名，值在后面跟随。', ':authority'],
        [hex(site.length), '域名长度', '主机名按 ASCII 编码，未使用霍夫曼编码。', site.length + ' B'],
        literal('主机名', site, '这个域名在 HTTP 请求内，与 TLS 握手中的 SNI 属于不同层。'),
        ...(chat
          ? [
              ['04', '路径字段', '只引用静态表第 4 项的字段名，另写入路径值。', ':path'],
              ['05', '路径长度', '斜杠加上四个字母，共 5 字节。', '5 B'],
              literal('模拟路径', '/chat', '仅用于讲解 HTTP/2 帧，不代表 ChatGPT 的真实接口。'),
            ]
          : [['84', ':path', '静态表第 4 项表示根路径。', '/']]),
      ]
  const utf8 = (label, text) =>
    literal(label, text, '这段文字用 UTF-8 编码，占 ' + bytes(text).length + ' 字节。')
  const parts = chat
    ? (reply ? answer : question).map((s, i) => utf8((reply ? '回答' : '提问') + ' · ' + (i + 1), s))
    : reply
      ? [
          ['3C 70 3E', '起始标签', '段落开始。', '<p>', '3C 70 3E', '&lt;p&gt;'],
          ['4F 4B', '正文', '浏览器显示 OK。', 'OK'],
          ['3C 2F 70 3E', '结束标签', '段落结束。', '</p>', '3C 2F 70 3E', '&lt;/p&gt;'],
        ]
      : []
  const pair = (data, items) => {
    const size = items.reduce((n, f) => n + (f[4] || f[0]).split(' ').length, 0)
    const type = data ? 'DATA' : 'HEADERS'
    const flags = data ? '01' : parts.length ? '04' : '05'
    return [
      packet(
        type + ' · 帧头',
        [
          [
            '00 00 ' + hex(size),
            '负载长度',
            '只计算帧体。连同固定的 9 字节帧头，共 ' + (size + 9) + ' 字节。',
            size + ' B',
          ],
          [
            data ? '00' : '01',
            '帧类型',
            data ? 'DATA 携带正文，不使用 HPACK。' : 'HEADERS 携带 HPACK 编码的字段。',
            type,
          ],
          [
            flags,
            '标志',
            data
              ? 'END_STREAM 表示这个方向的数据已经发完。'
              : parts.length
                ? 'END_HEADERS 表示头部块完整，正文还在后面的 DATA 帧里。'
                : 'END_HEADERS 与 END_STREAM 同时置位，GET 没有请求正文。',
            data ? (reply ? '响应结束' : '请求结束') : parts.length ? '头部结束' : '请求结束',
          ],
          ['00 00 00 01', 'HTTP/2 流 ID', '请求和响应共用流 1。两层 AnyTLS 各有自己的编号空间。', '流 1'],
        ],
        2,
        reply ? 'ChatGPT → Chrome' : 'Chrome → ChatGPT',
        '9 B · 帧头',
      ),
      packet(
        data ? 'DATA · ' + (chat ? (reply ? '回答' : '提问') : 'HTML') : 'HEADERS · HPACK',
        items,
        0,
        data ? (chat ? 'UTF-8 · 教学模拟' : '示例首页') : reply ? '响应头' : '请求头',
        size + ' B · 负载',
      ),
    ]
  }
  const pages = pair(false, fields)
  if (parts.length) pages.push(...pair(true, parts))
  return decoder(
    reply ? 'http-res' : 'http-req',
    'HTTP/2 · ' + (reply ? '响应帧' : '请求帧'),
    pages,
    0,
    true,
  )
}

// Pair each step with its original heading and prose, preserving the blog's anchors.
function step(name, level, visual, more, detail) {
  const id = steps.length + 1,
    heading = headings[id - 1]
  steps.push({ name, level })
  const block = document.createElement('section')
  block.id = 's' + id
  block.className = 'step'
  heading.before(block)
  const text = document.createElement('div')
  text.className = 'text'
  while (heading.nextElementSibling?.matches('p')) text.append(heading.nextElementSibling)
  const number = document.createElement('button')
  number.className = 'no'
  number.setAttribute('aria-label', '定位到第 ' + id + ' 步')
  number.textContent = pad(id)
  const title = document.createElement('div')
  title.className = 'step-title'
  title.append(number, heading)
  const body = document.createElement('div')
  body.className = id === 11 || id === 12 ? 'story' : 'cols'
  body.append(text)
  body.insertAdjacentHTML('beforeend', '<div>' + visual + '</div>')
  block.append(title, body)
  if (more)
    block.insertAdjacentHTML(
      'beforeend',
      '<details class="detail"><summary>' +
        more +
        '</summary><div class="extra">' +
        detail +
        '</div></details>',
    )
}
const handshake = (a, b) =>
  '<div class="packets">' +
  ['SYN · seq 100', 'SYN ACK · seq 500 · ack 101', 'ACK · seq 101 · ack 501']
    .map(
      (s, i) =>
        '<div class="pack ' +
        (i === 1 ? 'back' : '') +
        '"><span>' +
        a +
        '</span><div class="mid">' +
        s +
        '</div><span>' +
        b +
        '</span></div>',
    )
    .join('') +
  '</div>'
const iphex = (ip) =>
  ip
    .split('.')
    .map((x) => (+x).toString(16).padStart(2, '0'))
    .join(' ')
    .toUpperCase()

step(
  '准备目标地址',
  0,
  fig(
    '浏览器的连接参数',
    kv([
      ['地址栏', 'https://' + site + '/'],
      ['目的地址', C + ':443'],
      ['客户端', 'Chrome · macOS'],
      ['协议', 'HTTP/2 · TLS 1.3 · TCP'],
    ]) + tip('点击顶部的机器名查看配置。IP 和报文均为示例。'),
  ),
  'SFM 如何识别目标域名？',
  split(
    para(
      '开启 reverse_mapping 后，SFM 可记录自己解析过的域名与 IP 的关联。多个域名可能共用同一 IP，映射不一定唯一。图中还配置了 sniff，可从 ClientHello 读取未加密的 SNI。',
    ),
    code(
      'Mac · dns',
      `{ "strategy": "ipv4_only",
  <i>"reverse_mapping": true</i> }`,
    ) + tip('本例的两个代理都按 IP 拨号，TLS 仍各自校验服务器身份。'),
  ),
)
step(
  '进入虚拟网卡',
  0,
  fig(
    'TUN 上的第一个包',
    sock(['Mac · 虚拟地址', tun, 53124], ['网站 · 目标', C, 443]) +
      band([
        ['L3 · IP', 'IPv4　协议号 6 → TCP', H],
        ['L4 · TCP', 'SYN=1　ACK=0　相对序号 0', O],
        ['L7 · 应用', '本例的 SYN 不携带应用数据，包内没有域名或 HTTP 请求', W],
      ]) +
      tip('TUN 传递三层 IP 包，这里看不到家庭 Wi-Fi 的 MAC 地址。'),
    '示例报文',
  ),
  'TUN 配置与 40 字节的 SYN 报文',
  split(
    code(
      'inbounds[]',
      `{
  "type": "tun", "tag": "tun-in",
  "address": ["172.19.0.1/30"],
  <i>"mtu": 1400, "auto_route": true</i>
}`,
      '节选 · 只列 IPv4',
    ),
    para('<b>auto_route</b> 让受管流量进入虚拟接口。utun 后面的编号可能变化，编号不表示下一跳。') +
      para(
        '<b>MTU 1400</b> 描述虚拟接口上的 IP 包大小上限。假设 IPv4 和 TCP 头各 20 字节，没有额外选项，则最多剩 1360 字节 TCP 数据。后续三段 TCP 会各自分段，包的边界不再一一对应。',
      ),
  ) +
    '<div class="gap">' +
    split(
      headerDecoder(
        'ipv4',
        '① IPv4 头 · 前 20 字节',
        [
          [
            '45 00',
            '版本与服务',
            '45 拆成高四位 4 和低四位 5。版本是 IPv4，头长是 5 × 4 字节。第二个字节 00 表示未设置差分服务和显式拥塞通知位。',
          ],
          ['00 28', '总长度', '0x0028 等于 40 字节，包含 IP 头和 TCP 头。'],
          ['12 34 40 00', '标识与分片', '标识为 0x1234。DF 置位，无分片偏移。'],
          ['40 06', 'TTL / 协议', '生存时间示例 64，协议号 6 表示 TCP。'],
          ['40 37', '校验和', '只覆盖 IPv4 首部。此示例含校验和的首部按 16 位反码相加，结果为 0xFFFF。'],
          ['AC 13 00 01', '源地址', 'AC、13、00、01 逐个转为十进制，得到本例的 TUN 地址。'],
          [
            'CB 00 71 50',
            '目的地址',
            'CB、00、71、50 分别对应 203、0、113、80。这是浏览器看到的网站地址。',
          ],
        ],
        6,
      ),
      headerDecoder(
        'tcp',
        '② TCP 头 · 后 20 字节',
        [
          ['CF 84', '源端口', '临时端口 53124，分配给浏览器这条连接。'],
          ['01 BB', '目的端口', '443，即网站的 HTTPS 服务。'],
          ['01 02 03 04', '序号', '原始起始序号 0x01020304。若以初始值为基准，相对序号为 0。'],
          ['00 00 00 00', '确认号', '未设置 ACK 标志，本字段尚无有效确认信息。'],
          ['50 02', '头长 / 标志', '5 × 4 = 20 字节。标志位 0x02 代表 SYN。本例 IP 总长度减去两层首部后为 0，没有应用数据。'],
          ['FF FF', '接收窗口', '此简化示例公告接收窗口为 65535 字节。'],
          ['F2 37 00 00', '校验与紧急指针', 'TCP 校验和为 0xF237，计算包括 IP 伪首部。紧急指针为 0。'],
        ],
        4,
      ),
    ) +
    tip(
      '为便于手算，示例省略了 TCP 选项。按从左到右、从上到下拼接两组字段就是完整 IP 包。实际 SYN 常带 MSS、窗口缩放等选项，长度可能超过 40 字节。',
    ) +
    '</div>',
)
step(
  '匹配路由规则',
  0,
  fig(
    '路由与出站',
    widget(
      ['域名规则', 'Oregon', 'detour', '香港 01'],
      [
        code('Mac · route.rules', JSON.stringify(routeRules, null, 2)) +
          tip('命中 chatgpt.com，选择 Oregon。'),
        code('Mac · outbounds[]', JSON.stringify(oregon, null, 2)) +
          tip('出口密码只在 Mac 和 Oregon 两端使用。'),
        code(
          'Mac · Oregon 出站',
          `{
  "tag": "${oregon.tag}",
  "server": "${oregon.server}",
  "server_port": ${oregon.server_port},
  <b>"detour": "${oregon.detour}"</b>
}`,
        ) + tip('detour 的值要和下一个出站的 tag 完全一致。'),
        code('Mac · outbounds[]', JSON.stringify(hk, null, 2)) + tip('这个出站直接拨号，不再委托上游。'),
      ],
      2,
    ),
  ),
  '为什么不会一直绕回 utun？',
  para(
    'SFM 自己连香港的套接字需要从真实网卡发出。系统 VPN 机制、接口选择或路由排除可以让这条连接避开 utun。detour 只指定上游，无法替代系统路由。',
  ),
)
step(
  '建立 TCP A',
  1,
  fig(
    'TCP A',
    widget(
      ['Wi-Fi 出口', '网关外侧', '三次握手'],
      [
        sock(['Mac · 局域网', lan, 54001], ['入口代理', A, 17001]) +
          band([
            ['L1', '无线电信号传到接入点'],
            ['L2', '802.11 帧发给 AP，局域网下一跳是网关', H],
            ['L3', '目的 IP 仍是入口代理，不改成网关 IP', O],
            ['L4', 'TCP SYN，目标端口 17001', W],
          ]),
        sock(['家庭公网', home, 62001], ['入口代理', A, 17001]) +
          kv([
            ['映射前', lan + ':54001'],
            ['映射后', home + ':62001'],
            ['目标保持', A + ':17001'],
          ]) +
          tip('假设单层 IPv4 NAT。真实环境也可能有运营商 NAT，或者保留原端口。'),
        handshake('Mac', '入口') +
          tip(
            '第一个 SYN 给出客户端初始序号，后两个报文分别确认对方的初始序号。SYN 占一个序号，所以确认值各加 1。图中省略网关在两侧做的地址替换。',
          ),
      ],
      1,
    ),
    'TCP A',
  ),
  '路由器怎样把数据送回 Mac？',
  split(
    kv([
      ['协议', 'TCP'],
      ['内网', lan + ':54001'],
      ['公网', home + ':62001'],
      ['对端', A + ':17001'],
    ]),
    para(
      '香港回包的目的端口是 62001。路由器查到这条映射，把目的地址和端口还原成 192.168.1.23:54001。Mac 内核再把字节交给 SFM。',
    ),
  ),
)
step(
  '认证入口代理会话',
  1,
  fig(
    'TCP A 中先后出现的内容',
    widget(
      ['TLS 握手', 'AnyTLS 认证', '设置与开流'],
      [tls(0), auth('auth0', '外层'), openStream('open0', '外层')],
      0,
    ) + tip('握手字段节选。证书、随机数与密钥已省略。'),
    '顺序示意',
  ),
  '入口与网站的 ALPN 有何区别？',
  split(
    code(
      '入口代理 · tls',
      `{
  "enabled": true,
  "server_name": "hk01.example",
  "alpn": ["h2"]
}`,
      '示例域名',
    ),
    para(
      'ALPN 用于在 TLS 握手期间协商应用层协议。这里的 h2 来自 SFM 的 ClientHello，只表示客户端提出的候选协议。本例假设香港节点不选择 ALPN，握手后双方传输 AnyTLS。Chrome 与网站另行协商 HTTP/2。',
    ),
  ),
)

step(
  '指定出口地址',
  1,
  fig(
    '外层 AnyTLS · 入口代理收到的目标',
    addrFrame(B, 8443) +
      tip('前 7 字节是帧头，后 7 字节是地址和端口。这里展示 TLS 加密前的一个可能分帧。'),
    '14 B · 示例',
  ),
  '在家里抓包能看到什么',
  split(
    fig(
      '家庭公网侧所见',
      band([
        ['IPv4', home + ' → ' + A],
        ['TCP', '62001 → 17001', H],
        ['TLS ①', 'Application Data · 加密字节', H],
      ]),
    ),
    para(
      '本例中，家庭网关能看到香港的 IP、端口以及外层 ClientHello 中的 hk01.example。传输目标地址时，TLS 记录的载荷已经加密。图示的目标地址字节需要从加密前或解密后的流中读取。',
    ) +
      para(
        'AnyTLS 写入地址使用 SOCKS 风格的地址编码。这里使用同一种字段格式，不代表又启动了一台 SOCKS5 服务器。',
      ),
  ),
)
step(
  '建立 TCP B',
  2,
  fig(
    '跟随 TCP B 进入云主机',
    widget(
      ['香港 01', '公网侧', 'Oregon 内核'],
      [
        kv([
          ['接入 A', A + ':17001'],
          ['对端', home + ':62001'],
          ['外拨 B', A + ':46002'],
          ['目标', B + ':8443'],
        ]) + tip('香港 01 按普通 TCP 目标拨号。服务商内部转发已省略。'),
        sock(['入口代理 · 临时端口', A, 46002], ['出口代理 · 公网', B, 8443]) +
          handshake('入口', '出口代理') +
          tip('序号仅用于演示，这一段不沿用 A 的 TCP 状态。'),
        sock(['来源 · 入口代理', A, 46002], ['VM · 网卡', vm, 8443]) +
          band([
            ['Linux', 'TCP 按监听地址、端口交付'],
            ['进程', 'sing-box · AnyTLS 入站', O],
            ['连接', 'accept 后获得与入口代理相连的套接字', W],
          ]) +
          tip('10.138.0.5 为 VM 内网地址示例。云平台需允许 TCP 8443 入站。'),
      ],
      1,
    ),
    '独立握手',
  ),
  'Oregon 上的 sing-box 配了什么？',
  split(
    code('Oregon · inbounds[]', JSON.stringify(listener, null, 2)),
    code(
      'Oregon · 出站与路由',
      `{
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": { "final": "direct" }
}`,
    ) +
      para(
        'Oregon 监听 8443。认证后，sing-box 读取流里的目标，用云主机自己的网络发起连接。证书路径和密码均为示意。',
      ),
  ),
)
step(
  '建立内层代理会话',
  2,
  fig(
    '内层会话 · 目标换成网站',
    widget(
      ['TLS 握手', '认证', '设置与开流', '目标帧'],
      [tls(1), auth('auth1', '内层'), openStream('open1', '内层'), addrFrame(C, 443)],
      3,
    ) + tip('与第 06 步相比，地址换成 CB 00 71 50，端口换成 01 BB。'),
    'SFM ↔ Oregon',
  ),
  'SFM 如何隔着香港与 Oregon 握手？',
  split(
    code('Mac · Oregon 出站', JSON.stringify(oregon.tls, null, 2), 'tls 字段'),
    para(
      '外层 AnyTLS 给 SFM 返回一条可以读写的流。SFM 在这条流上启动第二次 TLS 握手，校验 Oregon 的证书公钥指纹。',
    ) + para('香港可能看到第二次握手中未加密的服务器名。真正的网站目标是在这次握手完成后才发出的。'),
  ),
)
step(
  '建立 TCP C',
  3,
  fig(
    '出口代理上的两个套接字',
    widget(
      ['接收 B', '拨出 C', 'ChatGPT 所见'],
      [
        sock(['入口公网', A, 46002], ['出口代理入站', vm, 8443]) +
          tip('B 上承载着 SFM 和出口代理的内层 TLS。'),
        sock(['出口代理出站', vm, 51003], ['网站', C, 443]) +
          tip('示例中使用 VM 默认网络出口，未额外经过其他代理或 NAT 网关。'),
        sock(['来源 · 公网', B, 51003], ['网站边缘', C, 443]) +
          handshake('出口代理', '网站') +
          tip('假设云平台的一对一映射保留端口。网站向公网地址回包，云平台把目的地址还原为虚拟机的私网地址。'),
      ],
      2,
    ),
    'TCP C',
  ),
  '同时打开很多网页，回包怎么区分？',
  para(
    '对 TCP 来说，协议加源 IP、源端口、目的 IP、目的端口构成五元组。Linux 用连接状态把响应交给正确的套接字。sing-box 还会把这个套接字与内层会话中的逻辑流关联起来。',
  ) +
    para(
      'AnyTLS 流 ID 只在自己的会话里有意义。网页若使用 HTTP/2，浏览器和网站又会维护独立的 HTTP/2 流 ID。这些编号各自解决一层的问题。',
    ),
)
step(
  '验证网站身份',
  3,
  fig('网站 TLS · 逐条查看', tls(2) + tip('ServerHello 之后的握手字段按解密后的内容展示。'), '独立会话'),
  '三条 TLS 会话各自的通信双方',
  fig(
    '点选一层，找出握手双方',
    widget(
      ['① 香港 01', '② Oregon', '③ ChatGPT'],
      [
        kv([
          ['客户端', 'Mac 上的 SFM'],
          ['服务端', '入口代理 · AnyTLS'],
          ['载体', 'TCP A'],
          ['保护内容', '出口代理目标 + 内层字节'],
        ]),
        kv([
          ['客户端', 'Mac 上的 SFM'],
          ['服务端', '出口代理 · AnyTLS'],
          ['载体', 'A 内的逻辑流 + TCP B'],
          ['保护内容', '网站目标 + 浏览器字节'],
        ]),
        kv([
          ['客户端', 'Mac 上的 Chrome'],
          ['服务端', 'chatgpt.com 的 TLS 终止端'],
          ['载体', '本地流 + A + B + C'],
          ['保护内容', '请求头、请求正文和响应'],
        ]),
      ],
      2,
    ) + tip('三个 TLS 会话分别协商。网站层假设正常校验证书，没有进行 HTTPS 拦截。'),
    '三个独立会话',
  ) +
    '<div class="gap"></div>' +
    fig(
      '浏览器与网站之间的逻辑消息',
      band([
        ['Chrome →', 'ClientHello：支持的 TLS 版本、密钥份额、ALPN 等。未启用 ECH 时，SNI 通常可见。', W],
        ['← 网站', 'ServerHello：选择参数并交换密钥份额，之后的主要握手消息进入加密保护。', W],
        [
          '← 网站',
          'EncryptedExtensions、Certificate、CertificateVerify、Finished。浏览器检查身份和握手完整性。',
          W,
        ],
        ['Chrome →', 'Finished。随后发送 HTTP/2 连接前言、设置与请求帧。', W],
      ]),
      '省略会话恢复与重试',
    ),
)
const journey = [
  { id: 'nesting', back: false, hop: 0, wire: false, chat: true },
  { id: 'return-path', back: true, hop: 0, wire: false, chat: true },
]
const layers = [
  [H, '① 入口 TLS', 'SFM ↔ 香港', '外层 AnyTLS 帧'],
  [O, '② 出口 TLS', 'SFM ↔ 出口', '内层 AnyTLS 帧'],
  [W, '③ 网站 TLS', '浏览器 ↔ 网站', 'HTTP/2 帧'],
]
function nesting(idx) {
  const { back, id } = journey[idx]
  const endpoints = back
    ? ['ChatGPT', 'Oregon', '香港 01', 'Mac 读取']
    : ['Mac 发出', '香港 01', 'Oregon', 'ChatGPT']
  const controls = (key, texts) =>
    '<div class="choice" role="group" aria-label="' +
    (key === 'wire' ? '观察视角' : '消息示例') +
    '">' +
    texts
      .map((t, i) => '<button data-switch="' + key + '" data-value="' + i + '">' + t + '</button>')
      .join('') +
    '</div>'
  const path = endpoints
    .map((name, i) => {
      const n = i === 3 ? 0 : back ? i + 1 : 3 - i
      return (
        '<button data-hop="' +
        i +
        '"><span class="micro" aria-hidden="true">' +
        layers
          .map(([c], j) => '<i style="--tone:' + c + '" class="' + (j < 3 - n ? 'absent' : '') + '"></i>')
          .join('') +
        '<i style="--tone:#42625d"></i></span><span>' +
        name +
        '<small>' +
        (n ? n + ' 层 TLS' : '应用明文') +
        '</small></span></button>'
      )
    })
    .join('<span class="hop-arrow" aria-hidden="true">›</span>')
  return (
    '<div id="' +
    id +
    '" class="nested" data-direction="' +
    idx +
    '"><div class="flowpane"><div class="switchline">' +
    (back ? '<strong>HTTP/2 · :status 200</strong>' : controls('chat', ['GET 首页', 'POST 提问'])) +
    controls('wire', ['封装剖面', '线上可见']) +
    '</div><div class="hoprow" role="group" aria-label="选择观察位置">' +
    path +
    '</div><div class="splitview"><div class="slice"><div class="cap"><b class="focus-title"></b><span class="focus-count"></span></div><div class="envelope"></div></div><div class="wirestack"><div class="cap"><b class="stack-title"></b><span class="stack-end"></span></div><div class="wirebody"></div></div></div><div class="statement"><p aria-live="polite"></p><button class="btn hot" data-next></button></div></div><p class="note"></p></div>'
  )
}
function drawJourney(state) {
  const { id, back, hop, wire, chat } = state,
    root = $(id),
    find = (s) => root.querySelector(s)
  const end = hop === 3,
    segment = end ? 3 : back ? 2 - hop : hop
  const visible = layers.slice(segment),
    nodesHere = back
      ? ['ChatGPT 发出', 'Oregon 转发', '香港 01 转发', 'Mac 收到后']
      : ['Mac 发出', '香港 01 转发', 'Oregon 转发', 'ChatGPT 收到后']
  root.querySelectorAll('[data-hop]').forEach((el, i) => el.setAttribute('aria-pressed', hop === i))
  root
    .querySelectorAll('[data-switch]')
    .forEach((el) =>
      el.setAttribute('aria-pressed', Number(el.dataset.value) === Number(state[el.dataset.switch])),
    )
  const app = back ? ':status 200' : chat ? 'POST /chat' : 'GET /'
  const body = back ? (chat ? answerText : '&lt;p&gt;OK&lt;/p&gt;') : chat ? promptText : site
  const last = back ? 'Chrome' : 'ChatGPT'
  find('.focus-title').textContent = nodesHere[hop]
  find('.focus-count').textContent = end
    ? '已解密'
    : wire
      ? '只显示最外层记录'
      : visible.length + ' 层 TLS'
  find('.stack-title').textContent = end
    ? '交付应用'
    : (back
        ? ['Mac 接收端', '香港接收端', 'Oregon 公网侧']
        : ['Mac 发送端', '香港发送端', 'Oregon 公网侧'])[segment] + ' · 协议栈'
  find('.stack-end').textContent = end ? '本地处理' : 'TCP ' + ['A', 'B', 'C'][segment]
  const content = '<div class="payload"><b>HTTP/2　' + app + '</b><strong>' + body + '</strong></div>'
  let shell = content
  if (wire && !end) {
    shell =
      '<div class="sealed"><b>TLS Application Data</b><span>•• •• •• •• •• ••<br>•• •• •• •• •• ••</span><small>没有会话密钥，只能看到最外层的 TLS 记录头和密文。</small></div>'
  } else {
    for (const [c, t, peers, inner] of visible.slice().reverse()) {
      shell =
        '<div class="shell" style="--t:' +
        c +
        '"><div class="layername"><b>' +
        t +
        '</b><span>' +
        peers +
        '</span></div><div class="underLayer">' +
        inner +
        (inner.includes('AnyTLS') ? ' · 流 1' : '') +
        '</div>' +
        shell +
        '</div>'
    }
  }
  find('.envelope').innerHTML = shell
  const line = (tag, name, value) =>
    '<div class="phead"><i>' +
    tag +
    '</i><div><b>' +
    name +
    '</b>　<span class="mono">' +
    value +
    '</span></div></div>'
  const stripe = (c, t) => '<div class="stream" style="--t:' + c + '">' + t + '</div>'
  let stack = ''
  if (!end) {
    const a0 = [
      [lan, A, 54001, 17001],
      [A, B, 46002, 8443],
      [B, C, 51003, 443],
    ][segment]
    const [src, dst, sp, dp] = back ? [a0[1], a0[0], a0[3], a0[2]] : a0
    stack =
      line(
        'L2',
        segment === 0 ? 'Wi-Fi 帧头' : '链路层帧头',
        segment === 0 ? (back ? '接入点 → Mac' : 'Mac → 接入点') : '每一跳独立封装',
      ) +
      line('L3', 'IPv4', src + ' → ' + dst) +
      line('L4', 'TCP', sp + ' → ' + dp)
    if (wire) {
      stack += stripe(M, 'TLS 记录头 · 类型 0x17') + stripe(M, '加密负载 · 仅示意，不显示明文')
    } else {
      for (const [c, t, , inner] of visible) stack += stripe(c, t + '　<small>含 ' + inner + '</small>')
      stack += line('L7', 'HTTP/2', app + (chat || back ? ' · HEADERS + DATA' : ' · HEADERS'))
    }
  } else {
    stack =
      (back ? line('01', 'SFM', '依次解密 ①、②，交给 Chrome') : '') +
      line(back ? '02' : '01', last, '解开网站 TLS ③') +
      line(back ? '03' : '02', 'HTTP/2', '流 1 · ' + app) +
      stripe(
        W,
        back
          ? chat
            ? '显示回答'
            : '解析首页 HTML'
          : chat
            ? '交给应用处理聊天正文'
            : '交给应用处理首页请求',
      )
    if (wire) stack += tip('此处已进入接收端进程。切回前一跳，可以查看网络上传输的内容。')
  }
  find('.wirebody').innerHTML = stack
  const forward = [
    'Chrome 加密 HTTP/2 请求后，SFM 依次使用与 Oregon、香港建立的 TLS 会话加密数据。',
    '香港节点解密第 ① 层，根据流编号将剩余的密文写入连接 B。',
    'Oregon 解密第 ② 层，通过连接 C 将网站 TLS 密文转发给 chatgpt.com。',
    chat ? 'ChatGPT 的接入服务器解密第 ③ 层后，应用可以读取提问正文。' : '网站解密第 ③ 层，读取 GET / 请求。',
  ]
  const reverse = [
    '网站使用与 Chrome 协商的密钥加密响应。',
    'Oregon 将网站密文写入内层逻辑流，使用第 ② 层 TLS 加密。',
    '香港节点使用第 ① 层 TLS 加密数据，通过连接 A 发回 Mac。',
    chat ? 'SFM 依次解密第 ①、② 层，Chrome 解密第 ③ 层后显示回答。' : 'SFM 解密两层代理流量后，Chrome 解密网站响应并解析 HTML。',
  ]
  find('.statement p').innerHTML = (back ? reverse : forward)[hop]
  find('[data-next]').textContent = end
    ? '重新演示 ↺'
    : (back ? ['出口加一层', '入口加一层', 'Mac 解密'] : ['入口拆一层', '出口拆一层', '网站解密'])[hop] +
      ' →'
  const nat =
    segment === 0
      ? ' 家庭网关把 ' + lan + ':54001 与 ' + home + ':62001 相互映射。'
      : segment === 2
        ? ' 这里显示云平台的公网地址。'
        : ''
  find('.note').textContent =
    (chat ? 'POST /chat 和文本收发均为教学模拟。' : 'GET / 首页为简化示例。') + nat
}
function changeExample(chat) {
  if (chat === journey[0].chat) return
  const homepage = [
    '访问 chatgpt.com 首页时，Chrome 发送 GET / 请求。本例的请求没有正文，HTTP/2 的 HEADERS 帧已包含完整的请求信息。请求在 A、B、C 三段线路上分别受三层、两层和一层 TLS 保护。两台代理各自解密一层后，仍无法直接读取 HTTP 请求头。',
    '网站将首页 HTML 写入 HTTP/2 响应，加密后通过连接 C 发回 Oregon。Oregon 和香港节点分别将收到的数据写回对应的 AnyTLS 逻辑流，沿用各自的 TLS 会话加密。为便于逐字节对照，图中只保留了一小段 HTML。',
    'SFM 依次解密两层代理流量，根据 AnyTLS 流编号找到对应的本地连接，将网站密文送回 Chrome 的 53124 端口。Chrome 解密后，根据 HTTP/2 流编号将响应与 GET / 请求关联，解析 HTML 后在页面上显示 OK。',
  ]
  exampleParagraphs.forEach(({ p, original }, i) => {
    p.innerHTML = chat ? original : homepage[i]
  })
  for (const part of journey) {
    part.chat = chat
    drawJourney(part)
    const container = $(part.back ? 'response-bytes' : 'request-bytes')
    container.innerHTML = httpPacket(part.back, chat)
    mountDecoders(container)
  }
  $('browser-read').innerHTML = browserRead(chat)
  if (points[3].getAttribute('aria-expanded') === 'true') inspectMachine(3)
  showSegment(now)
}
function redrawFocus(idx) {
  const current = journey[idx]
  drawJourney(current)
  showSegment(now)
}
function startJourneys() {
  journey.forEach((s, idx) => {
    drawJourney(s)
    $(s.id).addEventListener('click', (e) => {
      const b = e.target.closest('button')
      if (!b) return
      stopPlay()
      if (b.dataset.switch === 'chat') return changeExample(Boolean(Number(b.dataset.value)))
      if (b.hasAttribute('data-hop')) s.hop = Number(b.dataset.hop)
      else if (b.hasAttribute('data-next')) s.hop = (s.hop + 1) % 4
      else if (b.dataset.switch) s[b.dataset.switch] = Boolean(Number(b.dataset.value))
      redrawFocus(idx)
    })
  })
}

step(
  '逐跳拆开请求',
  3,
  nesting(0),
  'HTTP/2 请求帧与各层封装',
  '<div id="request-bytes">' +
    httpPacket(false, true) +
    '</div>' +
    '<div class="gap"></div>' +
    split(
      fig(
        'Mac 向入口代理发送数据时',
        band([
          ['应用', 'HTTP/2 HEADERS（HPACK）与可选的 DATA 正文', W],
          ['加密', '网站 TLS ③ 记录', W],
          ['代理', 'AnyTLS 流帧 → TLS ②', O],
          ['代理', '外层 AnyTLS 流帧 → TLS ①', H],
          ['L4', 'TCP A 分段、序号、确认号、窗口', M],
          ['L3', 'IPv4 · 源为 Mac 局域网地址，目的为入口代理', M],
          ['L2 / L1', '802.11 帧 → Wi-Fi 无线信号', M],
        ]),
      ),
      para(
        '图中省略了 HTTP/2 连接前言及 SETTINGS 等控制帧，只展示请求和响应的封装顺序。一个 HTTP/2 帧可以跨多条 TLS 记录和 TCP 段。每一跳重新封装链路层，Mac 发出的 Wi-Fi 帧只到接入点。',
      ),
    ),
)
step(
  '沿原路返回',
  -3,
  nesting(1),
  'HTTP/2 响应帧与 TCP 确认',
  '<div id="response-bytes">' +
    httpPacket(true, true) +
    '</div>' +
    tip('偏移从每帧开头算起。第 4 项是解密后的 DATA 正文。') +
    para(
      '对于发往网站的请求，香港节点返回的 TCP ACK 只确认它在 A 段收到了相应字节。B 段仍可能发生重传，因此无法根据 A 段的确认时间推断网站何时收到请求。',
    ),
)
function browserRead(chat) {
  return code(
    'Chrome 解密后',
    `<i>:status</i>       200
<i>content-type</i>  ${chat ? 'text/plain' : 'text/html'}

${chat ? answerText : '&lt;p&gt;OK&lt;/p&gt;'}`,
    '流 1 · 模拟',
  )
}
step(
  '交还浏览器',
  -1,
  fig(
    '本地连接',
    sock(['网站 · 逻辑来源', C, 443], ['Mac · 浏览器', tun, 53124]) +
      '<div id="browser-read">' +
      browserRead(true) +
      '</div>',
  ),
  '请求结束后的连接复用',
  para(
    'HTTP/2 的 END_STREAM 只结束当前流的一个方向。Chrome 可以在同一条连接上并发传输多个 HTTP/2 流。sing-anytls v0.0.11 的客户端则在逻辑流关闭后，把仍可用的会话放回空闲池，供后续连接复用。',
  ),
)

const exampleParagraphs = ['s11', 's12', 's13'].map((id) => {
  const p = $(id).querySelector('.text p')
  return { p, original: p.innerHTML }
})
const panels = [...article.querySelectorAll('.step')],
  all = [...article.querySelectorAll('.step details')]
function showSegment(i) {
  const j = i === 10 ? journey[0] : i === 11 ? journey[1] : null
  const idx = !j ? -1 : j.hop === 3 ? 3 : j.back ? 2 - j.hop : j.hop
  article
    .querySelectorAll('.link')
    .forEach((el, k) => el.classList.toggle('faint', idx >= 0 && k !== idx))
}
startJourneys()
let now = 0,
  timer = 0,
  requested = -1,
  holdUntil = 0,
  topOffset = 0
$('flow').addEventListener('click', (e) => {
  const root = e.target.closest('.decoder')
  if (root) {
    const button = e.target.closest('button')
    if (!button) return
    stopPlay()
    const d = registry.get(root.id)
    let rebuild = false
    if (button.matches('.decode-toggle')) d.decoded = !d.decoded
    else if (button.hasAttribute('data-shift')) {
      d.page = Math.max(0, Math.min(d.pages.length - 1, d.page + Number(button.dataset.shift)))
      rebuild = true
    } else if (button.hasAttribute('data-index')) d.choices[d.page] = +button.dataset.index
    paint(root, rebuild)
    return
  }
  const b = e.target.closest('.switch-tabs > button')
  if (!b) return
  const group = b.parentElement,
    id = group.id,
    btns = [...group.children]
  const item = widgets.find((w) => w.id === id)
  if (!item) return
  stopPlay()
  btns.forEach((el) => el.setAttribute('aria-pressed', el === b))
  $(id + 'out').innerHTML = item.views[btns.indexOf(b)]
  mountDecoders($(id + 'out'))
  showSegment(now)
})
$('flow').addEventListener('change', (e) => {
  if (!e.target.matches('.decoder select')) return
  stopPlay()
  const root = e.target.closest('.decoder')
  registry.get(root.id).page = Number(e.target.value)
  paint(root, true)
})
mountDecoders($('flow'))
const reduce = matchMedia('(prefers-reduced-motion:reduce)')
$('position').max = steps.length
function highlight(i) {
  now = i
  let { name, level } = steps[i]
  if (i === steps.length - 1) level = 0
  panels.forEach((el, k) => {
    el.classList.toggle('active', k === i)
    el.querySelector('.no').setAttribute('aria-current', k === i ? 'step' : 'false')
  })
  $('map').classList.toggle('rev', level < 0)
  article.querySelectorAll('.point').forEach((p, n) => p.classList.toggle('dim', n > Math.abs(level)))
  article.querySelectorAll('.link').forEach((p, n) => p.classList.toggle('live', n < Math.abs(level)))
  showSegment(i)
  $('current').textContent = name
  $('count').textContent = pad(i + 1) + ' / ' + pad(steps.length)
  $('position').value = i + 1
  $('position').setAttribute('aria-valuetext', '第 ' + (i + 1) + ' 步，' + name)
  $('prev').disabled = i === 0
  $('next').textContent = i === steps.length - 1 ? '↺' : '→'
  $('next').setAttribute('aria-label', i === steps.length - 1 ? '回到起点' : '下一步')
}
function scrollToStep(i, smooth = true) {
  if (i < 0 || i >= steps.length) return
  if (!machine.hidden) {
    inspectMachine(-1)
    measure()
  }
  requested = i
  holdUntil = performance.now() + (smooth ? 850 : 150)
  highlight(i)
  const y = panels[i].querySelector('h3').getBoundingClientRect().top + window.scrollY - topOffset - 19
  window.scrollTo({ top: y, behavior: smooth && !reduce.matches ? 'smooth' : 'instant' })
}
function stopPlay() {
  clearTimeout(timer)
  timer = 0
  $('play').textContent = '自动播放'
  $('play').setAttribute('aria-pressed', 'false')
}
function move(i) {
  stopPlay()
  scrollToStep(i)
}
$('prev').onclick = () => move(now - 1)
$('next').onclick = () => {
  move((now + 1) % steps.length)
}
$('position').oninput = (e) => {
  stopPlay()
  scrollToStep(+e.target.value - 1, false)
}
panels.forEach((el, i) => (el.querySelector('.no').onclick = () => move(i)))
$('play').onclick = () => {
  if (timer) {
    stopPlay()
    return
  }
  scrollToStep(now === steps.length - 1 ? 0 : now)
  $('play').textContent = '暂停播放'
  $('play').setAttribute('aria-pressed', 'true')
  function advance() {
    if (!timer) return
    const j = now === 10 ? journey[0] : now === 11 ? journey[1] : null
    if (j && j.hop < 3) {
      j.hop++
      drawJourney(j)
      showSegment(now)
    } else {
      if (now >= steps.length - 1) {
        stopPlay()
        return
      }
      scrollToStep(now + 1)
      if (now === 10 || now === 11) {
        const part = journey[now - 10]
        part.hop = 0
        drawJourney(part)
        showSegment(now)
      }
      if (now === steps.length - 1) {
        stopPlay()
        return
      }
    }
    timer = setTimeout(advance, now === 10 || now === 11 ? 5800 : 14000)
  }

  timer = setTimeout(advance, now === 10 || now === 11 ? 5800 : 14000)
}
function syncExpand() {
  const expanded = all.every((d) => d.open)
  $('expand').setAttribute('aria-expanded', expanded)
  $('expand').textContent = expanded ? '收起细节' : '展开细节'
}
$('expand').onclick = () => {
  stopPlay()
  const state = !all.every((d) => d.open)
  const anchor = panels[now]
  const offset = anchor.getBoundingClientRect().top
  all.forEach((d) => (d.open = state))
  syncExpand()
  // Keep the current step on screen when earlier sections change height.
  if ($('deck').getBoundingClientRect().top <= 0) {
    window.scrollBy(0, anchor.getBoundingClientRect().top - offset)
  }
}
all.forEach((d) => d.addEventListener('toggle', syncExpand))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    stopPlay()
    if (!machine.hidden) dismissMachine()
  }
  if (!machine.hidden) return
  if (e.defaultPrevented || (!walk.contains(e.target) && article.contains(e.target))) return
  if (
    !article.contains(e.target) &&
    (e.target !== document.body ||
      walk.getBoundingClientRect().top > 0 ||
      walk.getBoundingClientRect().bottom < innerHeight / 2)
  )
    return
  if (e.altKey || e.shiftKey || e.ctrlKey || e.metaKey || ['INPUT', 'SELECT'].includes(e.target.tagName))
    return
  if ((e.key === 'ArrowDown' && now === steps.length - 1) || (e.key === 'ArrowUp' && now === 0)) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    move(now + (e.key === 'ArrowDown' ? 1 : -1))
  }
})
function update() {
  if (requested >= 0 && performance.now() < holdUntil) return
  requested = -1
  let anchor = topOffset + Math.min(115, (innerHeight - topOffset) * 0.26),
    k = 0
  panels.forEach((p, i) => {
    if (p.getBoundingClientRect().top <= anchor) k = i
  })
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3) k = steps.length - 1
  if (k !== now) highlight(k)
}
function measure() {
  topOffset = $('deck').offsetHeight + 12
  article.style.setProperty('--top', topOffset + 'px')
  update()
}
window.addEventListener('scroll', update, { passive: true })
window.addEventListener('resize', measure)
for (let name of ['wheel', 'touchstart'])
  window.addEventListener(
    name,
    () => {
      requested = -1
      if (timer) stopPlay()
    },
    { passive: true },
  )
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPlay()
})
new ResizeObserver(measure).observe($('deck'))
highlight(0)
measure()
// Preserve the original guide's deep links and the blog's heading links.
function anchorJump() {
  let anchor
  try {
    anchor = decodeURIComponent(location.hash.slice(1))
  } catch {
    return
  }
  if (!anchor) return
  if (!machine.hidden) {
    inspectMachine(-1)
    measure()
  }
  stopPlay()
  requested = -1
  const index =
    anchor === 'nesting' ? 10 : anchor === 'return-path' ? 11 : panels.findIndex((p) => p.id === anchor)
  if (index !== -1) scrollToStep(index, false)
  else if ($(anchor)) $(anchor).scrollIntoView({ block: 'start' })
}
if (location.hash) requestAnimationFrame(anchorJump)
window.addEventListener('hashchange', anchorJump)
document.querySelector('.outline')?.addEventListener('click', stopPlay)
