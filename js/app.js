// Interface: chapter card, labels pinned to the world, detail drawer, the AI twin, the map, and all input.
import { state, SKILLS, LEVEL, POSTS, EMAIL, REL_Q, offline, heuristicRoute } from './content.js';

const $ = (s, r = document) => r.querySelector(s);
const zh = () => state.lang === 'zh';
const L = (pair) => pair[zh() ? 1 : 0];
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const LINKEDIN = 'https://www.linkedin.com/in/zhance-leo-xu-6133b8293/';

/* ---------- copy ---------- */
const CH = [
  { id: 'prologue', nav: ['Start', '起点'], k: ['Edinburgh · Hong Kong · Mathematics, Business & AI', '爱丁堡 · 香港 · 数学、商科与 AI'],
    lead: ["Friends call me Leo. I'm a final-year Mathematics & Business student at the University of Edinburgh, back from a year at the University of Hong Kong. I build LLM-powered tools and work out where AI creates real value for businesses.", '大家也叫我 Leo。我是爱丁堡大学数学与商科专业的大四学生，刚在香港大学完成一年交换。我开发基于大模型的工具，也研究 AI 如何为企业创造真实的价值。'] },
  { id: 'education', nav: ['Education', '教育'], k: ['Chapter one · Education', '第一章 · 教育'], h: ['Two campuses, <em>9,520 km apart.</em>', '两座校园，<em>相隔 9,520 公里。</em>'],
    lead: ['Edinburgh taught me rigour. Hong Kong taught me speed. Touch either campus to read what it gave me.', '爱丁堡教会我严谨，香港教会我速度。点一下任意一座校园，看看它给了我什么。'],
    hooks: [['Why Maths + Business?', '为什么选数学和商科？', 'Why did you choose Maths and Business?', '你为什么选择数学和商科？'], ['What did the HKU year add?', '港大那一年做了什么？', 'What did you do at HKU?', '你在香港大学那一年做了什么？']] },
  { id: 'skills', nav: ['Skills', '技能'], k: ['Chapter two · Skills', '第二章 · 技能'], h: ["What I'm good at, <em>and how you'd know.</em>", '我擅长什么，<em>以及你怎么知道。</em>'],
    lead: ['Every skill here comes with where I used it. Four plinths, four sides of me. The die on the first one really rolls.', '每项技能都标注了我在哪里用过。四座基座，四个侧面。第一座上的骰子真的可以掷。'],
    hooks: [['Ask for my strongest skill', '问问我最擅长什么', "What's your strongest skill?", '你最擅长什么？有什么证据？'], ["What's my tech stack?", '我会哪些技术？', "What's your tech stack?", '你会哪些编程语言和 AI 技术？']] },
  { id: 'experience', nav: ['Experience', '经历'], k: ['Chapter three · Experience', '第三章 · 经历'], h: ['Four cities, <em>one direction.</em>', '四座城市，<em>一个方向。</em>'],
    lead: ['From advising students in Beijing to assessing AI for a company in Milan. Four islets, in order, left to right.', '从在北京做升学咨询，到为米兰的公司评估 AI。四座小岛，按时间从左到右。'],
    hooks: [['What am I doing right now?', '我现在在做什么？', 'What are you working on now?', '你现在在 Elihome 具体做什么？'], ['What did I do at China Life?', '中国人寿实习做了什么？', 'What did you do at China Life?', '你在中国人寿实习做了什么？']] },
  { id: 'projects', nav: ['Projects', '项目'], k: ['Chapter four · Projects', '第四章 · 项目'], h: ['Things I build <em>after class.</em>', '课余时间，<em>我做的东西。</em>'],
    lead: ['Nobody assigned these. I build them because I want to know how AI systems behave in the real world.', '这些都不是作业。我做它们，是因为想知道 AI 系统在真实世界里到底怎么运转。'],
    hooks: [['More about Skill Orbit', '了解更多 Skill Orbit', 'Tell me about Skill Orbit', '详细介绍一下 Skill Orbit'], ['What was the WeChat service?', '微信 AI 服务是什么？', 'What was the WeChat AI service?', '你在微信上做的 AI 服务是什么？']] },
  { id: 'life', nav: ['Off the clock', '生活'], k: ['Epilogue · Off the clock', '尾声 · 工作之外'], h: ['The rest of me.', '另一面的我。'],
    lead: ['A table, a rack, a signpost and a canvas. Touch one.', '一张球台、一副杠铃、一根路标、一块画布。点一个试试。'],
    hooks: [['What do I do for fun?', '我平时有什么爱好？', 'What are your hobbies?', '你平时有什么爱好？']] },
  { id: 'contact', nav: ['Contact', '联系'], k: ["Let's talk", '聊聊吧'], h: ['Have a problem that needs <em>a proof and a pitch?</em>', '有没有一个问题，<em>既要严谨论证，又要打动人心？</em>'] }
];
const ROT = [['probabilities.', 'business cases.', 'AI systems.', 'three languages.'], ['概率', '商业逻辑', 'AI 系统', '三种语言']];
const LABEL = {
  twin: ['Talk to my AI twin', '和我的 AI 分身聊聊'], ed: ['University of Edinburgh', '爱丁堡大学'], hku: ['University of Hong Kong', '香港大学'],
  quant: ['Quantitative', '量化'], ai: ['AI building', 'AI 开发'], biz: ['Business', '商业'], people: ['People', '沟通协作'],
  orbit: ['Skill Orbit', 'Skill Orbit'], wechat: ['WeChat AI service', '微信 AI 服务'], research: ['Research', '科研探索'],
  life1: ['Table tennis', '乒乓球'], life2: ['Training', '健身'], life3: ['Travel, planned', '有计划地旅行'], life4: ['Design taste', '审美'],
  email: ['Email me', '给我写信'], linkedin: ['LinkedIn', '领英'],
  moon1: ['<b>Maths</b> & Business', '<b>数学</b>与商科'], moon2: ['<b>LLM</b> systems', '<b>大模型</b>系统'], moon3: ['<b>Edinburgh</b> · HKU', '<b>爱丁堡</b> · 港大'], moon4: ['<b>3</b> languages', '<b>3</b> 种语言'],
  km: ['9,520 km', '9,520 公里']
};
const LIFE = [
  { h: ['Table tennis', '乒乓球'], p: ["I play, and once modelled Fan Zhendong's ALC blade in OpenSCAD to understand its geometry.", '我打乒乓球，还用 OpenSCAD 给樊振东的 ALC 底板做过参数化建模，就为了搞懂它的结构。'], s: ['157 × 150 mm · 5.8 mm', '157 × 150 毫米 · 厚 5.8 毫米'] },
  { h: ['Training', '健身'], p: ['Structured gym blocks, planned in weekly phases with recovery built in, and tracked properly.', '按周分阶段安排训练，留出恢复时间，并且认真记录。'], s: ['1–3 reps in reserve', '每组保留 1–3 次余力'] },
  { h: ['Travel, planned', '有计划地旅行'], p: ['I plan trips like projects, down to day-by-day itineraries. Beijing, Edinburgh and Hong Kong have all been home.', '我像做项目一样规划旅行，精确到每一天。北京、爱丁堡和香港，都曾是我的家。'], s: ['3 cities · 3 languages', '3 座城市 · 3 种语言'] },
  { h: ['Design taste', '审美'], p: ['Quiet, precise interfaces with nothing extra. I also edit video in Final Cut.', '喜欢安静、精确、没有多余装饰的界面。也用 Final Cut 剪视频。'], s: ['This world included', '包括这个世界'] }
];
const QCLOUD = [['Give me your 30-second introduction', 'What are you looking for after graduation?', 'Why should we hire you?', 'What are you best at?', "What's your experience with LLMs?", 'What do you do for fun?'],
  ['用 30 秒介绍一下你自己', '你毕业后想找什么样的工作？', '我们为什么要招你？', '你最擅长什么？', '你有哪些大模型相关的经验？', '你平时有什么爱好？']];
const GO = { campuses: 1, skills: 2, journey: 3, build: 4, life: 5, contact: 6, ask: 0 };
const T = {
  askTwin: ['Ask my AI twin', '问问我的 AI 分身'], sailSelf: ['Sail there yourself', '自己开船去'], sail: ['Sail', '开船'], tour: ['Tour', '导览'],
  now: ['Now', '现在'], nowV: ['AI Engineer, Elihome', 'Elihome AI 工程师'], track: ['On track', '成绩'], trackV: ['for First Class Honours', '一等荣誉学位轨道'], speaks: ['Speaks', '语言'],
  cue: ['Seven islands · scroll, or press → to travel', '七座小岛 · 滚动或按 → 前往下一座'],
  hintTour: ['<kbd>scroll</kbd> travel · <kbd>drag</kbd> look around · <kbd>click</kbd> anything', '<kbd>滚动</kbd> 前进 · <kbd>拖动</kbd> 环顾 · <kbd>点击</kbd> 任何东西'],
  hintSail: ['<kbd>click the sea</kbd> to sail there · <kbd>W A S D</kbd> steer · <kbd>scroll</kbd> zoom', '<kbd>点击海面</kbd> 驶向那里 · <kbd>W A S D</kbd> 操舵 · <kbd>滚动</kbd> 缩放'],
  seaK: ['Open water', '海面上'], seaH: ['Sail <em>anywhere.</em>', '想去哪，<em>就开去哪。</em>'],
  seaL: ['Click the water and the boat heads there, or steer with W A S D. Each island wakes up as you come close.', '点一下海面，小船就会驶过去；也可以用 W A S D 操舵。靠近任何一座岛，它就会醒来。'],
  email: ['Email', '邮箱'], copy: ['Copy', '复制'], based: ['Based', '所在地'], city: ['Edinburgh, UK', '英国 · 爱丁堡'], li: ['LinkedIn', '领英'],
  copied: ['Email copied', '邮箱已复制'], lamp: ['Tip: the lighthouse lamp switches day and night', '提示：点灯塔的灯，可以切换昼夜'],
  twName: ["Zhance's AI twin", 'Zhance 的 AI 分身'], twMode: ['Knowledge base · English & 中文', '知识库 · 中英双语'], twPh: ['Ask in English or 中文…', '用中文或英文提问…'], send: ['Send', '发送'],
  twFine: ['AI twins can be wrong. For anything important, email the real me.', 'AI 分身也可能出错，重要的事情请直接发邮件给我本人。'],
  takeMe: ['Take me there', '带我过去'], where: ['Where: ', '出处：'], happening: ['Happening now', '进行中'],
  routeDefault: ['Make a 10-slide deck on AI in kitchenware after-sales', '做一份关于 AI 在厨具售后中应用的 10 页 PPT'], routeBtn: ['Route it', '开始拆解'], routeLabel: ['Describe a task', '描述一个任务'],
  routeNote: ["Illustrative demo. Model roles are generic labels, not the app's real routing table.", '示意演示。模型角色只是通用标签，并非应用真实的路由表。'],
  rolled: ['Rolled a ', '掷出了 '], mean: (n, m) => zh() ? `${n} 次的平均值 ${m} · 期望 3.5` : `mean of ${n} roll${n > 1 ? 's' : ''} ${m} · expected 3.5`,
  night: ['Night', '夜晚'], day: ['Day', '白天'], langToast: ['Switched to English', '已切换为中文'], openLi: ['Open LinkedIn ↗', '打开领英 ↗'],
  nogl: ['3D is unavailable in this browser, so here is the plain version.', '这个浏览器无法显示 3D，这里是纯文字版本。']
};

/* ---------- state ---------- */
state.lang = store.get('lang') || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');
let night = store.get('theme') === 'night';
let world = null, station = 0, panelId = null, hot = null;

function toast(html) { const t = $('#toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); }
const wide = () => window.innerWidth > 900;
function syncShift() { if (!world) return; const open = document.body.classList.contains('drawer-open'); world.setShift(!wide() || world.sailing ? 0 : open ? -0.1 : 0.13); }

/* ---------- chapter card ---------- */
let rotTimer = 0;
function hooksHtml(c) { return c.hooks ? `<div class="hooks">${c.hooks.map(h => `<button class="hook" data-ask="${esc(zh() ? h[3] : h[2])}">${esc(zh() ? h[1] : h[0])} →</button>`).join('')}</div>` : ''; }
function renderCard() {
  clearInterval(rotTimer);
  const el = $('#card'); let html;
  if (station < 0) {
    html = `<p class="kicker">${L(T.seaK)}</p><h2>${L(T.seaH)}</h2><p class="lead">${L(T.seaL)}</p>
      <div class="row">${CH.map((c, i) => `<button class="chip" data-sailto="${i}">${L(c.nav)}</button>`).join('')}</div>`;
  } else if (station === 0) {
    const c = CH[0];
    html = `<p class="kicker">${L(c.k)}</p>
      <h1>${zh() ? '你好，我是 <em>Zhance</em>。' : "Hello, I'm <em>Zhance</em>."}</h1>
      <p class="rot">${zh() ? '我习惯用' : 'I think in '}<b id="rot">${L(ROT)[0]}</b>${zh() ? '思考。' : ''}</p>
      <p class="lead">${L(c.lead)}</p>
      <div class="row"><span class="chip"><span class="live"></span><b>${L(T.now)}</b> ${L(T.nowV)}</span><span class="chip"><b>${L(T.track)}</b> ${L(T.trackV)}</span><span class="chip"><b>${L(T.speaks)}</b> 中文 · English · 粵語</span></div>
      <div class="row"><button class="btn ink" data-twin>${L(T.askTwin)}</button><button class="btn soft" data-sail>${L(T.sailSelf)}</button></div>
      <p class="cue">${L(T.cue)}</p>`;
  } else if (station === 6) {
    const c = CH[6];
    html = `<p class="kicker">${L(c.k)}</p><h2>${L(c.h)}</h2>
      <dl class="kv"><dt>${L(T.email)}</dt><dd>${EMAIL}</dd><button class="chip" data-copy>${L(T.copy)}</button>
      <dt>${L(T.li)}</dt><dd><a href="${LINKEDIN}" target="_blank" rel="noopener">zhance-leo-xu ↗</a></dd><span></span>
      <dt>${L(T.based)}</dt><dd>${L(T.city)}</dd><span></span></dl>
      <div class="row"><button class="btn ink" data-twin>${L(T.askTwin)}</button></div>
      <p class="cue">© 2026 Zhance (Leo) Xu · ${L(T.lamp)}</p>`;
  } else {
    const c = CH[station];
    html = `<p class="kicker">${L(c.k)}</p><h2>${L(c.h)}</h2><p class="lead">${L(c.lead)}</p>${hooksHtml(c)}`;
  }
  el.innerHTML = `<div class="in">${html}</div>`;
  if (station === 0) { let i = 0; rotTimer = setInterval(() => { const r = $('#rot'); if (!r) return; r.classList.add('out'); setTimeout(() => { i = (i + 1) % 4; r.textContent = L(ROT)[i]; r.classList.remove('out'); }, 360); }, 2600); }
  document.querySelectorAll('#nav button').forEach((b, i) => b.classList.toggle('on', i === station));
  $('#mapName').textContent = station < 0 ? L(T.seaK) : L(CH[station].nav); $('#mapNo').textContent = station < 0 ? '' : `${station + 1} / ${CH.length}`;
  document.querySelectorAll('#mapSvg .isl').forEach((c, i) => c.classList.toggle('on', i === station));
  if (station >= 0 && !world?.sailing) history.replaceState(null, '', station ? '#' + CH[station].id : location.pathname + location.search);
}

/* ---------- detail drawer ---------- */
function skillsHtml(g) {
  const tabs = ['quant', 'ai', 'biz', 'people'];
  return `<div class="tabs">${tabs.map(t => `<button data-open="${t}" class="${t === g ? 'on' : ''}">${L(LABEL[t])}</button>`).join('')}</div>` +
    SKILLS[g].map(s => { const [n, d, w] = zh() ? s.zh : s.en; return `<div class="item"><div class="t"><h3>${esc(n)}</h3><span class="lv">${L(LEVEL[s.l])}</span></div><p>${esc(d)}</p><span class="where">${L(T.where)}${esc(w)}</span></div>`; }).join('');
}
function postHtml(i) {
  const p = POSTS[i], d = zh() ? p.zh : p.en;
  return `<h2>${esc(d.role)}</h2><p class="sub"><b>${esc(d.org)}</b><br>${esc(d.city)} · ${esc(d.when)}</p>
    ${p.now ? `<div class="row"><span class="chip"><span class="live"></span><b>${L(T.happening)}</b></span></div>` : ''}
    <p>${esc(d.body)}</p><div class="row">${d.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
    <div class="pager"><button data-open="post${i - 1}" ${i ? '' : 'disabled'} aria-label="Previous">←</button><span>0${i + 1} / 04</span><button data-open="post${i + 1}" ${i < 3 ? '' : 'disabled'} aria-label="Next">→</button></div>`;
}
const PANELS = {
  ed: () => [L(CH[1].k), zh()
    ? `<img class="crest" src="assets/crest-edinburgh.svg" alt="爱丁堡大学校徽"><h2>爱丁堡大学</h2><p class="sub">数学与商科荣誉学士（BSc Hons）<br>2023 年 9 月 – 2027 年 6 月（预计）· 英国 · 苏格兰 · 爱丁堡</p><ul class="list"><li><span>前三年累计平均分 <b>70+</b>，处于<b>一等荣誉学位</b>轨道</span></li><li><span><b>GRE 332/340</b>，写作 4.5</span></li><li><span>2024–25 学年在学校 Outreach 团队担任数学辅导</span></li></ul><p class="kicker">量化课程</p><div class="row"><span class="chip">概率论</span><span class="chip">统计学</span><span class="chip">随机过程建模</span><span class="chip">最优化</span><span class="chip">计量经济学</span><span class="chip">公司金融</span></div><p class="stat">55.95°N · 3.19°W · 大四在读</p>`
    : `<img class="crest" src="assets/crest-edinburgh.svg" alt="University of Edinburgh crest"><h2>The University of Edinburgh</h2><p class="sub">BSc (Hons) Mathematics and Business<br>Sep 2023 – Jun 2027 (expected) · Edinburgh, Scotland</p><ul class="list"><li><span>Cumulative average of <b>70+</b> over three years, on track for <b>First Class Honours</b></span></li><li><span><b>GRE 332/340</b>, Analytical Writing 4.5</span></li><li><span>Student Mathematics Tutor with the university's Outreach Team, 2024–25</span></li></ul><p class="kicker">Quantitative coursework</p><div class="row"><span class="chip">Probability</span><span class="chip">Statistics</span><span class="chip">Stochastic modelling</span><span class="chip">Optimisation</span><span class="chip">Econometrics</span><span class="chip">Corporate finance</span></div><p class="stat">55.95°N · 3.19°W · Final year</p>`],
  hku: () => [L(CH[1].k), zh()
    ? `<img class="crest" src="assets/crest-hku.svg" alt="香港大学校徽"><h2>香港大学</h2><p class="sub">访问交换生 · 一年制项目<br>2025 年 9 月 – 2026 年 6 月 · 香港 · 薄扶林</p><ul class="list"><li><span>作为爱丁堡学位的一部分，在海外完整学习一个学年</span></li><li><span>在中国人寿（海外）做<b>财务规划</b>实习</span></li><li><span>考过香港保险中介资格考试 <b>IIQE 卷一和卷三</b></span></li><li><span>工作和校园里，每天都在用粤语</span></li></ul><p class="stat">22.28°N · 114.14°E · 明德格物</p>`
    : `<img class="crest" src="assets/crest-hku.svg" alt="University of Hong Kong crest"><h2>The University of Hong Kong</h2><p class="sub">Visiting Exchange Student, one-year programme<br>Sep 2025 – Jun 2026 · Pok Fu Lam, Hong Kong</p><ul class="list"><li><span>A full academic year abroad as part of my Edinburgh degree</span></li><li><span>Interned in <b>financial planning</b> at China Life Insurance (Overseas)</span></li><li><span>Passed <b>IIQE Papers I and III</b>, Hong Kong's insurance qualification exams</span></li><li><span>Used my Cantonese every day, at work and on campus</span></li></ul><p class="stat">22.28°N · 114.14°E · Sapientia et Virtus</p>`],
  orbit: () => [zh() ? 'Skill Orbit · 2025 年至今' : 'Skill Orbit · 2025 – present',
    `<h2>${zh() ? '一个能把问题分派给合适模型的知识库' : 'A knowledge base that routes your question to the right models'}</h2>
     <p>${zh() ? '我独立开发的网页应用。它把 AI 新闻、模型发布和工具整理成可搜索的知识库；聊天功能会把一个请求拆成有序的步骤，每一步交给不同的模型，最后整合成一个回答。目前是可运行的原型。试试这个路由思路：' : "A web app I build on my own. It indexes AI news, model releases and tooling into a searchable knowledge base, and its chat breaks a request into ordered steps, sends each step to a different model and assembles one answer. It's a working prototype. Try the routing idea:"}</p>
     <form class="route" id="routeForm"><label class="sr" for="routeIn">${L(T.routeLabel)}</label><input id="routeIn" value="${esc(L(T.routeDefault))}" maxlength="160"><button class="btn ink">${L(T.routeBtn)}</button></form>
     <div class="pipe" id="pipe"></div><p class="fine">${L(T.routeNote)}</p>`],
  wechat: () => [zh() ? '微信 AI 服务 · 2024 – 2025' : 'WeChat AI service · 2024 – 2025',
    `<h2>${zh() ? '一个我真实运营了一年的聊天服务' : 'A chat service I ran live for a year'}</h2><p>${zh() ? '为微信公众号上的对话式 AI 负责提示词设计、内容发布和审核。只提供一般性的情绪陪伴聊天，不涉及任何医疗功能。' : 'Prompt design, content publishing and moderation for a conversational AI on a WeChat Official Account. General wellbeing conversation only, with no clinical function.'}</p><p class="stat">${zh() ? '2024 年 10 月 – 2025 年 10 月 · 十二个月' : 'Oct 2024 – Oct 2025 · twelve months'}</p>`],
  research: () => [zh() ? '科研探索 · 2026' : 'Research exploration · 2026',
    `<h2>${zh() ? '金融治理中的 LLM 智能体' : 'LLM agents in financial governance'}</h2><p>${zh() ? '在自己电脑上复现 FinGovBench 公开基线和 OpenFinGym 测试套件，看看我的数学能在哪里发挥作用。' : 'Reproducing public FinGovBench baselines and the OpenFinGym test suite on my own machine, to see where my maths can contribute.'}</p>`],
  linkedin: () => [L(T.li), `<h2>zhance-leo-xu</h2><p>${zh() ? '在领英上找到我，或直接发邮件，我会亲自回复。' : 'Find me on LinkedIn, or just email. I reply personally.'}</p><div class="row"><a class="btn ink" href="${LINKEDIN}" target="_blank" rel="noopener">${L(T.openLi)}</a><button class="btn soft" data-copy>${EMAIL}</button></div>`]
};
function panelContent(id) {
  if (SKILLS[id]) return [L(CH[2].k), `<h2>${L(LABEL[id])}</h2>` + skillsHtml(id)];
  if (/^post\d$/.test(id)) return [L(CH[3].k), postHtml(+id[4])];
  if (/^life\d$/.test(id)) { const l = LIFE[+id[4] - 1]; return [L(CH[5].k), `<h2>${L(l.h)}</h2><p>${L(l.p)}</p><p class="stat">${L(l.s)}</p>`]; }
  return PANELS[id] ? PANELS[id]() : null;
}
function openPanel(id) {
  const c = panelContent(id); if (!c) return;
  panelId = id; $('#panelK').textContent = c[0]; $('#panelB').innerHTML = c[1]; $('#panelB').scrollTop = 0;
  $('#twin').classList.remove('open'); $('#panel').classList.add('open'); document.body.classList.add('drawer-open'); syncShift();
  if (id === 'orbit') { renderRoute(); }
}
function closeDrawers() { panelId = null; $('#panel').classList.remove('open'); $('#twin').classList.remove('open'); document.body.classList.remove('drawer-open'); syncShift(); }
function renderRoute() {
  const pipe = $('#pipe'); if (!pipe) return; pipe.innerHTML = '';
  heuristicRoute($('#routeIn').value.trim() || L(T.routeDefault)).forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'node'; d.style.animationDelay = i * 0.12 + 's';
    d.innerHTML = `<span class="n">${i + 1}</span><b>${esc(s.step)}</b><small>${esc(s.why)}</small><span class="who ${s.model === 'assembler' ? 'fin' : ''}">${esc(s.role)}</span>`;
    pipe.appendChild(d);
  });
  world?.react('orbit');
}

/* ---------- the AI twin ---------- */
let typing = 0;
function openTwin(q) {
  $('#panel').classList.remove('open'); panelId = null; $('#twin').classList.add('open'); document.body.classList.add('drawer-open'); syncShift();
  if (!$('#log').children.length) greet();
  if (q) ask(q); else if (wide()) setTimeout(() => $('#askIn').focus(), 400);
}
function bubble(cls, text) { const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = text; $('#log').appendChild(d); scrollLog(); return d; }
function scrollLog() { const b = $('#twin .body'); b.scrollTop = b.scrollHeight; }
function chips(list) { const w = document.createElement('div'); w.className = 'after'; list.forEach(([label, attrs]) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = label; Object.assign(b.dataset, attrs); w.appendChild(b); }); $('#log').appendChild(w); scrollLog(); }
function greet() { bubble('ai', offline(zh() ? '你好' : 'hello').text); chips(L(QCLOUD).map(q => [q, { ask: q }])); }
function ask(q) {
  q = q.trim(); if (!q) return;
  clearInterval(typing); bubble('me', q);
  const r = offline(q), el = bubble('ai', ''); let i = 0;
  world?.react('twin');
  typing = setInterval(() => {
    i = Math.min(r.text.length, i + 3); el.textContent = r.text.slice(0, i); scrollLog();
    if (i >= r.text.length) {
      clearInterval(typing);
      const list = []; if (r.go && GO[r.go] !== undefined && GO[r.go] !== station) list.push([`${L(T.takeMe)} → ${L(CH[GO[r.go]].nav)}`, { go: GO[r.go] }]);
      r.rel.forEach(id => { if (REL_Q[id]) list.push([REL_Q[id][r.zh ? 1 : 0], { ask: REL_Q[id][r.zh ? 1 : 0] }]); });
      if (list.length) chips(list);
    }
  }, 16);
}

/* ---------- static text, language, theme ---------- */
function applyStatic() {
  document.documentElement.lang = zh() ? 'zh-Hans' : 'en';
  $('#nav').innerHTML = CH.map((c, i) => `<button data-go="${i}">${L(c.nav)}</button>`).join('') + `<button data-twin>${zh() ? 'AI 分身' : 'AI twin'}</button>`;
  $('#langBtn').textContent = zh() ? 'EN' : '中文';
  $('#twName').textContent = L(T.twName); $('#twMode').textContent = L(T.twMode); $('#askIn').placeholder = L(T.twPh); $('#askBtn').textContent = L(T.send); $('#twFine').textContent = L(T.twFine);
  syncMode(); renderCard();
  if (panelId) openPanel(panelId);
}
function syncMode() { const s = !!world?.sailing; $('#sailTxt').textContent = L(s ? T.tour : T.sail); $('#sailBtn').classList.toggle('on', s); $('#sailBtn').setAttribute('aria-pressed', s); $('#hint').innerHTML = L(s ? T.hintSail : T.hintTour); }
function setNight(v, instant) {
  night = v; store.set('theme', v ? 'night' : 'day'); document.documentElement.dataset.theme = v ? 'night' : 'day';
  $('#themeIcon').setAttribute('d', v ? 'M12 4V2M12 22v-2M4 12H2M22 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z' : 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z');
  document.querySelector('meta[name=theme-color]').content = v ? '#080a14' : '#f4f3f1';
  world?.setNight(v, instant);
}

/* ---------- labels pinned to the world, and the map ---------- */
const spots = [];
function buildLabels() {
  const box = $('#labels'); box.innerHTML = ''; spots.length = 0;
  world.anchors.forEach(a => {
    if (a.kind === 'pick') return;
    const el = document.createElement(a.kind === 'tag' ? 'span' : 'button');
    el.className = a.kind === 'tag' ? 'tag' + (a.id === 'km' ? ' big' : '') : 'spot'; el.dataset.id = a.id;
    box.appendChild(el); spots.push({ a, el, w: 0 });
  });
  labelText();
}
function labelText() {
  spots.forEach(s => {
    const id = s.a.id; let html = LABEL[id] ? L(LABEL[id]) : id;
    if (/^post\d$/.test(id)) { const d = zh() ? POSTS[+id[4]].zh : POSTS[+id[4]].en; html = `${esc(d.city)} <small>${POSTS[+id[4]].now ? L(T.now) : d.when.match(/20\d\d/)[0]}</small>`; }
    s.el.innerHTML = s.a.kind === 'tag' ? html : `<i></i><span>${html}</span>`; s.w = 0;
  });
}
function placeLabels(p) {
  const { W, H } = world.size();
  for (const s of spots) {
    const k = p < 0 ? 0 : Math.max(0, 1 - Math.abs(p - s.a.station) * 2.6);
    if (k <= 0.02) { if (s.el.style.visibility !== 'hidden') s.el.style.visibility = 'hidden'; continue; }
    const q = world.project(s.a);
    if (!q.front || q.x < -80 || q.x > W + 80 || q.y < 0 || q.y > H + 60) { s.el.style.visibility = 'hidden'; continue; }
    s.el.style.visibility = 'visible'; s.el.style.opacity = k.toFixed(2);
    s.el.style.transform = s.a.kind === 'tag' ? `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-150%)` : `translate(${q.x.toFixed(1)}px,${(q.y - 16).toFixed(1)}px) translate(-50%,-100%)`;
    s.el.style.pointerEvents = k > 0.6 && s.a.kind !== 'tag' ? 'auto' : 'none';
  }
}
let mapFn = null;
function buildMap() {
  const d = world.mapData(), xs = d.stations.map(s => s.x), zs = d.stations.map(s => s.z);
  const x0 = Math.min(...xs) - 34, x1 = Math.max(...xs) + 34, z0 = Math.min(...zs) - 34, z1 = Math.max(...zs) + 34, k = 150 / Math.max(x1 - x0, z1 - z0);
  const X = x => ((x - x0) * k + (150 - (x1 - x0) * k) / 2).toFixed(1), Z = z => ((z - z0) * k + (150 - (z1 - z0) * k) / 2).toFixed(1);
  $('#mapSvg').innerHTML = `<polyline class="path" points="${d.stations.map(s => X(s.x) + ',' + Z(s.z)).join(' ')}"/>` +
    d.stations.map((s, i) => `<circle class="isl" data-map="${i}" cx="${X(s.x)}" cy="${Z(s.z)}" r="${i === 1 || i === 3 ? 8 : 6.5}"><title>${L(CH[i].nav)}</title></circle>`).join('') +
    `<path class="boat" id="mapBoat" d="M0-6L4 5L0 3L-4 5Z"/>`;
  const boat = $('#mapBoat');
  mapFn = () => { const m = world.mapData().boat; boat.style.display = m.on ? '' : 'none'; if (m.on) boat.setAttribute('transform', `translate(${X(m.x)},${Z(m.z)}) rotate(${(180 - m.h * 180 / Math.PI).toFixed(0)})`); };
}

/* ---------- picking things in the world ---------- */
const rolls = [];
function onPick(id) {
  if (id === 'lamp') { setNight(!night); toast(L(night ? T.night : T.day)); return; }
  if (id === 'twin') return openTwin();
  if (id === 'email') return copyEmail();
  openPanel(id);
}
function copyEmail() { (navigator.clipboard ? navigator.clipboard.writeText(EMAIL) : Promise.reject()).then(() => toast(L(T.copied)), () => toast(EMAIL)); }

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-twin],[data-sail],[data-sailto],[data-ask],[data-open],[data-copy],[data-close],[data-map],.spot');
  if (!t) return;
  const d = t.dataset;
  if (t.classList.contains('spot')) { world.react(d.id); onPick(d.id); }
  else if (d.go !== undefined) { world?.goTo(+d.go); if (!wide()) closeDrawers(); }
  else if (d.map !== undefined) { world.sailing ? world.sailTo(+d.map) : world.goTo(+d.map); }
  else if (d.sailto !== undefined) world.sailTo(+d.sailto);
  else if (d.twin !== undefined) openTwin();
  else if (d.sail !== undefined) world?.setMode('sail');
  else if (d.ask !== undefined) openTwin(d.ask);
  else if (d.open !== undefined) { world?.react(d.open); openPanel(d.open); }
  else if (d.copy !== undefined) copyEmail();
  else if (d.close !== undefined) closeDrawers();
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'askForm') { const v = $('#askIn').value; $('#askIn').value = ''; ask(v); }
  if (e.target.id === 'routeForm') renderRoute();
});
$('#home').onclick = () => world?.goTo(0);
$('#twClear').onclick = () => { clearInterval(typing); $('#log').innerHTML = ''; greet(); };
$('#langBtn').onclick = () => { state.lang = zh() ? 'en' : 'zh'; store.set('lang', state.lang); applyStatic(); if (world) { labelText(); buildMap(); renderCard(); } $('#log').innerHTML = ''; if ($('#twin').classList.contains('open')) greet(); toast(L(T.langToast)); };
$('#themeBtn').onclick = () => setNight(!night);
$('#sailBtn').onclick = () => world?.setMode(world.sailing ? 'tour' : 'sail');

function bindWorld() {
  const cv = $('#gl'); let down = null, moved = false, hoverAt = 0;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }; moved = false; cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); });
  cv.addEventListener('pointermove', e => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; cv.classList.add('drag'); $('#hint').classList.add('off'); }
      if (down.touch && !world.sailing && Math.abs(dy) > Math.abs(dx) * 1.2) world.scrollBy(-dy * 3.2); else world.look(dx, dy);
      down.x = e.clientX; down.y = e.clientY; return;
    }
    world.pointer(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1);
    const now = performance.now(); if (now - hoverAt < 60) return; hoverAt = now;
    const id = world.hover(e.clientX, e.clientY);
    if (id !== hot) { hot = id; cv.classList.toggle('hot', !!id); spots.forEach(s => s.el.classList.toggle('hot', s.a.id === id)); }
  });
  const up = e => { if (!down) return; cv.classList.remove('drag'); if (!moved) { const id = world.tap(e.clientX, e.clientY); if (id) onPick(id); } down = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { down = null; cv.classList.remove('drag'); });
  window.addEventListener('wheel', e => { if (e.target.closest('.drawer')) return; e.preventDefault(); world.scrollBy(e.deltaY * (e.deltaMode === 1 ? 32 : 1)); $('#hint').classList.add('off'); }, { passive: false });
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  window.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'Escape') { e.target.blur(); closeDrawers(); } return; }
    if (e.key === 'Escape') return closeDrawers();
    if (e.code === 'KeyB') return world.setMode(world.sailing ? 'tour' : 'sail');
    if (e.code === 'KeyN') return setNight(!night);
    if (world.sailing) { if (KEYS[e.code]) { world.key(KEYS[e.code], true); e.preventDefault(); $('#hint').classList.add('off'); } return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown', 'Space'].includes(e.code)) { world.next(); e.preventDefault(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.code)) { world.prev(); e.preventDefault(); }
    else if (/^Digit[1-7]$/.test(e.code)) world.goTo(+e.code[5] - 1);
    else if (e.code === 'Home') world.goTo(0); else if (e.code === 'End') world.goTo(6);
  });
  window.addEventListener('keyup', e => { if (KEYS[e.code]) world.key(KEYS[e.code], false); });
  window.addEventListener('blur', () => ['up', 'down', 'left', 'right'].forEach(k => world.key(k, false)));
  window.addEventListener('resize', syncShift);
}

/* ---------- start ---------- */
applyStatic(); setNight(night, true);
const startAt = Math.max(0, CH.findIndex(c => '#' + c.id === location.hash));
station = startAt; renderCard();
try {
  const { createWorld } = await import('./world.js');
  world = createWorld($('#gl'));
  world.setNight(night, true); world.goTo(startAt, true);
  buildLabels(); buildMap(); bindWorld(); syncShift(); syncMode();
  world.on('station', st => { station = st; renderCard(); });
  world.on('frame', p => { placeLabels(p); mapFn(); });
  world.on('mode', () => { syncMode(); syncShift(); closeDrawers(); });
  world.on('lamp', () => {});
  world.on('roll', v => { rolls.push(v); const m = (rolls.reduce((a, b) => a + b, 0) / rolls.length).toFixed(2); toast(`${L(T.rolled)}<b>${v}</b><small>${T.mean(rolls.length, m)}</small>`); });
  $('#gl').addEventListener('world-ready', () => document.body.classList.add('ready'), { once: true });
  setTimeout(() => document.body.classList.add('ready'), 4000);
  setTimeout(() => $('#hint').classList.add('off'), 14000);
} catch (err) {
  console.error(err);
  document.body.classList.add('nogl', 'ready');
  // without WebGL the chapters still work: every label becomes a plain button
  const ids = [['twin'], ['ed', 'hku'], ['quant', 'ai', 'biz', 'people'], ['post0', 'post1', 'post2', 'post3'], ['orbit', 'wechat', 'research'], ['life1', 'life2', 'life3', 'life4'], ['email', 'linkedin']];
  const fake = { sailing: false, goTo(i) { station = Math.max(0, Math.min(6, i)); renderCard(); draw(); }, next() { this.goTo(station + 1); }, prev() { this.goTo(station - 1); }, react() {}, setNight() {}, setShift() {}, setMode() {}, sailTo(i) { this.goTo(i); } };
  const draw = () => { $('#labels').innerHTML = ids[station].map(id => `<button class="spot" data-id="${id}"><i></i><span>${/^post/.test(id) ? esc((zh() ? POSTS[+id[4]].zh : POSTS[+id[4]].en).city) : L(LABEL[id])}</span></button>`).join(''); };
  world = fake; draw(); toast(L(T.nogl));
  window.addEventListener('keydown', e => { if (e.key === 'ArrowRight') fake.next(); if (e.key === 'ArrowLeft') fake.prev(); });
}
