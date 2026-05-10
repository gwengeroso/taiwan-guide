export function Legend() {
  return (
    <div className="absolute bottom-4 left-4 z-[500] rounded-md border border-[rgba(26,46,46,0.12)] bg-white/95 px-3.5 py-2.5 text-[11px] shadow-md backdrop-blur-md max-md:bottom-2.5 max-md:left-2.5 max-md:px-2.5 max-md:py-2 max-md:text-[10px]">
      <Row variant="must-do" label="Must-do" />
      <Row variant="highly-rec" label="Top pick" />
      <Row variant="nice-to-have" label="If time" />
      <div className="mt-1.5 border-t border-[rgba(26,46,46,0.12)] pt-1.5">
        <Row variant="food" label="Food 🍜" />
      </div>
    </div>
  )
}

function Row({
  variant,
  label,
}: {
  variant: 'must-do' | 'highly-rec' | 'nice-to-have' | 'food'
  label: string
}) {
  return (
    <div className="mb-1 flex items-center gap-1.5 last:mb-0">
      <span className={`legend-pin priority-${variant}`} />
      {label}
    </div>
  )
}
