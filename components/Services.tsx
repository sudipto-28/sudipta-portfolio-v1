"use client";

import type { CSSProperties } from "react";
import SectionHead from "@/components/SectionHead";
import { SERVICE_SELECT_EVENT } from "@/components/siteData";
import { SECTIONS, SERVICES } from "@/lib/content";

export default function Services() {
  const head = SECTIONS.services;

  // Choosing a service fills it into the contact form and takes you there.
  function handleServiceSelect(serviceName: string) {
    window.dispatchEvent(
      new CustomEvent<string>(SERVICE_SELECT_EVENT, { detail: serviceName })
    );

    const url = new URL(window.location.href);
    url.searchParams.set("service", serviceName);
    url.hash = "contact";
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);

    const target = document.getElementById("contact");
    if (!target) return;

    const lenis = window.__lenis;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1 });
      return;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section id="services" className="section services" data-scene="4" data-alpha="0.34">
      <div className="wrap">
        <SectionHead
          eyebrow={head.eyebrow}
          title={head.title}
          accent={head.accent}
          lead={head.lead}
        />

        <div className="services__grid">
          {SERVICES.map((service, i) => (
            <div
              key={service.name}
              className="services__cell"
              data-reveal
              style={{ "--d": `${(i % 3) * 80}ms` } as CSSProperties}
            >
              <button
                type="button"
                className="service card"
                data-spot
                onClick={() => handleServiceSelect(service.name)}
              >
                <span className="service__top">
                  <span className="label">0{i + 1}</span>
                  <span className="service__mark" aria-hidden="true">
                    {service.mark}
                  </span>
                </span>
                <span className="service__name">{service.name}</span>
                <span className="service__desc">{service.desc}</span>
                <span className="service__items">
                  {service.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </span>
                <span className="service__foot">
                  <span className="label">{service.terms}</span>
                  <span className="service__go">
                    Enquire <span aria-hidden="true">→</span>
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
