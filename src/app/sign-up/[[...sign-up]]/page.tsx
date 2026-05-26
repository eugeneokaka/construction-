import { SignUp } from '@clerk/nextjs'

export default function Page() {
  return (
    <div className="flex justify-center items-center min-h-[70vh]">
      <SignUp fallbackRedirectUrl="/onboarding" forceRedirectUrl="/onboarding" />
    </div>
  )
}
