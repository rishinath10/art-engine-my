/** A field people never see or reach by keyboard. Bots fill it in and are ignored. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function FormError({ children }: { children: string }) {
  return (
    <p
      role="alert"
      className={`font-sans text-[14px] font-normal leading-relaxed text-[#9b1c3f] ${children ? 'mt-6' : ''}`}
    >
      {children}
    </p>
  );
}
