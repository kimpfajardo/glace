import type { ReactNode } from 'react'

interface SocialLinkProps {
  href: string
  label: string
  icon: ReactNode
  hoverColorClass?: string
}

const SocialLink = ({ href, label, icon, hoverColorClass = 'hover:text-accent' }: SocialLinkProps) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`rounded-lg p-1.5 text-text/45 transition-all duration-300 hover:bg-white/30 hover:shadow-sm ${hoverColorClass}`}
    aria-label={label}
  >
    {icon}
  </a>
)

export default SocialLink
