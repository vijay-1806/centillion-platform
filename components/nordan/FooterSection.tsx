import { c } from "@/lib/content";

export default function FooterSection() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <a className="wordmark" href="#top">
            CENTILLION LABS
          </a>
          <nav className="footer-nav" aria-label="Footer navigation">
            {c.footerLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {c.brand}. {c.legal}
          </p>
          <p>{c.email}</p>
        </div>
      </div>
    </footer>
  );
}
