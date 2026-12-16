/** "Landing Page — Lo-Fi (Dummy)" frame (1:1604), rendered for real and blurred behind the auth cards. */
export function LandingBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none overflow-hidden font-inter">
      <div className="flex h-[65px] items-center justify-between bg-[#f5f5f5] px-6 py-4">
        <div className="h-6 w-[110px] bg-[#bfbfbf]" />
        <div className="hidden gap-8 text-sm text-[#737373] md:flex">
          <span>Nav 1</span><span>Nav 2</span><span>Nav 3</span><span>Nav 4</span>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <span className="hidden text-black sm:inline">Sign In</span>
          <span className="rounded bg-[#1e1e1e] px-4 py-2 text-white">Join as a Creator</span>
        </div>
      </div>
      <div className="flex flex-col items-center gap-5 bg-[#fafafa] px-6 pb-24 pt-24 text-center">
        <p className="text-xs uppercase tracking-[1.2px] text-[#8c8c8c]">Placeholder eyebrow text</p>
        <h2 className="max-w-[760px] text-5xl font-bold leading-[58px] text-[#333]">Lo-Fi Dummy Headline Goes Here</h2>
        <p className="max-w-[560px] text-base text-[#666]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="flex gap-3 text-sm">
          <span className="rounded bg-[#4d4d4d] px-6 py-3 text-white">Get Started</span>
          <span className="rounded border border-[#b3b3b3] px-6 py-3 text-[#4d4d4d]">Learn More</span>
        </div>
        <div className="mt-0 grid h-[460px] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-sm text-[#8c8c8c]">
          IMAGE PLACEHOLDER
        </div>
      </div>
    </div>
  );
}
