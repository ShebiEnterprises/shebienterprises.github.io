/* eslint-disable @next/next/no-html-link-for-pages -- main-site URLs outside this Next basePath */
export function SiteFooter() {
  return (
    <>
      <footer className="footer">
        <div className="footer-main">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-col footer-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo/DarkTheme.svg"
                  alt="Shebi Enterprises"
                  height={50}
                  width={180}
                  loading="lazy"
                />
                <p>
                  Mumbai&apos;s most trusted cladding and glazing contractor since 2005.
                  Delivering facade excellence to India&apos;s top developers for 20 years.
                </p>
                <div className="footer-social">
                  <a
                    href="https://www.facebook.com/shebienterprises"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <i className="fab fa-facebook-f" />
                  </a>
                  <a
                    href="https://www.instagram.com/shebi.enterprises"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                  >
                    <i className="fab fa-instagram" />
                  </a>
                  <a
                    href="https://www.linkedin.com/company/shebienterprises"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <i className="fab fa-linkedin-in" />
                  </a>
                  <a
                    href="https://wa.me/917738479381"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                  >
                    <i className="fab fa-whatsapp" />
                  </a>
                </div>
              </div>
              <div className="footer-col">
                <h4>Our Services</h4>
                <ul>
                  <li>
                    <a href="/services/">All services</a>
                  </li>
                  <li>
                    <a href="/ourservice/acpcladding/">ACP Cladding</a>
                  </li>
                  <li>
                    <a href="/ourservice/glazingwork/">Glazing Works</a>
                  </li>
                  <li>
                    <a href="/ourservice/stonewetcladding/">Stone Cladding</a>
                  </li>
                  <li>
                    <a href="/ourservice/unitised-curtain-wall/">Unitised Curtain Wall</a>
                  </li>
                  <li>
                    <a href="/ourservice/retrofit-recladding/">Retrofit &amp; Recladding</a>
                  </li>
                  <li>
                    <a href="/ourservice/facade-maintenance/">Facade Maintenance</a>
                  </li>
                  <li>
                    <a href="/ourservice/facade-design-assist/">Design-Assist</a>
                  </li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Quick Links</h4>
                <ul>
                  <li>
                    <a href="/">Home</a>
                  </li>
                  <li>
                    <a href="/about/">About Us</a>
                  </li>
                  <li>
                    <a href="/products/">Products Catalog</a>
                  </li>
                  <li>
                    <a href="/products/export-import/">Export &amp; Import</a>
                  </li>
                  <li>
                    <a href="/products/tools/estimator/">Price Estimator</a>
                  </li>
                  <li>
                    <a href="/portfolio/">Our Projects</a>
                  </li>
                  <li>
                    <a href="/blog/">Blog</a>
                  </li>
                  <li>
                    <a href="/careers/">Careers</a>
                  </li>
                  <li>
                    <a href="/contact/">Contact Us</a>
                  </li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Contact Us</h4>
                <div className="footer-contact">
                  <div className="contact-item">
                    <i className="fas fa-phone" />
                    <div>
                      <a href="tel:+919321598252">+91 9321598252</a>
                      <br />
                      <a href="tel:+917738479381">+91 7738479381</a>
                    </div>
                  </div>
                  <div className="contact-item">
                    <i className="fas fa-envelope" />
                    <a href="mailto:info@shebienterprises.com">info@shebienterprises.com</a>
                  </div>
                  <div className="contact-item">
                    <i className="fab fa-whatsapp" />
                    <a
                      href="https://wa.me/917738479381?text=Hi%20Shebi%20Enterprises%2C%20I%20need%20a%20quote."
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Chat on WhatsApp
                    </a>
                  </div>
                  <div className="contact-item">
                    <i className="fas fa-map-marker-alt" />
                    <span>Mumbai, Maharashtra, India</span>
                  </div>
                </div>
                <a
                  href="/contact/"
                  className="btn btn-primary"
                  style={{ marginTop: 20, width: "100%", justifyContent: "center" }}
                >
                  Get Free Quote
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>
              © 2026 Shebi Enterprises. All Rights Reserved. Founded by Jerald Francis.
            </p>
            <p>
              <a href="/">Home</a> | <a href="/services/">Services</a> |{" "}
              <a href="/products/">Products</a> | <a href="/portfolio/">Projects</a> |{" "}
              <a href="/contact/">Contact</a>
            </p>
          </div>
        </div>
      </footer>

      <a
        href="https://wa.me/917738479381?text=Hi%20Shebi%20Enterprises%2C%20I%20would%20like%20to%20request%20a%20free%20quote."
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <i className="fab fa-whatsapp" />
        <span className="whatsapp-tooltip">Get Free Quote</span>
      </a>
    </>
  );
}
