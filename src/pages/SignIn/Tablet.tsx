import { Footer, Nav, SignInForm, Story, TrustNotes } from './parts'

export default function Tablet() {
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="t" />
      <main className="flex flex-col gap-[32px] pb-[64px] pt-[32px] px-[32px] w-full">
        <p className="leading-[1.5] text-[#697482] text-[12px]">Home / Account / Sign in</p>
        <div className="flex gap-[36px] items-center w-full">
          <div className="w-[330px] shrink-0"><Story v="t" /></div>
          <div className="flex-1 min-w-0"><SignInForm /></div>
        </div>
        <TrustNotes />
      </main>
      <Footer v="t" />
    </div>
  )
}
