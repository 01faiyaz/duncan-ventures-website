import { Link } from "react-router-dom";
import { ArrowUpRight, Phone, Mail, MapPin } from "lucide-react";
import { site } from "@/config/site";
import { Reveal } from "@/components/Reveal";

const Footer = () => {
  return (
    <footer data-testid="site-footer" className="relative bg-white border-t border-black/5 pt-24 pb-10 overflow-hidden">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12 relative z-10">
        <Reveal>
          <div className="glass-strong rounded-3xl p-8 lg:p-14 mb-16">
            <div className="grid lg:grid-cols-12 gap-12">
              <div className="lg:col-span-7">
                <p className="text-[--accent] text-xs tracking-[0.25em] uppercase font-bold mb-6">Let's talk</p>
                <Link to="/contact" data-testid="footer-cta" className="group">
                  <h2 className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tight text-[--primary] group-hover:text-[--accent] transition-colors duration-500">
                    Start a<br /><span className="italic">conversation</span>
                    <ArrowUpRight className="inline ml-4 mb-4 transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2" size={48} />
                  </h2>
                </Link>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-6 lg:pt-4">
                {site.contact.phones.map((p) => (
                  <a key={p.number} href={`tel:${p.number}`} data-testid={`footer-phone-${p.label.toLowerCase()}`}
                    className="flex items-center gap-4 text-lg group">
                    <Phone size={18} className="text-[--accent] shrink-0" />
                    <span className="text-[--primary-light] group-hover:text-[--accent] transition-colors">
                      {p.number} <span className="text-sm text-[--muted]">({p.label})</span>
                    </span>
                  </a>
                ))}
                {site.contact.emails.map((email) => (
                  <a key={email} href={`mailto:${email}`} data-testid="footer-email"
                    className="flex items-center gap-4 text-lg group">
                    <Mail size={18} className="text-[--accent] shrink-0" />
                    <span className="text-[--primary-light] group-hover:text-[--accent] transition-colors">{email}</span>
                  </a>
                ))}
                <div className="flex items-start gap-4 text-lg" data-testid="footer-address">
                  <MapPin size={18} className="text-[--accent] mt-1.5 shrink-0" />
                  <span className="text-[--muted] whitespace-pre-line">{site.contact.address}</span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="pt-8 border-t border-black/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img src="/images/logo-icon.png" alt="" className="h-11 sm:h-14 w-auto" />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl text-[--primary]">{site.brand}</span>
              <span className="text-xs text-[--muted] uppercase tracking-widest hidden sm:inline">{site.brandSuffix}</span>
            </div>
          </div>
          <p className="text-xs text-[--muted]">&copy; {new Date().getFullYear()} {site.brandFull}. All rights reserved.</p>
        </div>
      </div>

      <div className="pointer-events-none select-none mt-16 relative z-0">
        <p className="font-display text-outline text-[18vw] leading-none tracking-tighter text-center whitespace-nowrap">{site.brand}</p>
      </div>
    </footer>
  );
};

export default Footer;
