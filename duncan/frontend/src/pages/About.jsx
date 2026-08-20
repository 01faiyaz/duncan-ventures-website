import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { RevealHeading, Reveal } from "@/components/Reveal";
import { site, values, aboutImage, aboutImageSecondary } from "@/config/site";

const About = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "10%"]);

  return (
    <div data-testid="about-page">
      <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pt-40 lg:pt-52 pb-20">
        <Reveal>
          <img src="/images/logo-icon.png" alt="Duncan Ventures" className="h-24 sm:h-32 w-auto mb-8" />
        </Reveal>
        <Reveal><p className="text-[--accent] text-xs tracking-[0.25em] uppercase font-bold mb-8">About {site.brand}</p></Reveal>
        <h1 className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.9] tracking-tighter text-[--primary]">
          <RevealHeading lines={["A steady hand"]} delay={0.2} />
          <span className="reveal-mask">
            <motion.span className="block italic text-[--accent]"
              initial={{ y: "110%" }} animate={{ y: "0%" }}
              transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              for real estate.
            </motion.span>
          </span>
        </h1>
      </section>

      <section ref={ref} className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pb-28 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl aspect-[4/5] shadow-xl shadow-black/8">
            <motion.img style={{ y: imgY }} src={aboutImage} alt="Commercial building"
              className="absolute inset-0 w-full h-[115%] object-cover" />
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="glass rounded-2xl p-8 sm:p-10 lg:p-12">
            <Reveal>
              <p className="text-xl sm:text-2xl leading-relaxed text-[--primary] mb-8 font-display">
                {site.brandFull} is a real estate company built around the full life of a property. We acquire, manage and sell real estate ourselves, with owner-level discipline at every stage.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-base sm:text-lg text-[--primary-light] leading-relaxed mb-6">
                We handle our own acquisitions and dispositions, along with day to day operations, maintenance coordination, financial reporting and tenant relations for the properties we manage. If you're considering selling, or you own a building you'd like run by our team, we're one accountable partner from start to finish.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="text-base sm:text-lg text-[--primary-light] leading-relaxed">
                No layers, no runaround. Clear communication and properties that perform.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 py-28 lg:py-40">
        <Reveal>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[0.95] tracking-tight mb-20 max-w-3xl text-[--primary]">
            What we <span className="italic text-[--muted]">stand on.</span>
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {values.map((v, i) => (
            <Reveal key={v.no} delay={i * 0.1}>
              <div className="glass glass-hover rounded-2xl p-8 lg:p-10 h-full">
                <span className="font-display text-[--accent] text-4xl">{v.no}</span>
                <h3 className="font-display text-2xl sm:text-3xl mt-6 mb-4 text-[--primary]">{v.title}</h3>
                <p className="text-base text-[--primary-light] leading-relaxed">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative h-[65vh] overflow-hidden">
        <img src={aboutImageSecondary} alt="Residential tower" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
        <div className="relative z-10 h-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col justify-end pb-20">
          <div className="glass rounded-2xl p-8 sm:p-10 lg:p-12 max-w-2xl">
            <Reveal>
              <h2 className="font-display text-4xl sm:text-5xl leading-[0.95] tracking-tight mb-8 text-[--primary]">
                Sell to us, or bring us your building.
              </h2>
              <Link to="/contact" data-testid="about-cta"
                className="btn-pill inline-flex items-center gap-2 bg-[--primary] text-white px-7 py-3.5 font-medium w-fit">
                Start a conversation <ArrowUpRight size={18} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
