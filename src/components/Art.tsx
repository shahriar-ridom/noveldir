/** Line drawings for the home page. Decorative, so hidden from assistive tech. */

export function LogoMark() {
  return (
    <svg viewBox="0 0 40 32" width="40" height="32" aria-hidden="true" className="logo-mark">
      <path d="M20 6C15 3 8 3 2 5v22c6-2 13-2 18 1 5-3 12-3 18-1V5c-6-2-13-2-18 1Z" fill="currentColor" opacity=".9" />
      <path d="M20 6v22" stroke="var(--bg)" strokeWidth="1.5" />
      <path d="M6 10c4-1 8-1 11 .5M6 15c4-1 8-1 11 .5M23 10.5c3-1.5 7-1.5 11-.5M23 15.5c3-1.5 7-1.5 11-.5" stroke="var(--bg)" strokeWidth="1" opacity=".6" fill="none" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

export function Still() {
  return (
    <svg viewBox="0 0 640 420" className="still" aria-hidden="true" fill="none" stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
      {/* desk line */}
      <path d="M20 372c120-6 300-10 420-6s150 2 180-4" strokeWidth="1" opacity=".45" />
      {/* books */}
      <g strokeWidth="1.6">
        <path d="M90 360V318l250-6v48Z" fill="var(--bg)" />
        <path d="M96 347h240M96 335h240M96 323h240" strokeWidth=".8" opacity=".5" />
        <path d="M340 312l12-8v50l-12 8" />
        <path d="M110 306V262l232-4v48Z" fill="var(--bg)" />
        <path d="M118 292h216M118 281h216M118 270h216" strokeWidth=".8" opacity=".5" />
        <path d="M342 258l12-7v47l-12 8" />
        <path d="M150 252v-42l190-6v44Z" fill="var(--bg)" />
        <path d="M340 248l14-6v-42l-14 6" />
        <path d="M168 232c60-3 110-4 160-5M168 221c60-3 110-4 160-5" strokeWidth=".8" opacity=".5" />
        {/* spine bands on top book */}
        <path d="M200 252V210M246 251V209M292 249V207" strokeWidth="2.2" opacity=".65" />
      </g>
      {/* inkwell */}
      <g strokeWidth="1.6">
        <path d="M424 360c-14 0-20-8-20-24v-26c0-10 8-18 18-18h46c10 0 18 8 18 18v26c0 16-6 24-20 24Z" fill="var(--bg)" />
        <path d="M416 296v-10h62v10" />
        <path d="M430 350c-6-2-8-8-8-16v-22M470 350c6-2 10-8 10-16v-22" strokeWidth="1" opacity=".5" />
        <path d="M424 286h46" />
      </g>
      {/* quill */}
      <g strokeWidth="1.4">
        <path d="M440 284c10-60 30-130 80-190 30-36 66-60 108-74-6 40-30 86-60 124-34 44-80 76-128 140Z" fill="var(--bg)" />
        <path d="M440 284C470 200 540 100 624 22" strokeWidth="1.8" />
        <path d="M470 232c20-8 36-24 48-44M492 196c18-6 34-20 44-38M514 160c16-6 30-18 40-34M540 126c14-6 26-16 34-30M566 92c12-6 22-14 28-26" strokeWidth=".8" opacity=".55" />
        <path d="M456 262c-18 4-34 2-48-8M470 238c-18 2-32-2-44-12" strokeWidth=".8" opacity=".55" />
      </g>
    </svg>
  );
}
