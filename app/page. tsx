
"use client";

import { useMemo, useState } from "react";

const areas = [
  { icon: "♙", title: "Políticos", desc: "Consulte perfis, cargos e mandatos a partir de 2024.", href: "#politicos" },
  { icon: "▤", title: "Rankings", desc: "Compare por município, cargo e esfera de governo.", href: "#rankings" },
  { icon: "R$", title: "Gastos públicos", desc: "Acompanhe despesas, verbas e remunerações.", href: "#gastos" },
  { icon: "▦", title: "Cargos comissionados", desc: "Veja quantitativos e impacto financeiro no setor público.", href: "#comissionados" },
  { icon: "↗", title: "Avaliação", desc: "Indicadores transparentes para analisar cada mandato.", href: "#avaliacao" },
  { icon: "⌕", title: "Fiscalização", desc: "Consulte documentos, fontes e dados oficiais.", href: "#fiscalizacao" },
];

export default function Home() {
  const [term, setTerm] = useState("");
  const [scope, setScope] = useState("Todos os cargos");
  const [submitted, setSubmitted] = useState(false);
  const normalized = useMemo(() => term.trim(), [term]);

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <main>
      <div className="topline"><div className="wrap topline-inner"><span>PORTAL INDEPENDENTE DE ACOMPANHAMENTO POLÍTICO</span><span className="topline-right">ACRE · BRASIL <i className="live-dot" /> PROJETO EM CONSTRUÇÃO</span></div></div>
      <header className="header wrap">
        <a className="brand" href="#inicio" aria-label="Meu Político Favorito - início">
          <span className="brand-mark"><span>MP</span></span>
          <span className="brand-copy"><strong>MEU POLÍTICO <b>FAVORITO</b></strong><small>TRANSPARÊNCIA QUE APROXIMA</small></span>
        </a>
        <nav className="nav"><a href="#politicos">Políticos</a><a href="#rankings">Rankings</a><a href="#gastos">Gastos públicos</a><a href="#sobre">Sobre o projeto</a></nav>
        <a className="header-cta" href="#fiscalizacao">Explorar dados <span>↗</span></a>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-grid" />
        <div className="wrap hero-content">
          <div className="eyebrow"><span className="eyebrow-line" /> INFORMAÇÃO PÚBLICA. CONTROLE CIDADÃO.</div>
          <h1>Conheça. Compare.<br /><em>Fiscalize.</em></h1>
          <p className="hero-lead">Acompanhe quem exerce o poder público no Acre. Dados organizados, critérios transparentes e informação acessível para todos.</p>
          <form className="search-panel" onSubmit={search}>
            <label htmlFor="search-politician">ENCONTRE UM REPRESENTANTE</label>
            <div className="search-row">
              <div className="search-input-wrap"><span className="search-icon">⌕</span><input id="search-politician" value={term} onChange={(e) => { setTerm(e.target.value); setSubmitted(false); }} placeholder="Digite o nome do político ou município" /></div>
              <select aria-label="Filtrar por cargo" value={scope} onChange={(e) => setScope(e.target.value)}><option>Todos os cargos</option><option>Prefeito(a)</option><option>Vereador(a)</option><option>Deputado(a) estadual</option><option>Deputado(a) federal</option><option>Senador(a)</option><option>Governador(a)</option></select>
              <button type="submit">Pesquisar <span>→</span></button>
            </div>
            {submitted && <p className="search-feedback">A busca por “{normalized || "todos os representantes"}” em “{scope}” estará disponível quando cadastrarmos a base de dados.</p>}
          </form>
          <div className="hero-note"><span className="shield">◇</span> Independente de partidos. Comprometido com a transparência.</div>
        </div>
        <div className="hero-index">01 <span>/</span> 06</div>
      </section>

      <section className="numbers wrap" aria-label="Escopo do portal">
        <div className="numbers-intro"><span className="section-kicker">NOSSO ALCANCE</span><strong>Um panorama do<br />poder público acreano.</strong></div>
        <div className="number-item"><strong>2024<span>+</span></strong><small>INÍCIO DO RECORTE<br />DE MANDATOS</small></div>
        <div className="number-item"><strong>22</strong><small>MUNICÍPIOS<br />DO ACRE</small></div>
        <div className="number-item"><strong>03</strong><small>ESFERAS<br />DE GOVERNO</small></div>
        <div className="number-item"><strong>—</strong><small>DADOS EM<br />CADASTRAMENTO</small></div>
      </section>

      <section className="explore section-pad" id="politicos">
        <div className="wrap">
          <div className="section-heading"><div><span className="section-kicker">NAVEGUE PELO PORTAL</span><h2>Informação pública,<br /><em>sem complicação.</em></h2></div><p>Encontre informações sobre representantes, acompanhe recursos públicos e entenda como cada mandato atua.</p></div>
          <div className="area-grid">{areas.map((area, i) => <a className="area-card" href={area.href} key={area.title}><div className="area-top"><span className="area-icon">{area.icon}</span><span className="area-number">0{i + 1}</span></div><h3>{area.title}</h3><p>{area.desc}</p><span className="area-link">ACESSAR ÁREA <b>↗</b></span></a>)}</div>
        </div>
      </section>

      <section className="method" id="rankings">
        <div className="wrap method-inner"><div><span className="section-kicker light">NOSSO COMPROMISSO</span><h2>Transparência exige<br /><em>critério e responsabilidade.</em></h2></div><div className="method-copy"><p>O portal utilizará informações públicas e fontes identificadas. Cada indicador terá metodologia explicada, data de atualização e possibilidade de conferência na origem.</p><a href="#sobre">Entenda nossa metodologia <span>→</span></a></div></div>
      </section>

      <section className="data-preview section-pad" id="gastos">
        <div className="wrap preview-inner"><div><span className="section-kicker">DADOS EM CONSTRUÇÃO</span><h2>O acompanhamento<br />começa com <em>informação confiável.</em></h2><p>Estamos preparando a estrutura para reunir dados de mandatos, despesas, remunerações e cargos comissionados, sempre com referência às fontes oficiais.</p></div><div className="source-card"><div className="source-card-head"><span>PAINEL DE TRANSPARÊNCIA</span><span className="status-pill">EM PREPARAÇÃO</span></div><div className="source-row"><span>Mandatos cadastrados</span><b>—</b></div><div className="source-row"><span>Despesas consolidadas</span><b>—</b></div><div className="source-row"><span>Cargos comissionados</span><b>—</b></div><div className="source-row"><span>Fontes verificadas</span><b>—</b></div><div className="source-foot">Os indicadores serão exibidos após validação e integração das bases.</div></div></div>
      </section>

      <section className="about" id="sobre"><div className="wrap about-inner"><div className="about-symbol">MP<span>.</span></div><div><span className="section-kicker light">SOBRE O PROJETO</span><h2>Um portal cidadão.<br /><em>Uma visão independente.</em></h2><p>O Meu Político Favorito é uma iniciativa independente de acompanhamento político. Não representa partido, candidatura ou órgão público. Seu propósito é facilitar o acesso a informações e estimular o controle social.</p></div></div></section>

      <section className="final-cta" id="fiscalizacao"><div className="wrap final-inner"><div><span className="section-kicker">ACOMPANHE A CONSTRUÇÃO</span><h2>Mais transparência<br />começa com acesso.</h2></div><p>Estamos estruturando a plataforma. Em breve, você poderá consultar e comparar informações sobre a atuação pública no Acre.</p></div></section>

      <footer><div className="wrap footer-inner"><a className="brand footer-brand" href="#inicio"><span className="brand-mark"><span>MP</span></span><span className="brand-copy"><strong>MEU POLÍTICO <b>FAVORITO</b></strong><small>TRANSPARÊNCIA QUE APROXIMA</small></span></a><p>Projeto independente · Acre, Brasil</p><span className="copyright">© 2026 Meu Político Favorito</span></div><div className="wrap footer-disclaimer">As informações e avaliações serão acompanhadas de fontes, critérios e datas de atualização. A plataforma não substitui os canais oficiais de transparência.</div></footer>
    </main>
  );
}
