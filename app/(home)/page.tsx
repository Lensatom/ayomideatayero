import { Blogs, Experience, Footer, Hero, HowIUseAI, Projects, Stacks } from "./_sections";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <Stacks />
      <HowIUseAI />
      <Projects />
      <Experience />
      <Blogs />
      <Footer />
    </main>
  );
}
