export default function SectionHeader({ eyebrow, title, accent }) {
  return (
    <header className="px-5 pt-2 pb-4 animate-fadeIn">
      {eyebrow && (
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted mb-1">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-3xl text-ivory leading-tight">
        {title}{' '}
        {accent && <span className="italic text-gold">{accent}</span>}
      </h1>
    </header>
  )
}
