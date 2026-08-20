import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, ArrowUpRight, Check } from "lucide-react";
import { toast } from "sonner";
import { RevealHeading, Reveal } from "@/components/Reveal";
import { site } from "@/config/site";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error("Please fill in your name, email and message."); return; }
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/inquiries`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!res.ok) throw new Error("failed");
      setDone(true);
      toast.success("Thank you. We'll be in touch shortly.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) { toast.error("Something went wrong. Please try again or email us directly."); }
    finally { setLoading(false); }
  };

  return (
    <div data-testid="contact-page">
      <section className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pt-40 lg:pt-52 pb-24">
        <Reveal><p className="text-[--accent] text-xs tracking-[0.25em] uppercase font-bold mb-8">Contact</p></Reveal>
        <h1 className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.9] tracking-tighter mb-20 text-[--primary]">
          <RevealHeading lines={["Let's start a"]} delay={0.2} />
          <span className="reveal-mask">
            <motion.span className="block italic text-[--accent]" initial={{ y: "110%" }} animate={{ y: "0%" }}
              transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}>conversation.</motion.span>
          </span>
        </h1>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="glass rounded-2xl p-8 lg:p-10 space-y-8">
              <Reveal><p className="text-lg text-[--primary-light] leading-relaxed">Tell us about your property or portfolio. We read every message and reply personally.</p></Reveal>

              <div className="space-y-6">
                {site.contact.phones.map((p, i) => (
                  <Reveal key={p.number} delay={i * 0.08}>
                    <a href={`tel:${p.number}`} data-testid={`contact-phone-${p.label.toLowerCase()}`} className="flex items-start gap-4 group">
                      <Phone size={20} className="text-[--accent] mt-1 shrink-0" />
                      <div>
                        <p className="text-xs uppercase tracking-widest text-[--muted] mb-1">{p.label} Phone</p>
                        <p className="text-base text-[--primary] group-hover:text-[--accent] transition-colors">{p.number}</p>
                      </div>
                    </a>
                  </Reveal>
                ))}

                {site.contact.emails.map((email, i) => (
                  <Reveal key={email} delay={(site.contact.phones.length + i) * 0.08}>
                    <a href={`mailto:${email}`} data-testid="contact-email" className="flex items-start gap-4 group">
                      <Mail size={20} className="text-[--accent] mt-1 shrink-0" />
                      <div>
                        <p className="text-xs uppercase tracking-widest text-[--muted] mb-1">Email</p>
                        <p className="text-base text-[--primary] group-hover:text-[--accent] transition-colors">{email}</p>
                      </div>
                    </a>
                  </Reveal>
                ))}

                <Reveal delay={0.4}>
                  <div className="flex items-start gap-4" data-testid="contact-address">
                    <MapPin size={20} className="text-[--accent] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[--muted] mb-1">Office</p>
                      <p className="text-base text-[--primary] whitespace-pre-line">{site.contact.address}</p>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <Reveal delay={0.2}>
              {done ? (
                <div data-testid="contact-success" className="glass-strong rounded-2xl p-12 flex flex-col items-start gap-6">
                  <span className="w-14 h-14 rounded-full bg-[--accent] flex items-center justify-center"><Check size={26} className="text-white" /></span>
                  <h3 className="font-display text-3xl text-[--primary]">Message received.</h3>
                  <p className="text-[--primary-light] max-w-md">Thank you for reaching out to {site.brandFull}. We'll get back to you within one business day.</p>
                  <button data-testid="contact-reset" onClick={() => setDone(false)}
                    className="btn-pill glass glass-hover px-6 py-3 text-sm text-[--primary]">Send another</button>
                </div>
              ) : (
                <form onSubmit={submit} data-testid="contact-form" className="glass rounded-2xl p-8 sm:p-10 lg:p-12 space-y-10">
                  <div className="grid sm:grid-cols-2 gap-10">
                    <div>
                      <label className="text-xs uppercase tracking-widest text-[--muted]">Name *</label>
                      <input data-testid="contact-input-name" className="field mt-2" value={form.name} onChange={update("name")} placeholder="Your name" />
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-widest text-[--muted]">Email *</label>
                      <input data-testid="contact-input-email" type="email" className="field mt-2" value={form.email} onChange={update("email")} placeholder="you@company.com" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-widest text-[--muted]">Phone</label>
                    <input data-testid="contact-input-phone" className="field mt-2" value={form.phone} onChange={update("phone")} placeholder="Optional" />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-widest text-[--muted]">How can we help? *</label>
                    <textarea data-testid="contact-input-message" className="field mt-2 resize-none" rows={4} value={form.message} onChange={update("message")} placeholder="Tell us about your property or portfolio..." />
                  </div>
                  <button data-testid="contact-submit" type="submit" disabled={loading}
                    className="btn-pill inline-flex items-center gap-2 bg-[--primary] text-white px-8 py-4 font-medium disabled:opacity-50">
                    {loading ? "Sending..." : "Send message"} <ArrowUpRight size={18} />
                  </button>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
