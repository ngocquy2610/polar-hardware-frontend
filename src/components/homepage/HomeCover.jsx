export default function HomeCover() {
  return (
    <section aria-labelledby="cover-title" className="home-cover">
      <img
        alt="A colorful custom-built gaming PC and monitor on a desk"
        className="cover-image"
        src="/cover.jpg"
      />
      <div aria-hidden="true" className="cover-shade" />
      <div className="cover-copy">
        <p className="cover-kicker">
          <span /> Made for the way you play
        </p>
        <h1 id="cover-title">
          Make room
          <br />
          for more.
        </h1>
        <p className="cover-description">
          Powerful parts, considered peripherals, and the little upgrades that
          change everything.
        </p>
        <a className="cover-cta" href="#product-catalog">
          Explore the collection <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="cover-index" aria-hidden="true">
        <span>01</span>
        <i />
        <span>04</span>
      </div>
      <p className="cover-caption">
        POWER YOUR EVERYDAY <span> / </span> EST. FOR ENTHUSIASTS
      </p>
    </section>
  );
}
