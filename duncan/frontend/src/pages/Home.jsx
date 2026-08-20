import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { RevealHeading, Reveal } from "@/components/Reveal";
import { site, chapters, stats, heroImage, portfolioImages } from "@/config/site";

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} data-testid="hero-section" className="relative min-h-screen w-full overflow-hidden">
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -z-5">
        <img src={heroImage} alt="Modern commercial building" className="w-full h-[115%] object-cover" />
      </motion.div>
      <div className="absolute inset-0 -z-5 bg-gradient-to-b from-white/50 via-white/30 to-white/80" />

      <motion.div style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 min-h-screen flex flex-col justify-center">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }}
          className="text-[--accent] text-xs sm:text-sm tracking-[0.3em] uppercase font-bold mb-6">
          {site.brandSuffix}
        </motion.p>

        <h1 className="font-display text-5xl sm:text-7xl md:text-[5.5rem] lg:text-[7rem] leading-[0.9] tracking-tighter"
          style={{ textShadow: "0 2px 30px rgba(255,255,255,0.8)" }}>
          <RevealHeading lines={["We manage", "space like it"]} delay={0.3} />
          <span className="reveal-mask">
            <motion.span className="block italic text-[--accent]"
              initial={{ y: "110%" }} animate={{ y: "0%" }}
              transition={{ duration: 0.9, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              matters.
            </motion.span>
          </span>
        </h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.9 }}
          className="mt-10 max-w-xl text-base sm:text-lg text-[--primary-light] leading-relaxed">
          A full-service real estate company. We acquire, manage and sell commercial and residential properties with precision, care and accountability.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.9 }}
          className="mt-10 flex flex-wrap gap-4">
          <Link to="/contact" data-testid="hero-cta-primary"
            className="btn-pill inline-flex items-center gap-2 bg-[--primary] text-white px-7 py-3.5 font-medium">
            Work with us <ArrowUpRight size={18} />
          </Link>
          <Link to="/about" data-testid="hero-cta-secondary"
            className="btn-pill inline-flex items-center gap-2 border border-black/15 px-7 py-3.5 font-medium text-[--primary] hover:bg-black/5">
            Our approach
          </Link>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[--muted]">
        <span className="text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}><ArrowDown size={16} /></motion.div>
      </motion.div>
    </section>
  );
};

const Chapter = ({ ch, index }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const reversed = index % 2 === 1;

  return (
    <div ref={ref} data-testid={`chapter-${ch.no}`}
      className={`grid lg:grid-cols-12 gap-8 lg:gap-12 items-center ${reversed ? "lg:[direction:rtl]" : ""}`}>
      <div className="lg:col-span-5 [direction:ltr]">
        <Reveal>
          <div className="glass rounded-2xl p-8 sm:p-10">
            <div className="flex items-center gap-4 mb-6">
              <span className="font-display text-[--accent] text-4xl sm:text-5xl">{ch.no}</span>
              <span className="h-px flex-1 bg-black/8" />
            </div>
            <h3 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[0.95] tracking-tight mb-5 text-[--primary]">
              {ch.title} <span className="italic text-[--muted]">{ch.titleItalic}</span>
            </h3>
            <p className="text-base text-[--primary-light] leading-relaxed max-w-lg mb-6">{ch.body}</p>
            <div className="flex flex-wrap gap-2">
              {ch.tags.map((t) => (
                <span key={t} className="text-xs uppercase tracking-widest border border-black/10 rounded-full px-3 py-1.5 text-[--muted]">{t}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
      <div className="lg:col-span-7 [direction:ltr]">
        <div className="grid grid-cols-2 gap-3">
          <div className="relative overflow-hidden rounded-xl aspect-[3/4] col-span-2 sm:col-span-1 shadow-lg shadow-black/5">
            <motion.img style={{ y: imgY }} src={ch.image} alt={`${ch.title} ${ch.titleItalic}`}
              className="absolute inset-0 w-full h-[112%] object-cover" />
          </div>
          <div className="relative overflow-hidden rounded-xl aspect-[3/4] hidden sm:block shadow-lg shadow-black/5">
            <img src={ch.secondaryImage} alt={`${ch.title} detail`} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
};

const PortfolioGallery = () => {
  const categories = [
    { label: "Commercial", images: portfolioImages.commercial },
    { label: "Residential", images: portfolioImages.residential },
    { label: "Interiors", images: portfolioImages.interiors },
  ];

  return (
    <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 py-28 lg:py-40">
      <Reveal>
        <p className="text-[--accent] text-xs tracking-[0.25em] uppercase font-bold mb-6">Portfolio</p>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[0.95] tracking-tight mb-16 text-[--primary] max-w-3xl">
          A look at the spaces <span className="italic text-[--muted]">we manage.</span>
        </h2>
      </Reveal>

      {categories.map((cat, ci) => (
        <div key={cat.label} className={ci > 0 ? "mt-16" : ""}>
          <Reveal delay={ci * 0.1}>
            <p className="text-xs uppercase tracking-widest text-[--muted] font-medium mb-6">{cat.label}</p>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cat.images.map((img, i) => (
              <Reveal key={img.src} delay={i * 0.08}>
                <div className="relative overflow-hidden rounded-xl aspect-[4/3] group shadow-md shadow-black/5">
                  <img src={img.src} alt={img.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
};

const Home = () => {
  return (
    <div data-testid="home-page">
      <Hero />

      <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 py-28 lg:py-40">
        <div className="glass rounded-3xl p-8 sm:p-12 lg:p-16">
          <Reveal><p className="text-[--accent] text-xs tracking-[0.25em] uppercase font-bold mb-10">Who we are</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight max-w-5xl text-[--primary]">
              {site.brand} is a real estate company built for the full lifecycle of a property. We buy, manage and sell{" "}
              <span className="italic text-[--muted]">commercial, mixed-use and residential</span> real estate.
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-8 mt-16 border-t border-black/5 pt-12">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.1}>
                <p className="font-display text-4xl sm:text-5xl mb-3 text-[--primary]">{s.value}</p>
                <p className="text-sm text-[--muted] uppercase tracking-widest">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pb-28 lg:pb-40 space-y-28 lg:space-y-40">
        {chapters.map((ch, i) => <Chapter key={ch.no} ch={ch} index={i} />)}
      </section>

      <PortfolioGallery />

      <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pb-32">
        <div className="glass-strong rounded-3xl px-8 py-24 lg:py-32 text-center">
          <Reveal>
            <p className="text-[--accent] text-xs tracking-[0.25em] uppercase font-bold mb-8">Ready when you are</p>
            <h2 className="font-display text-4xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tight mb-12 text-[--primary]">
              Let's manage your <span className="italic text-[--muted]">next chapter.</span>
            </h2>
            <Link to="/contact" data-testid="home-bottom-cta"
              className="btn-pill inline-flex items-center gap-2 bg-[--accent] text-white px-8 py-4 font-medium">
              Get in touch <ArrowUpRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Home;
