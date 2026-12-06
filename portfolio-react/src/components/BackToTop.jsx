import { useState, useEffect } from 'react'
import { ArrowUp } from 'lucide-react'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      className="glass-btn back-to-top"
      data-visible={visible ? 'true' : 'false'}
      inert={visible ? undefined : true}
      style={{
        position: 'fixed',
        zIndex: 90,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-text)',
        cursor: 'pointer',
        overflow: 'hidden',
      }}
    >
      <ArrowUp size={20} style={{ position: 'relative', zIndex: 1 }} aria-hidden="true" />
      <style>{`
        .back-to-top {
          bottom: max(1.5rem, env(safe-area-inset-bottom));
          right: max(1.5rem, env(safe-area-inset-right));
          width: 48px;
          height: 48px;
          opacity: 0;
          transform: scale(0.8) translateY(10px);
          transition: opacity 0.25s cubic-bezier(0.25, 0.1, 0.25, 1),
                      transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1);
        }
        .back-to-top[data-visible="true"] {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
        @media (max-width: 640px) {
          .back-to-top {
            bottom: calc(8px + env(safe-area-inset-bottom, 0px));
            right: calc(8px + env(safe-area-inset-right, 0px));
            width: 40px;
            height: 40px;
          }
          .back-to-top > svg {
            width: 18px;
            height: 18px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .back-to-top { transition: none; }
        }
      `}</style>
    </button>
  )
}
