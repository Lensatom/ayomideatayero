import { Container } from "@/app/_components/ui/container";
import { ProjectShowcase } from "../_components";
import { PROJECTS } from "../_helpers/content";

export function Projects() {
  return (
    <section id="projects" className="bg-wash py-20 md:py-28">
      <Container>
        <h2 className="text-center text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          My Projects
        </h2>
        <ProjectShowcase projects={PROJECTS} />
      </Container>
    </section>
  );
}
