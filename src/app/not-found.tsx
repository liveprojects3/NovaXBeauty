import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <Container className="py-24 sm:py-32 lg:py-40">
      <p className="eyebrow mb-7 text-slate">Error 404</p>
      <h1 className="display-xl max-w-[12ch]">
        That page has <span className="accent">wandered off.</span>
      </h1>
      <p className="lead mt-8 max-w-md text-slate">
        The page you were looking for doesn&rsquo;t exist or has moved. Let&rsquo;s get you
        back to the essentials.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/shop" size="lg" arrow>
          Shop skincare
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" size="lg">
          Back to home
        </ButtonLink>
      </div>
    </Container>
  );
}
