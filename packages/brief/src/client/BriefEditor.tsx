/** 早晚报偏好编辑器（Today「编辑早晚报」模态内构复刻）：
 * 分段 tab 切早/晚 → 内容偏好（说明 + 大文本框 n/2000 计数 + 「+」快捷偏好 chips）
 * → 推送设置组卡（开启推送开关行 / 推送时间行）
 * → 脚栏「取消 / 保存更改」。一次保存提交所有改过草稿的槽位。 */
import { useEffect, useMemo, useState } from 'react'
import { api, type PrefsSlot } from './api.ts'
import type { Translate } from './index.tsx'
import css from './brief.module.css'

interface Draft { preference: string; enabled: boolean; time: string }

/** 官方编辑模态的快捷偏好 chips（出货截图实证文案）。 */
const CHIPS: Record<string, string[]> = {
  morning: ['每日科技资讯', '关注行业动态', '每天学英语', '每天长点知识'],
  evening: ['行业深度解读', '跟进阅读计划', '复盘学习进度', '睡前读首诗'],
}
const MAX_PREF = 2000

const draftOf = (slot: PrefsSlot): Draft => ({ preference: slot.preference, enabled: slot.enabled, time: slot.time })
const isDirty = (slot: PrefsSlot, d: Draft): boolean =>
  d.preference !== slot.preference || d.enabled !== slot.enabled || d.time !== slot.time

export function BriefEditor({ t }: { t?: Translate }) {
  const tr = t ?? ((k: string) => k)
  const [slots, setSlots] = useState<PrefsSlot[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [active, setActive] = useState(0)
  const [saving, setSaving] = useState(false)
  const [hint, setHint] = useState('')

  const load = () => {
    api.prefs()
      .then(r => {
        setSlots(r.slots)
        setDrafts(Object.fromEntries(r.slots.map(s => [s.slot, draftOf(s)])))
        setFailed(false)
      })
      .catch(() => setFailed(true))
  }
  useEffect(load, [])

  const slot = slots?.[Math.min(active, (slots?.length ?? 1) - 1)]
  const draft = slot ? drafts[slot.slot] : undefined
  const dirtySlots = useMemo(
    () => (slots ?? []).filter(s => { const d = drafts[s.slot]; return !!d && isDirty(s, d) }),
    [slots, drafts],
  )

  const patch = (p: Partial<Draft>) => {
    if (!slot) return
    setDrafts(prev => ({ ...prev, [slot.slot]: { ...prev[slot.slot]!, ...p } }))
    setHint('')
  }
  const appendChip = (chip: string) => {
    if (!draft) return
    const base = draft.preference.replace(/\s+$/, '')
    patch({ preference: (base ? `${base}\n${chip}` : chip).slice(0, MAX_PREF) })
  }
  const cancel = () => {
    if (!slots) return
    setDrafts(Object.fromEntries(slots.map(s => [s.slot, draftOf(s)])))
    setHint('')
  }
  const save = () => {
    if (!dirtySlots.length) return
    setSaving(true)
    setHint('')
    void Promise.all(dirtySlots.map(s => {
      const d = drafts[s.slot]!
      return api.savePrefs({ slot: s.slot, preference: d.preference, enabled: d.enabled, time: d.time })
    }))
      .then(() => { setHint(tr('editor.savedAll')); load() })
      .catch(() => { setHint(tr('editor.failed')); setSaving(false) })
  }

  return (
    <div className={css.editor}>
      <h3 className={css.title}>{tr('editor.title')}</h3>
      {failed ? (
        <p className={css.hint}>
          {tr('editor.loadFailed')}{' '}
          <button type="button" className={css.retry} onClick={load}>{tr('editor.retry')}</button>
        </p>
      ) : slots === null ? (
        <p className={css.hint}>{tr('editor.loading')}</p>
      ) : !slot || !draft ? (
        <p className={css.hint}>{tr('editor.empty')}</p>
      ) : (
        <>
          {/* iOS 分段：早间简报 | 晚间简报（官方模态同款一档一编辑） */}
          <div className={css.seg} role="tablist">
            {slots.map((s, i) => (
              <button
                key={s.slot}
                type="button"
                role="tab"
                aria-selected={i === active}
                className={css.segItem}
                data-active={i === active || undefined}
                onClick={() => { setActive(i); setHint('') }}
              >{tr(`editor.${s.slot}`)}</button>
            ))}
          </div>

          <div className={css.groupLabel}>{tr('editor.preferenceLabel')}</div>
          <p className={css.slotDesc}>{tr(`editor.desc.${slot.slot}`)}</p>
          <div className={css.prefBox}>
            <textarea
              className={css.prefInput}
              rows={6}
              maxLength={MAX_PREF}
              value={draft.preference}
              placeholder={tr('editor.preferencePlaceholder')}
              onChange={e => patch({ preference: e.target.value })}
            />
            <span className={css.prefCount}>{draft.preference.length} / {MAX_PREF}</span>
          </div>
          <div className={css.chipRow}>
            {(CHIPS[slot.slot] ?? []).map(chip => (
              <button key={chip} type="button" className={css.chip} onClick={() => appendChip(chip)}>+ {chip}</button>
            ))}
          </div>

          <div className={css.groupLabel}>{tr('editor.pushGroup')}</div>
          <div className={css.pushGroup}>
            <div className={css.pushRow}>
              <span className={css.pushRowLabel}>{tr('editor.pushEnabled')}</span>
              <label className={css.switch}>
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={e => patch({ enabled: e.target.checked })}
                />
                <span className={css.switchTrack}><span className={css.switchThumb} /></span>
              </label>
            </div>
            <div className={css.pushRow} data-disabled={!draft.enabled || undefined}>
              <span className={css.pushRowLabel}>{tr('editor.pushTime')}</span>
              <label className={css.pushTimeWrap}>
                {tr('editor.daily')}
                <input
                  className={css.timeInput}
                  type="time"
                  value={draft.time}
                  aria-label={tr('editor.pushTime')}
                  onChange={e => patch({ time: e.target.value })}
                />
                <span className={css.pushChevron} aria-hidden="true">›</span>
              </label>
            </div>
          </div>

          <footer className={css.foot}>
            {hint ? <span className={css.savedHint}>{hint}</span> : null}
            <span className={css.footBtns}>
              <button type="button" className={css.cancelButton} disabled={saving} onClick={cancel}>
                {tr('editor.cancel')}
              </button>
              <button type="button" className={css.saveButton} disabled={!dirtySlots.length || saving} onClick={save}>
                {saving ? tr('editor.saving') : tr('editor.save')}
              </button>
            </span>
          </footer>
        </>
      )}
    </div>
  )
}
