/** 「连接器」设置导航图标：链环/插头形，16px 线稿。 */

export interface ConnectorsIconProps {
  size?: number
  active?: boolean
}

export function ConnectorsIcon({ size = 16, active = false }: ConnectorsIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden
      stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" style={{ opacity: active ? 1 : 0.78 }}>
      <path d="M6.2 9.8 4.7 8.3a2.6 2.6 0 0 1 0-3.7l1.9-1.9a2.6 2.6 0 0 1 3.7 0l.4.4" />
      <path d="M9.8 6.2l1.5 1.5a2.6 2.6 0 0 1 0 3.7l-1.9 1.9a2.6 2.6 0 0 1-3.7 0l-.4-.4" />
      <path d="M6.8 9.2 9.2 6.8" />
    </svg>
  )
}
