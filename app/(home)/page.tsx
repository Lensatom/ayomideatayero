import { About, Blogs, Experience, Footer, Hero, Projects, Stacks } from "./_sections";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <Stacks />
      <About />
      <Projects />
      {/* <Experience /> */}
      <Blogs />
      <Footer />
    </main>
  );
}
