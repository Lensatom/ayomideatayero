import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { ChatBox } from "../_components";

export function About() {
  return (
    <section id="about" className="relative flex min-h-svh items-center bg-blue text-ink box-content py-6 sm:py-12 sm:short:py-6">
      <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-10 md:py-18 lg:px-8 sm:short:py-4 md:short:py-4">
        <SectionTitle className="text-center">About me</SectionTitle>

        <div className="mx-auto mt-6 max-w-3xl sm:mt-16 sm:short:mt-8">
          <ChatBox />
        </div>
      </div>
    </section>
  );
}
