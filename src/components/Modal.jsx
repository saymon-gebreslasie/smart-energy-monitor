import { useEffect, useRef } from 'react'

/** Native dialog: focus is trapped and Escape closes it. Slides up as a sheet on phones. */
export default function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog ref={ref} onClose={onClose} aria-label={title}
      onMouseDown={(e) => { if (e.target === ref.current) onClose() }}
      className={`w-[calc(100%-0px)] ${wide ? 'sm:max-w-xl' : 'sm:max-w-md'} mb-0 sm:mb-auto mx-auto max-h-[94dvh] overflow-y-auto rounded-t-[1.75rem] sm:rounded-[1.75rem] bg-white p-0 text-slate-ink backdrop:bg-ink/60`}>
      {open && <div className="pop-in">{children}</div>}
    </dialog>
  )
}
