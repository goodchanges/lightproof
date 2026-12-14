export function LightProofMark({ size = 30 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M4 17a12 12 0 1 1 24 0" stroke="#87c7a5" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M3 22h7l4-11 4 16 4-10 2 5h5" stroke="#87c7a5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
