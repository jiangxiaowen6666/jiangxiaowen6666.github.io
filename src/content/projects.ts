export interface ArchiveProject {
  slug: string
  code: string
  title: string
  summary: string
  kind: string
  year: string
  cover: string
  steps: [string, string, string]
  stat?: { value: number; label: string }
  credit: string
}

export const works: ArchiveProject[] = [
  {
    slug: 'yuanqimi', code: 'W-01', title: '沅汽咪桌宠', kind: '个人互动应用 · Mac', year: '2026',
    summary: '在 Mac 桌面养一只会吃披萨、会打盹的小猫。',
    cover: '/previews/yuanqimi.png', stat: { value: 5, label: '种喂食动画' },
    steps: [
      '想在桌面上养一只会回应的小猫。递披萨时，我希望它真的咬下一口，也能看清它吃得开不开心。',
      '把进食拆成伸爪、咬下、拉丝和咀嚼，逐帧调整披萨的大小与位置，再把心情气泡挪开，让表情始终看得见。',
      '现在它会吃东西、打盹，也喜欢被摸头。试试把披萨递过去，再停在芝士拉丝的那一帧看看。',
    ],
    credit: '这里用的就是我给 Mac 桌宠做的那组喂食动作。',
  },
  {
    slug: 'formlab', code: 'W-02', title: '个人设计工作台', kind: '个人工具 · Formlab', year: '2026',
    summary: '把喜欢的网页动效调成自己的版本，再带到下一个项目。',
    cover: '/previews/formlab.webp', stat: { value: 222, label: '种可以调的效果' },
    steps: [
      '动效能在样例里跑起来，换个页面却常常要重新找参数、源码和使用说明。我想把调好的版本一起留下。',
      '我给动效加了中文调节面板，边拖滑杆边看变化。喜欢哪一版，就连同项目名和页面一起存下来。',
      '下次想用同一束光，按项目就能找回来。参数、代码和用法也能一起打包带走。',
    ],
    credit: '动效来自 React Bits。我搭了工作台，做了中文调节面板和预设的保存、导出。封面是功能示意。',
  },
  {
    slug: 'studio', code: 'W-03', title: '独立生图工作台', kind: '学习实验 · AI 流程', year: '2026',
    summary: '不想把 AI 当黑盒乱抽卡，把生图拆成了每一步都能插手改的九步。',
    cover: '/previews/studio.webp', stat: { value: 9, label: '步，从想法到成图' },
    steps: [
      '比如只想把白天换成夜晚，如果花田也跟着变了，该回哪一步改？',
      '我把上传素材、读图、改稿、确认和保存拆成九步。每一步都能回头看，想改的地方就自己动手。',
      '现在把两版稿子并排一放，就能从不同的地方往回找，看看改了哪句描述。',
    ],
    credit: '这是我学做 AI 工具时的小实验。这里用两张示例图演示改稿，不会发起生图请求。',
  },
  {
    slug: 'knowledge', code: 'W-04', title: 'AI 学习看板与知识助手', kind: '学习整理 · 知识检索', year: '2026',
    summary: '专治学完就忘：把零散笔记串起来，问它问题还会老老实实告诉你出处在哪。',
    cover: '/previews/knowledge.webp', stat: { value: 165, label: '节讲义可以回看' },
    steps: [
      '课程讲义、文章和知识卡片散落在不同位置。遇到熟悉的问题，想再找到那段原文往往要翻很久。',
      '我按章节画了张学习地图，让每一张知识卡都能带我回到对应的讲义。',
      '现在，10 章、165 节讲义和 755 张知识卡串起来了。哪怕只记得一个问题，也能顺着答案翻回原文。',
    ],
    credit: '课程和文章归原作者所有。这里拿我自己的花园笔记，演示怎么从问题找回原文。',
  },
]

export const field: ArchiveProject[] = [
  {
    slug: 'picset', code: 'F-01', title: 'Picset AI 运营与工具体系', kind: '实习实践', year: '2026',
    summary: '把选题、内容复盘和交接整理成下一位同事也能查的记录。', cover: '/previews/picset.webp',
    steps: [
      '做 AI 电商视觉产品的内容时，一条选题会经过好几个账号与环节。发布以后，还需要找回稿件、数据和当时的判断。',
      '我把文案、发布日期和后续要跟的事记在一起，再给每篇文章标上关键词。',
      '复盘时，从选题就能找到当时发了什么、后来怎么改的。接手的同事也有地方可查。',
    ],
    credit: '新媒体运营实习期间，我参与了内容、看板和交接工作。这里的日历和便签都是示意，隐去了账号、客户和内部数据。',
  },
  {
    slug: 'linkorstar', code: 'F-02', title: 'LinkorStar 业务验收', kind: '团队参与', year: '2026',
    summary: '从咨询一路试到排课，看看学员和老师会在哪一步卡住。', cover: '/previews/linkorstar.webp',
    steps: [
      '体培机构的一次报名会牵涉招生、教学和运营。只看单个页面，很容易漏掉前后环节接不上之处。',
      '沿着问卷、线索跟进、报名与排课走一遍真实业务，把发现的问题写成有场景、操作步骤和预期结果的记录。',
      '同事顺着记录就能重走一遍，改完再一起核对，看看报名和排课能不能顺利接上。',
    ],
    credit: '我在团队里参与了需求梳理和业务验收。这里只画出大致步骤，学员信息和内部细节都已省略。',
  },
  {
    slug: 'lucky', code: 'F-03', title: 'LUCKY 宠物幸运社', kind: '门店内容运营', year: '2025',
    summary: '把门店里的洗护服务、宠物用品和日常活动讲给本地顾客听。', cover: '/previews/lucky.webp',
    steps: [
      '顾客点进一张宠物照片，还会想知道门店能提供什么服务、适合什么场景。图文需要解释这些具体问题。',
      '从门店日常、洗护和用品出发，整理素材、拍摄内容，并围绕服务信息调整标题、封面和文案。',
      '比如这张洗护封面，先让人看见小动物，再把到店能做什么说清楚。',
    ],
    credit: '这是我做门店营销实习时参与的内容工作。封面是示意，顾客和宠物主的资料都留在店里。',
  },
]

export const projects: ArchiveProject[] = [...works, ...field]
