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
          <strong>Mandatos de 2024<br />a 2026.</strong>
        </div>
        <div className="number-item"><strong>22</strong><small>MUNICÍPIOS</small></div>
        <div className="number-item"><strong>03</strong><small>ESFERAS DE GOVERNO</small></div>
      </section>

      <section className="portal-links-section wrap" aria-label="Bases públicas do portal">
        <span className="section-kicker">CONSULTA PÚBLICA</span>
        <h2>Explore os dados</h2>
        <p>Informações disponíveis para leitura pública, organizadas por tema e com indicação da situação de cada registro.</p>
        <div className="portal-links">
          <Link href="/consulta"><strong>Políticos e mandatos</strong><small>Perfis, cargos e histórico de mandatos.</small></Link>
          <Link href="/vereadores"><strong>Vereadores</strong><small>Representantes municipais e legislaturas.</small></Link>
          <Link href="/eleicoes/2024"><strong>Eleitos em 2024</strong><small>Os 241 vereadores eleitos nas 22 cidades do Acre.</small></Link>
          <Link href="/eleicoes/2026"><strong>Eleitos em 2026</strong><small>Governadora, senadores e deputados do Acre.</small></Link>
          <Link href="/pessoal"><strong>Pessoal e equipes</strong><small>Quantitativos agregados e custos informados.</small></Link>
          <Link href="/emendas"><strong>Emendas parlamentares</strong><small>Valores publicados, entidades e destinações.</small></Link>
          <Link href="/despesas"><strong>Despesas públicas</strong><small>Execução orçamentária e registros de despesas.</small></Link>
          <Link href="/obras"><strong>Obras públicas</strong><small>Projetos, situação, prazos e valores disponíveis.</small></Link>
          <Link href="/contratos"><strong>Contratos públicos</strong><small>Objeto, fornecedor, órgão e valor contratado.</small></Link>
          <Link href="/fiscalizacao"><strong>Fiscalização</strong><small>Itens de acompanhamento e controle público.</small></Link>
          <Link href="/metodologia"><strong>Metodologia</strong><small>Critérios de coleta, validação e leitura dos dados.</small></Link>
        </div>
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
