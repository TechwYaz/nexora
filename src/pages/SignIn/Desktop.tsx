import { Footer, Nav, SignInForm, Story, TrustNotes } from './parts'

export default function Desktop() {
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="d" />
      <main className="flex flex-col gap-[32px] pb-[64px] pt-[32px] px-[64px] w-full max-w-[1440px] mx-auto">
        <p className="leading-[1.5] text-[#697482] text-[12px]">Home / Account / Sign in</p>
        <div className="flex gap-[96px] items-center w-full">
          <div className="w-[652px] shrink min-w-0"><Story v="d" /></div>
          <div className="flex-1 min-w-[340px] p-[32px]"><SignInForm /></div>
        </div>
        <TrustNotes />
      </main>
      <Footer v="d" />
    </div>
  )
}
