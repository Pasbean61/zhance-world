// Content and AI-twin knowledge base, carried over from the original site.
export const state = { lang: 'en' };
const SKILLS = {
  quant: [
    { l: "core", en: ["Probability & stochastic modelling", "The core of my degree, taken to honours level with a 70+ cumulative average.", "University of Edinburgh"],
      zh: ["概率与随机过程建模", "我专业的核心，学到荣誉学位层次，累计均分 70+。", "爱丁堡大学"] },
    { l: "core", en: ["Statistics & econometrics", "Statistical analysis and econometrics coursework, worked in R and Python.", "University of Edinburgh"],
      zh: ["统计与计量经济学", "统计分析与计量经济学课程，用 R 和 Python 完成。", "爱丁堡大学"] },
    { l: "applied", en: ["Optimisation", "Formulating objectives and constraints in coursework, and ordering sub-tasks in Skill Orbit's router.", "Edinburgh · Skill Orbit"],
      zh: ["最优化", "在课程中建立目标函数和约束；在 Skill Orbit 的路由中安排子任务的先后顺序。", "爱丁堡 · Skill Orbit"] },
    { l: "applied", en: ["Python, R & Java", "Python is my main language, including Skill Orbit's backend. R for statistics, Java for programming courses.", "Edinburgh · Skill Orbit"],
      zh: ["Python、R 与 Java", "Python 是我的主力语言，Skill Orbit 的后端也是用它写的；R 用于统计，Java 来自编程课程。", "爱丁堡 · Skill Orbit"] }
  ],
  ai: [
    { l: "core", en: ["LLM agent orchestration", "Skill Orbit decomposes a request into ordered steps, dispatches each to a different model and assembles one response.", "Skill Orbit · Elihome"],
      zh: ["LLM 智能体编排", "Skill Orbit 把一个请求拆成有序的步骤，分派给不同的模型，再整合成一个回答。", "Skill Orbit · Elihome"] },
    { l: "core", en: ["RAG & knowledge bases", "Skill Orbit indexes AI news, model releases and tooling into a searchable knowledge base.", "Skill Orbit"],
      zh: ["RAG 与知识库", "Skill Orbit 把 AI 新闻、模型发布和工具整理成可搜索的知识库。", "Skill Orbit"] },
    { l: "core", en: ["Prompt design & conversational AI", "Designed the prompts for, and ran, a live conversational AI service on WeChat for twelve months.", "WeChat AI service"],
      zh: ["提示词设计与对话式 AI", "为微信上的对话式 AI 服务设计提示词，并真实运营了十二个月。", "微信 AI 服务"] },
    { l: "exploring", en: ["Computer-use agents", "Part of my hands-on AI tooling practice, alongside the orbit project.", "Personal practice"],
      zh: ["Computer-use 智能体", "我动手实践 AI 工具的一部分，与 Skill Orbit 并行探索。", "个人实践"] }
  ],
  biz: [
    { l: "core", en: ["AI opportunity assessment", "Mapping a global kitchenware group's processes from demand to after-sales, and judging feasibility (data readiness, suppliers, integration) to produce three ranked opportunities and a costed proof of concept.", "Elihome LLC"],
      zh: ["AI 机会评估", "梳理一家全球厨具集团从需求到售后的流程，从数据准备度、供应商和集成成本评估可行性，产出三个排好优先级的机会和一份带成本测算的概念验证方案。", "Elihome LLC"] },
    { l: "applied", en: ["Corporate finance & financial products", "Corporate finance coursework, plus needs-analysis case studies comparing protection, savings and retirement products. Passed IIQE Papers I and III.", "Edinburgh · China Life"],
      zh: ["公司金融与金融产品", "公司金融课程；为样本客户做需求分析案例，比较保障、储蓄和退休类产品；考过 IIQE 卷一和卷三。", "爱丁堡 · 中国人寿"] },
    { l: "applied", en: ["Excel modelling", "Spreadsheet models for finance coursework and for laying out product comparisons.", "Edinburgh · China Life"],
      zh: ["Excel 建模", "为金融课程和产品对比搭建表格模型。", "爱丁堡 · 中国人寿"] },
    { l: "core", en: ["Process mapping & interviews", "Desk research and structured interviews to understand how a business actually runs before proposing AI.", "Elihome LLC"],
      zh: ["流程梳理与访谈", "在提出 AI 方案之前，先用案头研究和结构化访谈弄清企业真实的运作方式。", "Elihome LLC"] }
  ],
  people: [
    { l: "core", en: ["Client advisory", "Advised applicants to US master's programmes, wrote a plan for each student and supported a cohort through to offers.", "Beijing Keqing Education"],
      zh: ["客户咨询", "为申请美国硕士的学生提供建议，为每位学生写申请规划，陪一整批学生拿到录取。", "北京科青教育"] },
    { l: "core", en: ["Teaching & explaining", "Tutored secondary-school pupils in maths for a full year and designed the puzzle and logic exercises used in sessions.", "UoE Outreach Team"],
      zh: ["教学与讲解", "为中学生做了一整年数学辅导，并设计课上使用的谜题和逻辑练习。", "爱丁堡大学 Outreach 团队"] },
    { l: "core", en: ["Three working languages", "Mandarin (native), English (fluent), Cantonese (fluent). I've studied and worked in all three.", "Beijing · Edinburgh · Hong Kong"],
      zh: ["三种工作语言", "普通话（母语）、英语（流利）、粤语（流利），三种语言环境里都学习和工作过。", "北京 · 爱丁堡 · 香港"] },
    { l: "applied", en: ["Running a live service", "Content publishing and moderation for real users over twelve months.", "WeChat AI service"],
      zh: ["运营线上服务", "为真实用户负责内容发布和审核，持续十二个月。", "微信 AI 服务"] }
  ]
};
const LEVEL = { core: ["core", "核心"], applied: ["applied", "实践"], exploring: ["exploring", "探索中"] };
const POSTS = [
  { en: { city: "Beijing", when: "Jun – Aug 2024", role: "Graduate Admissions Consultant (Intern)", org: "Beijing Keqing Education", body: "Advised undergraduates applying to US master's programmes on programme selection and dissertation topics, using LLM tools to match profiles against entry requirements. Wrote a plan for each student and supported a cohort through to offers.", tags: ["advisory", "LLM tools"] },
    zh: { city: "北京", when: "2024 年 6 – 8 月", role: "研究生申请顾问（实习）", org: "北京科青教育", body: "为申请美国硕士项目的本科生提供选校和论文选题建议，用 LLM 工具把学生背景与录取要求做匹配。为每位学生写申请规划，并陪一整批学生拿到录取。", tags: ["升学咨询", "LLM 工具"] } },
  { en: { city: "Edinburgh", when: "Sep 2024 – Apr 2025", role: "Student Mathematics Tutor", org: "University of Edinburgh Outreach Team", body: "Tutored secondary-school pupils in mathematics for a full academic year, and designed the puzzle and logic exercises used in the sessions.", tags: ["teaching", "puzzle design"] },
    zh: { city: "爱丁堡", when: "2024 年 9 月 – 2025 年 4 月", role: "学生数学辅导员", org: "爱丁堡大学 Outreach 团队", body: "为中学生做了一整个学年的数学辅导，并设计课上使用的谜题和逻辑练习。", tags: ["教学", "谜题设计"] } },
  { en: { city: "Hong Kong", when: "Mar – Jun 2026", role: "Intern, Financial Planning", org: "China Life Insurance (Overseas) Co., Ltd.", body: "Completed the firm's three-month training programme and prepared needs-analysis case studies on sample client profiles, comparing protection, savings and retirement products for supervising advisers. Passed IIQE Papers I and III.", tags: ["IIQE I & III", "financial planning"] },
    zh: { city: "香港", when: "2026 年 3 – 6 月", role: "财务规划实习生", org: "中国人寿保险（海外）股份有限公司", body: "完成公司三个月的培训项目，针对样本客户画像做需求分析案例，比较保障、储蓄和退休类产品，交由资深顾问审阅。考过 IIQE 卷一和卷三。", tags: ["IIQE 卷一及卷三", "财务规划"] } },
  { now: true,
    en: { city: "Milan", when: "Oct 2026 – Jan 2027", role: "AI Engineer (part-time, remote)", org: "Elihome LLC · AI Opportunity Assessment", body: "A twelve-week assessment of where AI can create measurable value in a global kitchenware group. I map processes from demand to after-sales support and evaluate technical feasibility, to feed three ranked opportunities and a costed proof-of-concept plan.", tags: ["AI strategy", "feasibility"] },
    zh: { city: "米兰", when: "2026 年 10 月 – 2027 年 1 月", role: "AI 工程师（兼职 · 远程）", org: "Elihome LLC · AI 机会评估项目", body: "为期十二周，评估 AI 能在一家全球厨具集团的哪些环节创造可量化的价值。我梳理从需求到售后支持的流程、评估技术可行性，最终产出三个排好优先级的机会和一份带成本测算的概念验证方案。", tags: ["AI 战略", "可行性评估"] } }
];
const EMAIL = "s2494566@ed.ac.uk";
const KB = [
  { id: "greet", go: null, w: 0.6,
    k: ["hello", "hi ", "hey", "good morning", "你好", "您好", "哈喽", "嗨", "在吗"],
    en: "Hi! I'm Zhance's AI twin. Ask me anything about my studies, skills, work, projects or plans, in English or Chinese.",
    zh: "你好！我是 Zhance 的 AI 分身。关于我的学历、技能、经历、项目和规划，都可以问我，中文英文都行。",
    rel: ["intro", "edu", "goals"] },
  { id: "intro", go: "campuses",
    k: ["who are you", "about you", "about yourself", "introduce", "introduction", "summary", "30-second", "pitch", "tell me about you", "background", "介绍", "你是谁", "自我介绍", "简单介绍", "了解你", "关于你"],
    en: "I'm Zhance Xu (Leo), a final-year BSc Mathematics and Business student at the University of Edinburgh, on track for a First. I spent 2025–26 on exchange at the University of Hong Kong, where I also interned in financial planning at China Life. I build LLM tools like Skill Orbit, and I'm currently a part-time AI Engineer at Elihome, assessing where AI creates measurable value for a global kitchenware group.",
    zh: "我是 Zhance Xu，英文名 Leo，爱丁堡大学数学与商科（BSc Hons）大四在读，目前成绩在一等学位的轨道上。2025–26 年在香港大学交换一年，期间在中国人寿（海外）做财务规划实习。课余我自己开发 AI 工具，比如 Skill Orbit；现在在意大利 Elihome 公司兼职做 AI 工程师，评估 AI 能为一家全球厨具集团创造哪些可量化的价值。",
    rel: ["strength", "now", "goals"] },
  { id: "name", go: null,
    k: ["leo", "your name", "call you", "pronounce", "名字", "怎么称呼", "英文名"],
    en: "My name is Zhance Xu. Friends and colleagues often call me Leo, so either works.",
    zh: "我叫 Zhance Xu，英文名 Leo，叫哪个都可以。",
    rel: ["intro"] },
  { id: "edu", go: "campuses",
    k: ["education", "study", "studies", "university", "school", "degree", "academic", "学历", "学校", "教育", "大学", "读书", "专业", "本科"],
    en: "I study BSc (Hons) Mathematics and Business at the University of Edinburgh (Sep 2023 – Jun 2027, expected). I also spent a full year as a visiting exchange student at the University of Hong Kong (Sep 2025 – Jun 2026). My cumulative average is above 70, so I'm on track for First Class Honours, and I scored 332/340 on the GRE.",
    zh: "我在爱丁堡大学读数学与商科荣誉学士（2023 年 9 月入学，预计 2027 年 6 月毕业），并在 2025 年 9 月到 2026 年 6 月作为交换生在香港大学学习了一整年。前三年累计平均分 70 以上，目前在一等荣誉学位（First Class）的轨道上；GRE 332/340。",
    rel: ["grades", "courses", "hku"] },
  { id: "grades", go: "campuses",
    k: ["grade", "grades", "gpa", "first class", "average", "classification", "marks", "成绩", "绩点", "一等", "均分", "分数"],
    en: "My cumulative average over the first three years at Edinburgh is above 70, which puts me on track for First Class Honours. On the GRE I scored 332/340, with 4.5 in Analytical Writing.",
    zh: "我在爱丁堡前三年的累计平均分在 70 以上，目前在一等荣誉学位（First Class Honours）的轨道上。GRE 总分 332/340，写作 4.5。",
    rel: ["courses", "exams"] },
  { id: "courses", go: "campuses",
    k: ["course", "courses", "module", "modules", "coursework", "curriculum", "learn at", "课程", "学了什么", "学什么", "科目"],
    en: "My quantitative coursework covers probability, statistics, stochastic modelling, optimisation, econometrics and corporate finance. The Business side adds how organisations actually make decisions.",
    zh: "我的量化课程包括概率论、统计、随机过程建模、最优化、计量经济学和公司金融；商科部分则让我理解企业真实的决策方式。",
    rel: ["whymath", "tech"] },
  { id: "hku", go: "campuses",
    k: ["hku", "hong kong", "exchange", "港大", "香港大学", "香港", "交换"],
    en: "I was a visiting exchange student at the University of Hong Kong from September 2025 to June 2026, a one-year programme within my Edinburgh degree. During that year I interned in financial planning at China Life Insurance (Overseas) and passed IIQE Papers I and III. My fluent Cantonese helped a lot, both at work and on campus.",
    zh: "2025 年 9 月到 2026 年 6 月，我在香港大学做了一年交换生，这是爱丁堡学位的一部分。那一年我还在中国人寿（海外）做了财务规划实习，考过了香港保险中介资格考试 IIQE 卷一和卷三。粤语流利让我在工作和校园里都很顺利。",
    rel: ["chinalife", "lang"] },
  { id: "whymath", go: "skills",
    k: ["why math", "why maths", "why mathematics", "maths and business", "mathematics and business", "why business", "why did you choose", "为什么选", "为什么学", "为什么读"],
    en: "Maths gives me the tools to reason about uncertainty: probability, stochastic models, optimisation. Business tells me which problems are worth solving. I like work where the two meet, such as deciding which AI use cases are actually worth building, and proving they'll pay off.",
    zh: "数学给了我处理不确定性的工具，比如概率、随机模型和最优化；商科告诉我哪些问题值得解决。我最喜欢两者交汇的工作，比如判断哪些 AI 应用真正值得做，并用数据证明它能带来回报。",
    rel: ["strength", "now"] },
  { id: "strength", go: "skills",
    k: ["strongest", "best skill", "superpower", "good at", "strength", "strengths", "why should we hire", "why hire", "stand out", "unique", "what makes you different", "different", "good fit", "fit for", "适合", "胜任", "竞争力", "擅长", "优势", "强项", "长处", "为什么选你", "为什么招", "亮点", "特长"],
    en: "My edge is combining rigorous quantitative training with hands-on AI building and business sense:\n- Probability, statistics and stochastic modelling are the core of my degree (70+ average).\n- I've built LLM orchestration and a RAG knowledge base myself (Skill Orbit), and ran a live AI service for a year.\n- I translate both into business value, which is exactly my current role at Elihome.\n- I work in Mandarin, English and Cantonese.",
    zh: "我的优势是把扎实的量化训练、动手做 AI 的能力和商业判断结合在一起：\n- 概率、统计、随机建模是我专业的核心（均分 70+）。\n- 我自己搭建过多模型任务编排和 RAG 知识库（Skill Orbit），还独立运营过一年线上 AI 服务。\n- 我能把技术翻译成商业价值，这正是我现在在 Elihome 做的事。\n- 中文、英文、粤语都能工作。",
    rel: ["ai", "now", "goals"] },
  { id: "skills", go: "skills",
    k: ["skills", "skill set", "what can you do", "abilities", "技能", "能力", "会什么", "会哪些"],
    en: "In four groups:\n- Quantitative: probability, stochastic modelling, statistics, econometrics, optimisation.\n- AI building: LLM agent orchestration, RAG knowledge bases, prompt design, computer-use agents.\n- Business: AI opportunity assessment, process mapping and interviews, corporate finance, Excel modelling.\n- People: client advisory, teaching, three working languages.",
    zh: "可以分成四类：\n- 量化：概率、随机建模、统计、计量经济学、最优化。\n- AI 开发：LLM 智能体编排、RAG 知识库、提示词设计、computer-use 智能体。\n- 商业：AI 机会评估、流程梳理与访谈、公司金融、Excel 建模。\n- 沟通：客户咨询、教学讲解、三种工作语言。",
    rel: ["tech", "strength"] },
  { id: "tech", go: "skills",
    k: ["python", "programming", "coding", "code", "tech stack", "java", " r ", "sql", "excel", "tools", "language do you", "编程", "代码", "技术栈", "编程语言", "技术"],
    en: "Python is my main language, including Skill Orbit's backend. I also use R for statistics and Java from programming courses, plus Excel modelling. On the AI side I work with LLM agent orchestration, RAG knowledge bases, prompt design and computer-use agents.",
    zh: "Python 是我的主力语言，Skill Orbit 的后端就是用 Python 写的；统计分析用 R，课程里也用 Java，另外会 Excel 建模。AI 方面主要是 LLM 智能体编排、RAG 知识库、提示词设计和 computer-use 智能体。",
    rel: ["ai", "orbit"] },
  { id: "ai", go: "build",
    k: ["ai", "llm", "llms", "agent", "agents", "rag", "prompt", "machine learning", "gpt", "claude", "artificial intelligence", "人工智能", "大模型", "智能体", "提示词", "模型"],
    en: "AI is where I spend most of my building time:\n- Skill Orbit: multi-model task routing plus a RAG knowledge base of AI news and tools.\n- A conversational AI service on WeChat that I ran live for a year.\n- At Elihome I assess real enterprise AI opportunities: data readiness, suppliers and integration effort.\n- I've also reproduced FinGovBench baselines to study LLM agents in finance.",
    zh: "AI 是我花时间最多的方向：\n- Skill Orbit：多模型任务路由 + AI 资讯和工具的 RAG 知识库。\n- 在微信公众号上独立运营了一年的对话式 AI 服务。\n- 在 Elihome 评估真实企业的 AI 机会，包括数据准备度、供应商方案和集成成本。\n- 还在本地复现了 FinGovBench 基线，研究金融场景下的 LLM 智能体。",
    rel: ["orbit", "wechat", "research"] },
  { id: "now", go: "journey",
    k: ["right now", "currently", "current", "now", "these days", "elihome", "kitchen", "milan", "现在", "目前", "最近", "在做什么", "厨具", "米兰", "正在"],
    en: "Right now I'm a part-time AI Engineer, working remotely for Elihome in Milan (Oct 2026 – Jan 2027). It's a twelve-week AI Opportunity Assessment for a global kitchenware group: I map processes from demand to after-sales support through desk research and structured interviews, then evaluate the feasibility of candidate AI applications (data readiness, supplier offerings, integration effort). The output is three ranked opportunities and a costed proof-of-concept plan. Alongside that I'm finishing my final year at Edinburgh.",
    zh: "我现在远程兼职，在意大利米兰的 Elihome 公司做 AI 工程师（2026 年 10 月到 2027 年 1 月）。这是一个为期十二周的 AI 机会评估项目，对象是一家全球厨具集团：我通过案头研究和结构化访谈，梳理从需求到售后支持的整个流程，再从数据准备度、供应商方案和集成成本三个方面评估候选 AI 应用的可行性，最终产出三个排好优先级的机会和一份带成本测算的概念验证方案。同时我也在完成爱丁堡大四的学业。",
    rel: ["ai", "goals"] },
  { id: "exp", go: "journey",
    k: ["experience", "work experience", "internship", "career so far", "cv", "resume", "worked", "employment", "经历", "实习经历", "工作经历", "履历", "简历", "工作经验", "实习过"],
    en: "In order:\n- Jun – Aug 2024: Graduate Admissions Consultant intern, Beijing Keqing Education (Beijing).\n- Sep 2024 – Apr 2025: Student Mathematics Tutor, University of Edinburgh Outreach Team.\n- Mar – Jun 2026: Financial Planning intern, China Life Insurance (Overseas), Hong Kong. Passed IIQE I and III.\n- Oct 2026 – Jan 2027: AI Engineer (part-time, remote), Elihome LLC, Milan, on an AI opportunity assessment.\nAlongside these I built Skill Orbit and ran a WeChat AI service for a year.",
    zh: "按时间顺序：\n- 2024 年 6–8 月：北京科青教育，研究生申请顾问实习。\n- 2024 年 9 月 – 2025 年 4 月：爱丁堡大学 Outreach 团队，数学辅导。\n- 2026 年 3–6 月：中国人寿（海外）香港，财务规划实习，考过 IIQE 卷一和卷三。\n- 2026 年 10 月 – 2027 年 1 月：米兰 Elihome 公司，远程兼职 AI 工程师，做 AI 机会评估。\n此外我还独立开发了 Skill Orbit，并运营了一年微信 AI 服务。",
    rel: ["now", "chinalife", "orbit"] },
  { id: "chinalife", go: "journey",
    k: ["china life", "insurance", "iiqe", "financial planning", "finance intern", "中国人寿", "保险", "财务规划", "理财"],
    en: "At China Life Insurance (Overseas) in Hong Kong (Mar – Jun 2026) I completed the firm's three-month training programme and prepared needs-analysis case studies on sample client profiles, comparing protection, savings and retirement products for supervising advisers to review. I also passed IIQE Papers I and III.",
    zh: "2026 年 3 月到 6 月，我在香港的中国人寿（海外）做财务规划实习：完成了公司三个月的培训项目，并针对样本客户画像做需求分析案例，比较保障、储蓄和退休类产品，交给资深顾问审阅。期间考过了 IIQE 卷一和卷三。",
    rel: ["hku", "exams"] },
  { id: "keqing", go: "journey",
    k: ["keqing", "admissions", "admission", "admissions consulting", "consultant", "consulting intern", "beijing", "留学", "咨询", "北京", "申请", "科青"],
    en: "In summer 2024 I interned as a Graduate Admissions Consultant at Beijing Keqing Education. I advised undergraduates applying to US master's programmes on programme selection and dissertation topics, used LLM tools to match their profiles against entry requirements, wrote an application plan for each student and supported a cohort through to offers.",
    zh: "2024 年暑假，我在北京科青教育做研究生申请顾问实习：为申请美国硕士的本科生做选校和论文选题建议，用 LLM 工具把学生背景和项目录取要求做匹配，为每位学生写申请规划，并陪一整批学生拿到录取。",
    rel: ["teach", "ai"] },
  { id: "teach", go: "journey",
    k: ["tutor", "tutoring", "teach", "teaching", "outreach", "mentor", "家教", "辅导", "教学", "老师", "助教"],
    en: "For the 2024–25 academic year I was a Student Mathematics Tutor with the University of Edinburgh Outreach Team. I tutored secondary-school pupils and designed the puzzle and logic exercises used in the sessions. Explaining hard ideas simply is a skill I now use everywhere.",
    zh: "2024–25 学年，我在爱丁堡大学 Outreach 团队做数学辅导，给中学生上课，并自己设计课上用的谜题和逻辑练习。把难的东西讲简单，这个能力我现在处处都在用。",
    rel: ["keqing", "strength"] },
  { id: "orbit", go: "build",
    k: ["skill orbit", "orbit", "knowledge base", "router", "routing", "side project", "project", "projects", "项目", "作品", "做过什么"],
    en: "Skill Orbit is a web app I build on my own (2025 – present). It indexes AI news, model releases and tooling into a searchable knowledge base. Its chat interface does task routing: a request is decomposed into ordered steps, each step goes to a different model, and the outputs are assembled into one response. It's a working prototype, not a released product. You can try the routing idea in chapter four.",
    zh: "Skill Orbit 是我独立开发的网页应用（2025 年至今）。它把 AI 新闻、模型发布和工具整理成可搜索的知识库；聊天界面支持任务路由：把一个请求拆成有序的步骤，每一步交给不同的模型处理，最后把结果整合成一个回答。目前是可运行的原型，还没正式发布。第四章可以亲手试试这个路由思路。",
    rel: ["wechat", "ai"] },
  { id: "wechat", go: "build",
    k: ["wechat", "chat service", "chatbot", "official account", "微信", "公众号", "聊天服务"],
    en: "From October 2024 to October 2025 I built and ran a conversational AI service on a WeChat Official Account. I handled prompt design, content publishing and moderation. It offered general wellbeing conversation only, with no clinical function. Running it live for a year taught me a lot about guardrails and real users.",
    zh: "2024 年 10 月到 2025 年 10 月，我在微信公众号上搭建并运营了一个对话式 AI 服务，负责提示词设计、内容发布和审核。它只做一般性的情绪陪伴聊天，不涉及任何医疗或诊断功能。真实运营一年，让我对 AI 的安全边界和真实用户有了很深的体会。",
    rel: ["orbit", "ai"] },
  { id: "research", go: "build",
    k: ["research", "phd", "fingov", "openfingym", "paper", "academic research", "master", "postgraduate", "科研", "研究", "博士", "读博", "论文", "读研"],
    en: "I'm interested in research too. Lately I've been reproducing public FinGovBench baselines and the OpenFinGym test suite on my own machine, to understand how far LLM agents can be trusted with governance decisions in finance. If you have a research opportunity, please email me.",
    zh: "我对科研也很感兴趣。最近在自己电脑上复现 FinGovBench 的公开基线和 OpenFinGym 的测试套件，研究 LLM 智能体在金融治理决策中到底有多可靠。如果你有科研机会，欢迎发邮件给我。",
    rel: ["goals", "ai"] },
  { id: "goals", go: "contact",
    k: ["open to", "open to internship", "open to work", "looking for", "looking for an internship", "hire", "hiring", "job", "role", "roles", "career", "after graduation", "future", "plan", "goal", "opportunity", "opportunities", "recruit", "recruiting", "实习", "工作", "求职", "找工作", "职业", "规划", "毕业后", "未来", "打算", "机会", "目标"],
    en: "I graduate in June 2027 and I'm open to conversations about AI engineering, quantitative and data, strategy, and AI product roles, as well as research opportunities. I'm happiest where maths, business and AI meet. Email me at " + EMAIL + " and tell me about the role; I'll reply personally.",
    zh: "我将在 2027 年 6 月毕业，欢迎交流 AI 工程、量化与数据、战略咨询、AI 产品等方向的岗位，也欢迎科研机会。我最适合数学、商业和 AI 交汇的工作。可以发邮件到 " + EMAIL + " 介绍一下岗位，我会亲自回复。",
    rel: ["avail", "strength", "contact"] },
  { id: "avail", go: "contact",
    k: ["when do you graduate", "graduate", "graduation", "available", "availability", "start date", "when can you start", "什么时候毕业", "毕业", "入职", "何时", "到岗"],
    en: "I expect to graduate in June 2027. My current part-time role at Elihome runs until January 2027. For exact start dates, email me at " + EMAIL + ".",
    zh: "我预计 2027 年 6 月毕业，目前在 Elihome 的兼职到 2027 年 1 月结束。具体的入职时间可以发邮件到 " + EMAIL + " 和我确认。",
    rel: ["goals", "contact"] },
  { id: "lang", go: null,
    k: ["language", "languages", "speak", "mandarin", "cantonese", "chinese", "english", "语言", "粤语", "普通话", "英语", "中文", "广东话"],
    en: "Mandarin is my native language, and I'm fluent in English and Cantonese. I've studied and worked in Beijing, Edinburgh and Hong Kong, and now work remotely with a team in Milan.",
    zh: "普通话是母语，英语和粤语都很流利。我在北京、爱丁堡和香港都学习或工作过，现在还和米兰的团队远程合作。",
    rel: ["hku", "intro"] },
  { id: "exams", go: "campuses",
    k: ["gre", "exam", "exams", "test score", "qualification", "certificate", "考试", "证书", "资格"],
    en: "GRE 332/340 with 4.5 in Analytical Writing, and IIQE Papers I and III (Hong Kong, 2026): Principles and Practice of Insurance, and Long Term Insurance.",
    zh: "GRE 332/340（写作 4.5）；2026 年在香港考过 IIQE 卷一（保险原理及实务）和卷三（长期保险）。",
    rel: ["grades", "chinalife"] },
  { id: "where", go: "contact",
    k: ["where are you", "based", "location", "live", "city", "在哪", "哪里", "城市", "住在"],
    en: "I'm based in Edinburgh, UK, for my final year. I've also lived in Hong Kong and Beijing, and I work remotely with Elihome in Milan.",
    zh: "我大四在英国爱丁堡。之前也在香港和北京生活过，现在远程和米兰的 Elihome 团队合作。",
    rel: ["avail", "contact"] },
  { id: "hobby", go: "life",
    k: ["hobby", "hobbies", "free time", "not working", "for fun", "interests", "outside work", "weekend", "爱好", "兴趣", "业余", "平时", "休闲", "课余"],
    en: "Off the clock:\n- Table tennis. I once modelled Fan Zhendong's ALC blade in OpenSCAD just to understand its geometry.\n- The gym, with structured, phased training plans.\n- Travel, planned like a project, down to day-by-day itineraries.\n- Design: I love quiet, cosmic interfaces with silk-like colour, and I edit video in Final Cut.",
    zh: "业余时间我喜欢：\n- 打乒乓球，还用 OpenSCAD 给樊振东的 ALC 球拍做过参数化建模，就为了搞懂它的结构。\n- 健身，按阶段做有计划的训练。\n- 旅行，像做项目一样规划到每一天。\n- 设计：喜欢安静、有宇宙感、带丝绸色泽的界面；也用 Final Cut 剪视频。",
    rel: ["pingpong", "design"] },
  { id: "pingpong", go: "life",
    k: ["table tennis", "ping pong", "pingpong", "fan zhendong", "乒乓", "樊振东", "球拍"],
    en: "I play table tennis, and I'm a fan of the sport's engineering too: I once built a parametric OpenSCAD model of Fan Zhendong's ALC blade (157 × 150 mm, 5.8 mm thick) just to understand its geometry.",
    zh: "我打乒乓球，也对球拍的设计很感兴趣：曾经用 OpenSCAD 给樊振东的 ALC 底板做过参数化建模（157 × 150 毫米，厚 5.8 毫米），就为了搞懂它的几何结构。",
    rel: ["hobby"] },
  { id: "gym", go: "life",
    k: ["gym", "fitness", "workout", "exercise", "sport", "sports", "健身", "运动", "锻炼"],
    en: "I train at the gym with structured, phased plans: progressive weights, posture work and proper recovery, usually leaving one to three reps in reserve. I treat it like any other project.",
    zh: "我健身是按阶段计划来的：渐进加重、体态改善、安排恢复，每组一般留 1–3 次余力。对我来说这和做项目一样。",
    rel: ["hobby"] },
  { id: "design", go: "life",
    k: ["design", "aesthetic", "this site", "this website", "website", "taste", "设计", "审美", "网站"],
    en: "I care a lot about design: quiet, cosmic, precise interfaces with silk-like colour. This site and the orbit interface in Skill Orbit both come from that taste.",
    zh: "我很在意设计，喜欢安静、有宇宙感、精致、带丝绸色泽的界面。这个网站和 Skill Orbit 的星球轨道界面都来自这种审美。",
    rel: ["orbit", "hobby"] },
  { id: "style", go: null,
    k: ["personality", "work style", "working style", "describe yourself", "character", "team", "teamwork", "how do you work", "性格", "风格", "做事", "团队", "合作"],
    en: "I'm direct, fast and practical. I like to ship something that works, then make it excellent. I care about evidence (it's the mathematician in me) and about presentation (it's the business side). I've worked in teams, with clients and on my own, across three languages.",
    zh: "我做事直接、高效、务实，习惯先做出能跑的版本，再打磨到出色。我看重证据（数学背景带来的习惯），也重视呈现（商科背景带来的意识）。团队合作、面对客户和独立完成项目，我都做过，而且是在三种语言环境里。",
    rel: ["strength", "weak"] },
  { id: "weak", go: null,
    k: ["weakness", "weaknesses", "improve", "gap", "gaps", "lack", "缺点", "不足", "短板", "弱点"],
    en: "Honestly, my professional experience is still early-career: internships, part-time work and my own projects rather than years in one role. I make up for it by shipping real things myself and learning fast. The real me is happy to go deeper on this by email.",
    zh: "坦白说，我的工作经验还处在早期阶段，主要是实习、兼职和自己的项目，没有在一个岗位上做很多年。我的弥补方式是亲手做出真实的东西、快速学习。想深入聊的话，欢迎直接发邮件给我本人。",
    rel: ["strength", "goals"] },
  { id: "contact", go: "contact",
    k: ["contact", "email", "reach", "linkedin", "get in touch", "connect", "联系", "邮箱", "邮件", "领英", "联系方式"],
    en: "Email me at " + EMAIL + " or find me on LinkedIn (linkedin.com/in/zhance-leo-xu-6133b8293). I'm based in Edinburgh, UK, and I reply personally.",
    zh: "可以发邮件到 " + EMAIL + "，或者在领英上找我（linkedin.com/in/zhance-leo-xu-6133b8293）。我在英国爱丁堡，会亲自回复。",
    rel: ["goals"] },
  { id: "twin", go: "ask",
    k: ["are you real", "real person", "human", "are you ai", "are you a bot", "chatbot twin", "how do you work", "twin", "who made you", "真人", "机器人", "分身", "你是ai", "你是 ai"],
    en: "I'm Zhance's AI twin, not Zhance in person. I was built from my CV and this website, and I answer in first person. I won't invent facts; anything I can't answer goes to the real me at " + EMAIL + ".",
    zh: "我是 Zhance 的 AI 分身，不是本人。我的知识来自 Zhance 的简历和这个网站，用第一人称回答。我不会编造信息，答不了的问题请发邮件给本人：" + EMAIL + "。",
    rel: ["intro", "contact"] },
  { id: "private", go: "contact",
    k: ["salary", "pay", "visa", "sponsorship", "phone", "number", "address", "age", "how old", "几岁", "生日", "家庭", "父母", "relationship", "girlfriend", "boyfriend", "薪资", "工资", "签证", "电话", "手机", "地址", "年龄", "多大", "对象", "恋爱"],
    en: "That's something I'd rather answer personally than through an AI twin. Please email me at " + EMAIL + ".",
    zh: "这个问题我更希望亲自回答，不通过 AI 分身。请发邮件到 " + EMAIL + "。",
    rel: ["contact"] },
  { id: "thanks", go: null, w: 0.6,
    k: ["thank", "thanks", "cheers", "great", "谢谢", "感谢", "好的", "明白"],
    en: "You're welcome! Anything else you'd like to know about me?",
    zh: "不客气！还想了解我的哪些方面？",
    rel: ["goals", "hobby"] }
];
const KB_BY_ID = Object.fromEntries(KB.map(e => [e.id, e]));
const REL_Q = {
  greet: ["Introduce yourself", "介绍一下你自己"], intro: ["Give me your 30-second introduction", "介绍一下你自己"], name: ["What should I call you?", "怎么称呼你？"],
  edu: ["What's your education?", "你的学历背景是什么？"], grades: ["How are your grades?", "你的成绩怎么样？"], courses: ["What courses have you taken?", "你学过哪些课程？"],
  hku: ["What did you do at HKU?", "你在港大做了什么？"], whymath: ["Why Maths and Business?", "为什么选数学和商科？"], strength: ["What's your strongest skill?", "你最擅长什么？"],
  skills: ["What skills do you have?", "你有哪些技能？"], tech: ["What's your tech stack?", "你会哪些编程语言？"], ai: ["What's your experience with AI?", "你有哪些 AI 经验？"],
  now: ["What are you working on now?", "你现在在做什么？"], exp: ["Walk me through your experience", "说说你的实习经历"], chinalife: ["What did you do at China Life?", "中国人寿实习做了什么？"], keqing: ["What did you do at Keqing?", "科青教育实习做了什么？"],
  teach: ["Tell me about your tutoring", "说说你的辅导经历"], orbit: ["Tell me about Skill Orbit", "Skill Orbit 是什么？"], wechat: ["What was the WeChat AI service?", "微信 AI 服务是什么？"],
  research: ["Are you interested in research?", "你对科研感兴趣吗？"], goals: ["What are you looking for next?", "你毕业后想做什么？"], avail: ["When do you graduate?", "你什么时候毕业？"],
  lang: ["What languages do you speak?", "你会哪些语言？"], exams: ["What exams have you passed?", "你考过哪些考试？"], where: ["Where are you based?", "你现在在哪里？"],
  hobby: ["What are your hobbies?", "你有什么爱好？"], pingpong: ["Tell me about table tennis", "说说乒乓球"], gym: ["How do you train?", "你怎么健身？"],
  design: ["What's your design taste?", "你的审美是什么样的？"], style: ["How would you describe your working style?", "你的做事风格是怎样的？"], weak: ["What's your weakness?", "你的短板是什么？"],
  contact: ["How do I contact you?", "怎么联系你？"], twin: ["Are you the real Zhance?", "你是真人吗？"], private: ["How do I contact you?", "怎么联系你？"], thanks: ["What are you looking for next?", "你毕业后想做什么？"]
};
const SECTION_NAME = { campuses: ["Education", "教育"], skills: ["Skills", "技能"], journey: ["Experience", "经历"], build: ["Projects", "项目"], ask: ["AI twin", "AI 分身"], life: ["Off-duty", "生活"], contact: ["Contact", "联系"] };

const isZh = (s) => /[㐀-鿿]/.test(s);
function score(entry, q) {
  let sc = 0;
  for (const raw of entry.k) {
    const k = raw.trim();
    const zh = isZh(k);
    if (zh) { if (q.includes(k)) sc += Math.min(3, k.length); continue; }
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(^|[^a-z0-9])" + esc + "(s|es)?($|[^a-z0-9])");
    if (re.test(q)) sc += k.length > 5 ? 3 : k.length > 2 ? 2 : 1;
  }
  return sc * (entry.w || 1);
}
function offline(qRaw) {
  const q = " " + qRaw.toLowerCase().replace(/[?？!！.,，。]/g, " ") + " ";
  const zh = isZh(qRaw) || (state.lang === "zh" && !/[a-z]{3,}/i.test(qRaw));
  const ranked = KB.map(e => ({ e, s: score(e, q) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  if (!ranked.length) {
    return { text: zh
      ? "这个问题超出了我目前掌握的信息。你可以问我的学历、技能、实习经历、项目、职业规划或爱好；其他问题欢迎发邮件给本人：" + EMAIL + "。"
      : "That's outside what I know about myself. Try asking about my studies, skills, experience, projects, plans or hobbies, or email the real me at " + EMAIL + ".",
      go: "contact", rel: ["intro", "goals", "strength"], zh };
  }
  const top = ranked[0];
  const parts = [top.e];
  const multi = /\band\b|&|和|以及|还有|，|,/.test(qRaw);
  if (ranked[1] && multi && ranked[1].s >= top.s * 0.6 && ranked[1].e.id !== "greet" && top.e.id !== "greet") parts.push(ranked[1].e);
  const text = parts.map(e => zh ? e.zh : e.en).join("\n\n");
  const rel = [...new Set(parts.flatMap(e => e.rel))].filter(r => !parts.some(p => p.id === r)).slice(0, 3);
  return { text, go: top.e.go, rel, zh };
}
const ROLE = { research: ["research", "检索"], reasoning: ["reasoning", "推理"], writing: ["writing", "写作"], vision: ["vision", "视觉"], code: ["code", "代码"], assembler: ["assembler", "整合"] };
const ROUTES = {
  deck: [["research", "Gather sources", "Recent material, with citations kept.", "收集资料", "检索最新资料并保留出处"], ["reasoning", "Build the storyline", "One message per slide.", "搭建故事线", "每页只讲一个观点"], ["writing", "Write slides & notes", "Headlines, bullets, speaker notes.", "撰写页面与讲稿", "标题、要点和演讲备注"], ["vision", "Design visuals", "Layouts and chart ideas.", "设计视觉", "版式与图表建议"], ["assembler", "Assemble", "One consistent deck.", "整合", "合成一份风格统一的 PPT"]],
  code: [["reasoning", "Clarify the spec", "Inputs, outputs, edge cases.", "明确需求", "输入、输出和边界情况"], ["research", "Read the docs", "Current API and library docs.", "查阅文档", "最新的 API 与库文档"], ["code", "Write the code", "Implementation plus tests.", "编写代码", "实现功能并附测试"], ["assembler", "Assemble", "Run tests, explain the change.", "整合", "运行测试并说明改动"]],
  write: [["reasoning", "Know the reader", "Who reads it, what they do next.", "了解读者", "谁会读、读完要做什么"], ["writing", "Draft", "First version in the right tone.", "起草", "用合适的语气写初稿"], ["reasoning", "Critique", "Cut filler, check claims.", "审阅", "删掉冗余，核实事实"], ["assembler", "Assemble", "Final copy, ready to send.", "整合", "定稿，可直接发送"]],
  any: [["reasoning", "Decompose", "Split into ordered sub-tasks.", "拆解目标", "拆成有序的子任务"], ["research", "Research", "Facts each sub-task needs.", "调研", "收集每个子任务需要的信息"], ["writing", "Produce", "Draft the main output.", "产出", "完成主要内容"], ["assembler", "Assemble", "Merge into one response.", "整合", "合并成一个回答"]]
};
export function heuristicRoute(q) {
  const s = q.toLowerCase();
  const key = /slide|deck|ppt|presentation|幻灯|演示/.test(s) ? "deck" : /code|app|bug|script|website|api|代码|程序|网站/.test(s) ? "code" : /email|letter|essay|post|write|邮件|文章|写/.test(s) ? "write" : "any";
  const zh = state.lang === "zh";
  return ROUTES[key].map(([model, se, we, sz, wz]) => ({ model, role: ROLE[model][zh ? 1 : 0], step: zh ? sz : se, why: zh ? wz : we }));
}
export { SKILLS, LEVEL, POSTS, EMAIL, KB, KB_BY_ID, REL_Q, offline };
