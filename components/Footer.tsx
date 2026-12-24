import { CONTACT_EMAIL, NAV_LINKS, SOCIAL_LINKS, SocialIcon } from "@/components/siteData";
import { FOOTER } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="footer" data-scene="4" data-alpha="0.8" data-alpha-sm="0.45">
      <div className="wrap">
        <div className="footer__top">
          <p className="footer__tagline">{FOOTER.tagline}</p>
          <a className="btn btn--primary" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        <p className="footer__wordmark" aria-hidden="true">
          Sudipta Mondal
        </p>

        <div className="footer__bottom">
          <p className="label">
            {`© ${new Date().getFullYear()} Sudipta Mondal `}
            <span aria-hidden="true">·</span> {FOOTER.place}
          </p>
          <nav className="footer__links" aria-label="Footer">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
            <a href="#top">Back to top ↑</a>
          </nav>
          <div className="socials">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.title}>
                <SocialIcon id={s.id} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
