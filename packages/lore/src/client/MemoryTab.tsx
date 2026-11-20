/**
 * 「记忆」视图（薄壳）：记忆系统由 dsh-mnemon 全权管理——文档、记忆空间、
 * 运行时记忆的读写都在它的 Memory System 面板里，本页只做入口深链 + 它没有的
 * 录音笔记卡 + 会话入口。跳转走 mnemon 公开的 `mnemon:anchor` window 事件，
 * 不 import、不读存储；mnemon 不在时点击自然无效。
 */
import { useEffect, useState } from 'react'
import { api } from './api.ts'
import type { LoreActions, Translate } from './LorePage.tsx'
import css from './lore.module.css'

/** 打开 mnemon Memory System 的公开锚事件（它自己的 turn-tail 深链同一机制）。 */
function openMnemon(page?: string) {
  window.dispatchEvent(new CustomEvent('mnemon:anchor', { detail: page ? { page } : {} }))
}

export function MemoryTab({ t, actions, onShowVoice }: { t: Translate; actions?: Pick<LoreActions, 'newChat'>; onShowVoice?: () => void }) {
  /** 语音笔记数（null=voice-notes 插件不在，卡片整条隐藏）。 */
  const [voiceCount, setVoiceCount] = useState<number | null>(null)
  useEffect(() => {
    api.voiceNotes()
      .then(r => setVoiceCount((r.notes || []).length))
      .catch(() => setVoiceCount(null))
  }, [])

  return (
    <div>
      <div className={css.pageTitleRow}>
        <h2 className={css.pageTitle}>{t('tab.memory')}</h2>
        {actions?.newChat ? (
          <button type="button" className={css.plusButton} aria-label={t('hero.chat')} title={t('hero.chat')}
            onClick={() => void actions.newChat()}>◌</button>
        ) : null}
      </div>

      {/* 记忆系统入口卡：点开 mnemon 的 Memory System 面板 */}
      <section className={css.aboutCard}>
        <span className={css.aboutCrown}>🧠</span>
        <h3 className={css.aboutTitle}>{t('memory.system')}</h3>
        <p className={css.aboutProse}>{t('memory.system.hint')}</p>
        <button type="button" className={css.miniButton} onClick={() => openMnemon('memory-system')}>
          {t('memory.system.open')}
        </button>
      </section>

      {/* 宫格入口：mnemon 的三个面 + 语音笔记（mnemon 没有的自有面）。 */}
      <div className={css.catGrid}>
        <button type="button" className={css.catCard} onClick={() => openMnemon('documents')}>
          <span className={css.catIcon} data-tone="violet">📄</span>
          <span className={css.catName}>{t('memory.documents')}</span>
          <span className={css.catCount}>{t('memory.systemEntry')}</span>
        </button>
        <button type="button" className={css.catCard} onClick={() => openMnemon('memory-spaces')}>
          <span className={css.catIcon} data-tone="amber">🗂</span>
          <span className={css.catName}>{t('memory.spaces')}</span>
          <span className={css.catCount}>{t('memory.systemEntry')}</span>
        </button>
        <button type="button" className={css.catCard} onClick={() => openMnemon('runtime-memory')}>
          <span className={css.catIcon} data-tone="green">⚡</span>
          <span className={css.catName}>{t('memory.runtime')}</span>
          <span className={css.catCount}>{t('memory.systemEntry')}</span>
        </button>
        {voiceCount !== null ? (
          <button type="button" className={css.catCard} onClick={() => onShowVoice?.()}>
            <span className={css.catIcon} data-tone="blue">🎙</span>
            <span className={css.catName}>{t('memory.voiceNotes')}</span>
            <span className={css.catCount}>{t('memory.catCount2', { count: voiceCount })}</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
