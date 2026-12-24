import About from "@/components/About";
import AISystems from "@/components/AISystems";
import Contact from "@/components/Contact";
import Effects from "@/components/Effects";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Nav from "@/components/Nav";
import Projects from "@/components/Projects";
import Reviews from "@/components/Reviews";
import SceneCanvas from "@/components/SceneCanvas";
import Services from "@/components/Services";
import SmoothScroll from "@/components/SmoothScroll";
import Stack from "@/components/Stack";

// The page stays prerendered. It is rebuilt in the background at most once a
// day, which is what turns the year in the footer over without a deploy.
export const revalidate = 86400;

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SmoothScroll />
      <SceneCanvas />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main id="main" className="page">
        <Hero />
        <Marquee />
        <About />
        <AISystems />
        <Projects />
        <Experience />
        <Reviews />
        <Services />
        <Stack />
        <Contact />
      </main>
      <Footer />
      <Effects />
    </>
  );
}
