/** 侧栏「小本本」图标：左装订线的横格笔记本字形，壳层给尺寸和选中态。 */
export function PanelIcon({ size }: { size: number; active: boolean }) {
  return (
    <svg
      data-dsh-panel-entry="lore"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.2" y="2.5" width="9.6" height="11" rx="1.6" />
      <path d="M6.3 2.5v11" />
      <path d="M8.4 5.8h2.4M8.4 8h2.4M8.4 10.2h1.6" />
    </svg>
  )
}
