import { PressLink } from "@/components/PressLink";

export default function NotFound() {
  return (
    <main
      id="main"
      className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start justify-center gap-6 px-gutter"
    >
      <h1 className="text-4xl font-bold">This page doesn&apos;t exist.</h1>
      <p className="text-lede text-ink-2">The link may be old, or the address mistyped.</p>
      <PressLink href="/">Go to the home page</PressLink>
    </main>
  );
}
