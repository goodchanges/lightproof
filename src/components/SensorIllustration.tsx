// A charging device and a pulse, drawn without a chart scale or sample readings.
export function SensorIllustration() {
  return (
    <svg aria-hidden="true" className="hidden w-full lg:block" viewBox="0 0 440 420" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id="halo">
          <stop stopColor="#87c7a5" stopOpacity=".17" />
          <stop offset="1" stopColor="#87c7a5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="frame" x2="1" y2="1">
          <stop stopColor="#65766e" />
          <stop offset=".45" stopColor="#212725" />
          <stop offset="1" stopColor="#415049" />
        </linearGradient>
        <linearGradient id="glass" x2=".3" y2="1">
          <stop stopColor="#19211f" />
          <stop offset="1" stopColor="#0b0e0d" />
        </linearGradient>
      </defs>
      <circle cx="220" cy="195" r="208" fill="url(#halo)" />
      <g stroke="#87c7a5">
        <circle cx="220" cy="195" r="181" opacity=".24" strokeDasharray="1 9" strokeWidth="2" />
        <circle cx="220" cy="195" r="146" opacity=".14" />
        <path opacity=".38" d="M81 65h10m-5-5v10m258-5h10m-5-5v10M81 325h10m-5-5v10m258-5h10m-5-5v10" />
      </g>
      <path d="M220 310v45a34 34 0 0 0 34 34h86a43 43 0 0 0 43-43v-50" stroke="#557765" strokeWidth="4" />
      <g stroke="#87c7a5" strokeWidth="2.5">
        <path d="M368 272h30v10a15 15 0 0 1-30 0z" fill="#15241d" />
        <path d="M376 272v-13m14 13v-13" />
      </g>
      <rect x="210" y="321" width="20" height="23" rx="5" stroke="#739482" fill="#18251f" />
      <rect x="140" y="45" width="160" height="288" rx="30" fill="#0a0a0b" stroke="url(#frame)" strokeWidth="4" />
      <rect x="146" y="51" width="148" height="276" rx="24" fill="url(#glass)" />
      <rect x="198" y="60" width="44" height="8" rx="4" fill="#090b0a" />
      <path d="M197 315h46" stroke="#535d58" strokeWidth="3" />
      <g stroke="#87c7a5">
        <circle cx="220" cy="142" r="47" strokeDasharray="1 5.15" opacity=".45" strokeWidth="3" />
        <circle cx="220" cy="142" r="37" strokeWidth="1.5" strokeOpacity=".58" fill="#87c7a5" fillOpacity=".06" />
        <path fill="#87c7a5" d="m223 122-17 23h12l-2 17 18-24h-13z" />
        <path d="M10 235h420" strokeDasharray="2 7" opacity=".25" />
        <path d="M30 235h64l10-10 12 21 9-11h61l14-34 20 74 16-54 9 14h56l13-16 13 34 9-18h74" strokeWidth="3" />
        <circle cx="30" cy="235" r="4" fill="#87c7a5" />
        <circle cx="410" cy="235" r="4" fill="#87c7a5" />
      </g>
    </svg>
  );
}
