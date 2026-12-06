import Link from "next/link";
import HomeConsultation from "@/components/HomeConsultation";
import InteractiveMap from "@/components/InteractiveMaps";

export default function Home() {
  return (
    <main>
      <header className="header wrap">
        <a className="brand" href="#inicio" aria-label="O Seringal - início">
          <span className="brand-mark" aria-hidden="true"><img src="/seringal-logo.webp" alt="" width="52" height="52" /></span>
          <span className="brand-copy">
            <strong>O SERINGAL</strong>
            <small>DADOS MINUCIOSOS DO SEU POLÍTICO FAVORITO (OU NÃO).</small>
          </span>
        </a>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-grid" />
        <div className="wrap hero-content">
          <span className="section-kicker">PORTAL INDEPENDENTE · ACRE</span>
          <h1>O Seringal.<br /><em>Política sem verniz.</em></h1>
          <p className="hero-lead">
            Dados minuciosos do seu político favorito (ou não). Consulte remuneração, atuação legislativa, equipe, gastos de gabinete e histórico de cada mandato, com fontes identificadas.
          </p>
          <HomeConsultation />
          <p className="hero-note">Independente de partidos. Cada informação deve estar vinculada ao político, ao mandato e à sua fonte documental.</p>
        </div>
      </section>

      <InteractiveMap />

      <section className="numbers wrap" aria-label="Abrangência do portal">
        <div className="numbers-intro">
          <span className="section-kicker">ABRANGÊNCIA</span>
          <strong>Mandatos a partir<br />de 2024.</strong>
        </div>
        <div className="number-item"><strong>22</strong><small>MUNICÍPIOS</small></div>
        <div className="number-item"><strong>03</strong><small>ESFERAS DE GOVERNO</small></div>
      </section>

      <footer>
        <div className="wrap footer-inner">
          <a className="brand footer-brand" href="#inicio">
            <span className="brand-mark" aria-hidden="true"><img src="/seringal-logo.webp" alt="" width="52" height="52" /></span>
            <span className="brand-copy"><strong>O SERINGAL</strong><small>DADOS MINUCIOSOS DO SEU POLÍTICO FAVORITO (OU NÃO).</small></span>
          </a>
          <p>Projeto independente · Acre, Brasil</p>
          <Link href="/metodologia">Metodologia e critérios</Link>
          <span className="copyright">© 2026 O Seringal</span>
        </div>
        <div className="wrap footer-disclaimer">Dados sujeitos à disponibilidade das fontes oficiais. A plataforma não substitui os canais oficiais de transparência.</div>
      </footer>
    </main>
  );
}
