/* eslint-disable @next/next/no-html-link-for-pages -- main-site URLs outside this Next basePath */
"use client";

import { useEffect } from "react";

export function SiteHeader() {
  useEffect(() => {
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburger");
    const mobileMenu = document.getElementById("mobileMenu");

    const onScroll = () => {
      if (!navbar) return;
      if (window.scrollY > 40) navbar.classList.add("scrolled");
      else navbar.classList.add("scrolled"); // inner pages stay solid
    };

    const toggle = () => {
      const open = mobileMenu?.classList.toggle("open");
      hamburger?.setAttribute("aria-expanded", open ? "true" : "false");
      hamburger?.classList.toggle("active", !!open);
    };

    onScroll();
    window.addEventListener("scroll", onScroll);
    hamburger?.addEventListener("click", toggle);
    mobileMenu?.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        hamburger?.classList.remove("active");
        hamburger?.setAttribute("aria-expanded", "false");
      }),
    );

    return () => {
      window.removeEventListener("scroll", onScroll);
      hamburger?.removeEventListener("click", toggle);
    };
  }, []);

  return (
    <header className="navbar scrolled" id="navbar">
      <div className="container navbar-inner">
        <a href="/" className="navbar-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/LightTheme.svg"
            alt="Shebi Enterprises Logo"
            className="logo-dark"
            height={50}
            width={180}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/DarkTheme.svg"
            alt="Shebi Enterprises Logo"
            className="logo-light"
            height={50}
            width={180}
          />
        </a>
        <nav className="navbar-links">
          <a href="/">Home</a>
          <div className="nav-dropdown">
            <a href="/services/">
              Services <i className="fas fa-chevron-down" />
            </a>
            <div className="dropdown-menu dropdown-menu-grouped">
              <div className="dropdown-group">
                <span className="dropdown-group-label">Cladding</span>
                <a href="/ourservice/stonewetcladding/">Stone Wet Cladding</a>
                <a href="/ourservice/stonedrycladding/">Stone Dry Cladding</a>
                <a href="/ourservice/acpcladding/">ACP Cladding</a>
                <a href="/ourservice/hpl-solid-aluminium-cladding/">
                  HPL &amp; Solid Aluminium Cladding
                </a>
                <a href="/ourservice/grc-gfrc-decorative-facade/">
                  GRC / GFRC Decorative Facades
                </a>
                <a href="/ourservice/open-joint-stone-rainscreen/">
                  Open-Joint Stone Rainscreen
                </a>
                <a href="/ourservice/retrofit-recladding/">Retrofit &amp; Recladding</a>
              </div>
              <div className="dropdown-group">
                <span className="dropdown-group-label">Glazing</span>
                <a href="/ourservice/glazingwork/">Glazing Works</a>
                <a href="/ourservice/unitised-curtain-wall/">Unitised Curtain Wall</a>
                <a href="/ourservice/structuralglass/">Structural Glass</a>
                <a href="/ourservice/spiderglazing/">Spider Glazing</a>
                <a href="/ourservice/spandrel-shadow-box-glass/">
                  Spandrel &amp; Shadow-Box Glass
                </a>
                <a href="/ourservice/aluminium-windows-doors/">
                  Aluminium Windows &amp; Doors
                </a>
                <a href="/ourservice/balcony-terrace-glass-enclosures/">
                  Balcony &amp; Terrace Glass Enclosures
                </a>
              </div>
              <div className="dropdown-group">
                <span className="dropdown-group-label">Metalwork</span>
                <a href="/ourservice/fabricationwork/">Fabrication Works</a>
                <a href="/ourservice/aluminium-louvres-sunscreens/">
                  Aluminium Louvres &amp; Sunscreens
                </a>
                <a href="/ourservice/entrance-portals-metalwork/">
                  Entrance Portals &amp; Feature Metalwork
                </a>
                <a href="/ourservice/glass-railings-balustrades/">
                  Glass Railings &amp; Balustrades
                </a>
                <a href="/ourservice/canopy-dropoff-packages/">
                  Entrance Canopy &amp; Drop-off Packages
                </a>
                <a href="/ourservice/skylights-canopies/">Skylights &amp; Canopies</a>
              </div>
              <div className="dropdown-group">
                <span className="dropdown-group-label">Lifecycle</span>
                <a href="/ourservice/facade-maintenance/">Facade Maintenance</a>
                <a href="/ourservice/sealant-joint-rehabilitation-amc/">
                  Sealant &amp; Joint Rehabilitation (AMC)
                </a>
                <a href="/ourservice/facade-survey-leak-diagnosis/">
                  Facade Survey &amp; Leak Diagnosis
                </a>
                <a href="/ourservice/acp-cladding-cleaning-restoration/">
                  ACP Cladding Cleaning &amp; Restoration
                </a>
              </div>
              <div className="dropdown-group">
                <span className="dropdown-group-label">Design-assist</span>
                <a href="/ourservice/facade-design-assist/">Facade Design-Assist</a>
                <a href="/ourservice/facade-mockups-sample-walls/">
                  Facade Mock-ups &amp; Sample Walls
                </a>
                <a href="/ourservice/fire-rated-facade-systems/">
                  Fire-Rated Facade Systems
                </a>
              </div>
            </div>
          </div>
          <a href="/products/" className="active">
            Products
          </a>
          <a href="/portfolio/">Projects</a>
          <a href="/about/">About</a>
          <a href="/blog/">Blog</a>
          <a href="/contact/">Contact</a>
        </nav>
        <div className="navbar-actions">
          <a href="/contact/" className="btn btn-primary navbar-cta">
            Get Free Quote
          </a>
          <button
            className="hamburger"
            id="hamburger"
            type="button"
            aria-label="Menu"
            aria-expanded="false"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
      <div className="mobile-menu" id="mobileMenu">
        <div className="mobile-menu-inner">
          <a href="/">Home</a>
          <a href="/services/">Services</a>
          <a href="/products/">Products</a>
          <a href="/portfolio/">Projects</a>
          <a href="/about/">About</a>
          <a href="/blog/">Blog</a>
          <a href="/contact/">Contact</a>
          <a href="/contact/" className="btn btn-primary">
            Get Free Quote
          </a>
        </div>
      </div>
    </header>
  );
}
