import { Hero } from "@/components/Hero";
import { PressLink } from "@/components/PressLink";
import { SIGN_IN_URL } from "@/lib/links";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-gutter pt-6">
        <a
          href="/"
          aria-label="Squint home"
          className="inline-flex min-h-11 items-center rounded-lg"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG, nothing to optimize */}
          <img src="/brand/wordmark.svg" alt="" width={1441} height={222} className="h-6 w-auto" />
        </a>
        <PressLink href={SIGN_IN_URL} variant="quiet">
          Sign in
        </PressLink>
      </header>
      <main id="main" className="flex flex-1 items-center">
        <Hero />
      </main>
      <footer className="mx-auto w-full max-w-5xl px-gutter pb-8 text-sm text-muted">
        © {new Date().getFullYear()} Squint
      </footer>
    </div>
  );
}
