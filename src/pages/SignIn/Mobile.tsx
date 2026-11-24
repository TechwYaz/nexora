import { Footer, MemberBenefits, Nav, SignInForm, TrustNotes } from './parts'

export default function Mobile() {
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="m" />
      <main className="flex flex-col gap-[24px] pb-[40px] pt-[24px] px-[20px] w-full">
        <p className="leading-[1.5] text-[#697482] text-[12px]">Home / Account / Sign in</p>
        <div className="flex flex-col gap-[32px] w-full">
          <SignInForm />
          <MemberBenefits />
        </div>
        <TrustNotes />
      </main>
      <Footer v="m" />
    </div>
  )
}
