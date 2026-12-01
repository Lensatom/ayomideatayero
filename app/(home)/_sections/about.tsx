import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { ChatBox } from "../_components";

export function About() {
  return (
    <section id="about" className="relative flex min-h-svh items-center bg-blue text-ink box-content py-12">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-18 lg:px-8">
        <SectionTitle className="text-center">About me</SectionTitle>

        <div className="mx-auto mt-16 max-w-3xl">
          <ChatBox />
        </div>
      </div>
    </section>
  );
}
