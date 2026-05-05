import { useState } from 'react'
import { markTask } from '../api/client'

const RESOURCES = [
  {
    section: '📺 听力 · Listening',
    items: [
      {
        icon: '🎙️',
        name: 'BBC Learning English',
        desc: '6-Minute English、新闻词汇、发音练习。免费、分级、专为英语学习者设计。',
        tag: '免费',
        tagClass: '',
        url: 'https://www.bbc.co.uk/learningenglish',
      },
      {
        icon: '📡',
        name: 'BBC Global News Podcast',
        desc: '每日30分钟全球新闻，BBC主播标准口音，适合中高级听力训练。',
        tag: '播客',
        tagClass: 'blue',
        url: 'https://www.bbc.co.uk/programmes/p02nq0gn/episodes/downloads',
      },
      {
        icon: '📊',
        name: 'Bloomberg Quicktake',
        desc: '3-5分钟财经短视频，财经词汇密度高，配合Dissect功能效果最好。',
        tag: '财经',
        tagClass: 'red',
        url: 'https://www.youtube.com/@BloombergQuicktake',
      },
      {
        icon: '🎤',
        name: 'NPR News Now',
        desc: '美式英语新闻播客，语速标准，每集5分钟，碎片时间首选。',
        tag: '播客',
        tagClass: 'blue',
        url: 'https://www.npr.org/podcasts/500005/npr-news-now',
      },
    ],
  },
  {
    section: '🎬 口语 · Speaking',
    items: [
      {
        icon: '💡',
        name: 'TED Talks',
        desc: '精选演讲，有字幕和文字稿。建议先看字幕，再关掉听，最后跟读模仿。',
        tag: '免费',
        tagClass: '',
        url: 'https://www.ted.com/talks',
      },
      {
        icon: '🗣️',
        name: 'EnglishPod / EngVid',
        desc: '专业英语老师讲解日常和商务英语，YouTube免费，解释清晰直接。',
        tag: '教学',
        tagClass: 'blue',
        url: 'https://www.youtube.com/@engvid',
      },
      {
        icon: '🎭',
        name: 'Friends (Netflix/剪辑)',
        desc: '最经典的口语教材，日常对话密度高。建议英文字幕，每集看同一集两遍。',
        tag: '美剧',
        tagClass: 'amber',
        url: 'https://www.youtube.com/results?search_query=friends+clips+english+learning',
      },
      {
        icon: '📱',
        name: 'Speak English with Mr. Duncan',
        desc: '英国老师的YouTube频道，语速慢、发音清晰，适合巩固基础口语。',
        tag: '免费',
        tagClass: '',
        url: 'https://www.youtube.com/@DuncaninChina',
      },
    ],
  },
  {
    section: '📖 阅读 · Reading & Thinking',
    items: [
      {
        icon: '🏢',
        name: 'McKinsey Insights',
        desc: '商业逻辑清晰、结构化表达标杆。学习如何用英语表达复杂商业思维，直接对标你的工作场景。',
        tag: '商业思维',
        tagClass: 'red',
        url: 'https://www.mckinsey.com/insights',
      },
      {
        icon: '📰',
        name: 'The Economist',
        desc: '顶级商业英语写作范本，词汇密度高、逻辑严密。每篇配合Dissect工具拆解。',
        tag: '进阶',
        tagClass: 'amber',
        url: 'https://www.economist.com',
      },
      {
        icon: '💹',
        name: 'Financial Times',
        desc: '全球财经新闻权威，FT中文有对照，适合从中英对比入手理解财经英语。',
        tag: '财经',
        tagClass: 'red',
        url: 'https://www.ft.com',
      },
      {
        icon: '🔬',
        name: 'Harvard Business Review',
        desc: '管理思维+英语表达双重提升，文章结构清晰，是学习"如何用英语说清楚一件事"的最佳素材。',
        tag: '商业',
        tagClass: 'blue',
        url: 'https://hbr.org',
      },
    ],
  },
  {
    section: '🛠️ 工具 · Tools',
    items: [
      {
        icon: '📚',
        name: 'Anki (记忆卡片)',
        desc: '用间隔重复算法帮你记住单词。把English Lab里保存的词导进去，效果翻倍。',
        tag: '免费',
        tagClass: '',
        url: 'https://apps.ankiweb.net',
      },
      {
        icon: '🔊',
        name: 'YouGlish',
        desc: '搜索任何单词，看YouTube里真实场景的发音。学了单词马上看真人怎么说。',
        tag: '发音',
        tagClass: 'blue',
        url: 'https://youglish.com',
      },
      {
        icon: '✍️',
        name: 'Ludwig.guru',
        desc: '输入中文想法或不确定的英文表达，找到真实语境中的地道用法，比词典好用10倍。',
        tag: '造句',
        tagClass: 'amber',
        url: 'https://ludwig.guru',
      },
      {
        icon: '🌐',
        name: 'Readlang',
        desc: '浏览任何英文网页时点击陌生词自动查询，读完文章自动生成单词本。',
        tag: '阅读辅助',
        tagClass: '',
        url: 'https://readlang.com',
      },
    ],
  },
]

export default function Watch({ today }) {
  const [checked, setChecked] = useState(false)

  const markDone = async () => {
    await markTask(today, 'watch')
    setChecked(true)
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Learning <span className="accent">Resources</span></div>
        <div className="page-desc">
          精选学习资源 · 点击直接跳转 · 学完回来打卡即可
        </div>
      </div>

      {RESOURCES.map((section) => (
        <div key={section.section} className="resource-section">
          <div className="resource-section-title">{section.section}</div>
          <div className="resource-grid">
            {section.items.map((r) => (
              <a
                key={r.name}
                className="resource-card"
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="resource-icon">{r.icon}</div>
                <div>
                  <div className="resource-name">{r.name}</div>
                  <div className="resource-desc">{r.desc}</div>
                  <span className={`resource-tag ${r.tagClass}`}>{r.tag}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      ))}

      {/* Check-in bar */}
      <div className="checkin-bar">
        <p>
          <strong>学完了？</strong> 点击打卡，今日 Watch 任务完成 ✓
        </p>
        {checked
          ? <div style={{color:'var(--green)', fontWeight:700, fontSize:14}}>✓ 已打卡！</div>
          : <button className="btn-primary" onClick={markDone}>Mark as Done ✓</button>
        }
      </div>
    </>
  )
}
