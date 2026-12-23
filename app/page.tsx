import RecentWriting from "./recent-writing";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Writing", href: "#writing" },
  { label: "About", href: "#about" },
];

export default function Home() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <a href="/" className="site-mark">
          personal blog<span>.</span>
        </a>

        <nav className="navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section className="hero" id="about">
        <p className="eyebrow">A PERSONAL SPACE ON THE INTERNET</p>

        <h1>
          Thoughts, ideas,
          <br />
          and everything
          <br />
          <em>in between.</em>
        </h1>

        <p className="hero-description">
          A place for essays, observations, opinions, and things
          worth spending a little more time thinking about.
        </p>

        <a href="#writing" className="text-link">
          Explore the writing <span>↗</span>
        </a>
      </section>

      <section className="writing-section" id="writing">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE JOURNAL</p>
            <h2>Recent writing</h2>
          </div>

          <span className="section-note">A collection of thoughts.</span>
        </div>

        <RecentWriting />
      </section>

      <footer className="site-footer">
        <p>A small corner of the internet.</p>
        <p>Made with care.</p>
      </footer>
    </main>
  );
}