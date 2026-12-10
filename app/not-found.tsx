import Link from "@/components/ui/IntentLink";
import { MarkReady } from "@/components/providers/MarkReady";
import { SectionLabel } from "@/components/ui/SectionLabel";

export default function NotFound() {
  return (
    <main id="main" className="container-x flex min-h-[100svh] flex-col items-start justify-center gap-8">
      <MarkReady />
      <SectionLabel>Error 404</SectionLabel>
      <h1 className="type-display-xl">
        Lost the <span className="text-coral">brief</span>
      </h1>
      <Link href="/" className="btn btn-outline">
        Back home
      </Link>
    </main>
  );
}
