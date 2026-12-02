"use client";

import { useState } from "react";
import InteractiveMaps from "@/components/InteractiveMaps";

const municipalities = [
  "Acrelândia", "Assis Brasil", "Brasiléia", "Bujari", "Capixaba",
  "Cruzeiro do Sul", "Epitaciolândia", "Feijó", "Jordão", "Mâncio Lima",
  "Manoel Urbano", "Marechal Thaumaturgo", "Plácido de Castro", "Porto Acre",
  "Porto Walter", "Rio Branco", "Rodrigues Alves", "Santa Rosa do Purus",
  "Sena Madureira", "Senador Guiomard", "Tarauacá", "Xapuri"
];

const municipalInstitutions = [
  { title: "Prefeitura Municipal", detail: "Prefeito e administração municipal", href: "#prefeitura" },
  { title: "Câmara Municipal", detail: "Vereadores e atividade legislativa", href: "#camara" },
];

const stateInstitutions = [
  { title: "Governo do Estado", detail: "Governador e administração estadual", href: "#governo" },
  { title: "Assembleia Legislativa", detail: "Deputados estaduais e atividade parlamentar", href: "#aleac" },
  { title: "Câmara dos Deputados", detail: "Deputados federais eleitos pelo Acre", href: "#camara-federal" },
  { title: "Senado Federal", detail: "Senadores representantes do Acre", href: "#senado" },
];


function BananaBunch({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-label="Ícone de uma banana amarela" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bananaSkin" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#FFF27A" />
          <stop offset="0.48" stopColor="#FFD92F" />
          <stop offset="1" stopColor="#E9A91B" />
        </linearGradient>
        <linearGradient id="bananaLight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF8B5" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF8B5" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M16 18 C19 15 23 14 27 15 C35 37 48 54 66 62 C74 66 82 66 89 62 C88 68 84 74 78 78 C65 87 47 82 33 70 C19 58 10 39 10 25 C10 22 12 19 16 18 Z" fill="url(#bananaSkin)" stroke="#8D6817" strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M17 22 C22 43 38 65 57 74 C65 78 74 78 81 73 C72 83 58 82 45 74 C28 63 15 42 13 27 C13 24 14 22 17 22 Z" fill="url(#bananaLight)" />
      <path d="M15 19 L11 13 L15 9 L21 14 L25 15 L24 20 Z" fill="#557A32" stroke="#365126" strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M87 61 L93 59 L95 64 L90 69 L85 70 Z" fill="#6D4725" stroke="#4B351F" strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M23 27 C30 46 44 61 61 68" fill="none" stroke="#FFF9C8" strokeWidth="2.6" strokeLinecap="round" opacity="0.75"/>
      <path d="M35 69 C47 80 65 84 77 76" fill="none" stroke="#C88B16" strokeWidth="1.3" strokeLinecap="round" opacity="0.7"/>
    </svg>
  );
}

export default function Home() {
  const [scope, setScope] = useState<"municipio" | "estado" | "">("");
  const [municipality, setMunicipality] = useState("");

  const institutions = scope === "municipio" ? municipalInstitutions : stateInstitutions;

  return (
    <main>
      <div className="topline">
        <div className="wrap topline-inner">
          <span>PORTAL INDEPENDENTE DE ACOMPANHAMENTO POLÍTICO</span>
          
        </div>
      </div>

      <header className="header wrap">
        <a className="brand" href="#inicio" aria-label="Banco de Dados Políticos AC - início">
          <span className="brand-mark"><BananaBunch /></span>
          <span className="brand-copy">
            <strong>BANCO DE DADOS <b>POLÍTICOS AC</b></strong>
            <small>TRANSPARÊNCIA E CONTROLE CIDADÃO</small>
          </span>
        </a>
        <nav className="nav">
          <a href="#consulta">Consultar políticos</a>
          <a href="#metodologia">Metodologia</a>
          <a href="#sobre">Sobre o projeto</a>
        </nav>
        
      </header>

      <section className="hero" id="inicio">
        <div className="hero-grid" />
        <div className="wrap hero-content">
          
          <h1>Conheça. Compare.<br /><em>Fiscalize.</em></h1>
          <p className="hero-lead">
            Consulte os representantes eleitos do Acre, acompanhe seus mandatos e compare informações por município, cargo e esfera de governo.
          </p>

          <div className="search-panel" id="consulta">
            <label>COMECE SUA CONSULTA</label>
            <div className="scope-picker">
              <button type="button" className={`scope-option ${scope === "municipio" ? "selected" : ""}`} onClick={() => { setScope("municipio"); setMunicipality(""); }}>
                <strong>Município</strong>
                <span>Prefeito e vereadores</span>
              </button>
              <button type="button" className={`scope-option ${scope === "estado" ? "selected" : ""}`} onClick={() => { setScope("estado"); setMunicipality(""); }}>
                <strong>Estado do Acre</strong>
                <span>Governador, deputados e senadores</span>
              </button>
            </div>

            {scope === "municipio" && (
              <div className="selection-panel">
                <label htmlFor="municipality">SELECIONE O MUNICÍPIO</label>
                <select id="municipality" value={municipality} onChange={(e) => setMunicipality(e.target.value)}>
                  <option value="">Escolha um município</option>
                  {municipalities.map((item) => <option key={item} value={item.trim()}>{item.trim()}</option>)}
                </select>
              </div>
            )}

            {scope === "estado" && (
              <div className="selection-panel">
                <p>Selecione a instituição para consultar os representantes estaduais e federais eleitos pelo Acre.</p>
              </div>
            )}

            {scope !== "" && (scope === "estado" || municipality !== "") && (
              <div className="institution-grid">
                {institutions.map((item) => (
                  <a className="institution-card" href={scope === "municipio" ? `/consulta?scope=municipio&municipio=${encodeURIComponent(municipality)}&office=${encodeURIComponent(item.title === "Prefeitura Municipal" ? "prefeito" : "vereador")}` : `/consulta?scope=estado&office=${encodeURIComponent(item.title === "Governo do Estado" ? "governador" : item.title === "Assembleia Legislativa" ? "deputado estadual" : item.title === "Câmara dos Deputados" ? "deputado federal" : "senador")}`} key={item.title}>
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                    {scope === "municipio" && <small>{municipality}</small>}
                    <b>Consultar representantes ↗</b>
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="hero-note"><span className="shield">◇</span> Independente de partidos. Comprometido com a transparência.</div>
        </div>
        <div className="hero-index">01 <span>/</span> 04</div>
      </section>

      <InteractiveMaps />

      <section className="numbers wrap" aria-label="Abrangência do portal">
        <div className="numbers-intro">
          <span className="section-kicker">NOSSO ALCANCE</span>
          <strong>Mandatos acompanhados<br />a partir de 2024.</strong>
        </div>
        <div className="number-item"><strong>2024<span>+</span></strong><small>RECORTE INICIAL<br />DOS MANDATOS</small></div>
        <div className="number-item"><strong>22</strong><small>MUNICÍPIOS<br />DO ACRE</small></div>
        <div className="number-item"><strong>03</strong><small>ESFERAS<br />DE GOVERNO</small></div>
        <div className="number-item"><strong>0–10</strong><small>ESCALA DE<br />AVALIAÇÃO POPULAR</small></div>
      </section>

      <section className="explore section-pad" id="metodologia">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <span className="section-kicker">COMO OS DADOS SERÃO ORGANIZADOS</span>
              <h2>Informação pública,<br /><em>com contexto e critério.</em></h2>
            </div>
            <p>O perfil de cada político reunirá informações do mandato, atividade institucional, histórico político e fontes para conferência.</p>
          </div>
          <div className="area-grid">
            <article className="area-card">
              <div className="area-top"><span className="area-icon">01</span><span className="area-number">MANDATO</span></div>
              <h3>Atuação institucional</h3>
              <p>Projetos apresentados, tramitação, aprovações, leis sancionadas, votações, presença e requerimentos, conforme o cargo.</p>
            </article>
            <article className="area-card">
              <div className="area-top"><span className="area-icon">02</span><span className="area-number">RECURSOS</span></div>
              <h3>Estrutura e custos</h3>
              <p>Quantitativos e custos agregados de cargos comissionados e estruturas de gabinete ou secretaria, sem exposição individual de servidores.</p>
            </article>
            <article className="area-card">
              <div className="area-top"><span className="area-icon">03</span><span className="area-number">CONTROLE</span></div>
              <h3>Fontes e verificação</h3>
              <p>Agência responsável, período, link da fonte, data de consulta e situação de verificação de cada informação.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="method">
        <div className="wrap method-inner">
          <div>
            <span className="section-kicker light">CRITÉRIOS DE TRANSPARÊNCIA</span>
            <h2>Dados oficiais e avaliação<br /><em>não são a mesma coisa.</em></h2>
          </div>
          <div className="method-copy">
            <p>O portal distinguirá propostas apresentadas, projetos aprovados e leis efetivamente sancionadas. Indicadores oficiais serão separados da avaliação editorial e da opinião dos cidadãos.</p>
            <p>Informação ausente será identificada como não disponível, nunca apresentada como zero. Rankings por município, cargo e esfera terão metodologia pública.</p>
          </div>
        </div>
      </section>

      <section className="data-preview section-pad">
        <div className="wrap preview-inner">
          <div>
            <span className="section-kicker">RECORTE TEMPORAL</span>
            <h2>Mandatos a partir<br />de <em>2024.</em></h2>
            <p>A plataforma organizará os mandatos e seus históricos, permitindo acompanhar mudanças de partido, sucessões, interrupções e encerramentos, com referência às fontes consultadas.</p>
          </div>
          <div className="source-card">
            <div className="source-card-head"><span>PADRÃO DE PUBLICAÇÃO</span><span className="status-pill">METODOLOGIA</span></div>
            <div className="source-row"><span>Fonte identificada</span><b>Obrigatória</b></div>
            <div className="source-row"><span>Período de referência</span><b>Informado</b></div>
            <div className="source-row"><span>Data de atualização</span><b>Informada</b></div>
            <div className="source-row"><span>Verificação</span><b>Identificada</b></div>
            <div className="source-foot">Os dados serão publicados após conferência da origem e do contexto.</div>
          </div>
        </div>
      </section>

      <section className="about" id="sobre">
        <div className="wrap about-inner">
          <div className="about-symbol"><BananaBunch /></div>
          <div>
            <span className="section-kicker light">SOBRE O PROJETO</span>
            <h2>Independente de partidos.<br /><em>Comprometido com o Acre.</em></h2>
            <p>O Banco de Dados Políticos AC é uma iniciativa independente de transparência e acompanhamento dos mandatos políticos no Acre. Não possui vínculo partidário ou institucional. Seu objetivo é organizar informações públicas, facilitar comparações e fortalecer o controle social.</p>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="wrap final-inner">
          <div>
            <span className="section-kicker">BANCO DE DADOS POLÍTICOS AC</span>
            <h2>Conhecimento público<br />para fiscalização cidadã.</h2>
          </div>
          <p>Consulte os representantes por município, cargo e esfera de governo. A base será ampliada progressivamente, com fontes e critérios disponíveis para conferência.</p>
        </div>
      </section>

      <footer>
        <div className="wrap footer-inner">
          <a className="brand footer-brand" href="#inicio">
            <span className="brand-mark"><BananaBunch /></span>
            <span className="brand-copy"><strong>BANCO DE DADOS <b>POLÍTICOS AC</b></strong><small>TRANSPARÊNCIA E CONTROLE CIDADÃO</small></span>
          </a>
          <p>Projeto independente · Acre, Brasil</p>
          <span className="copyright">© 2026 Banco de Dados Políticos AC</span>
        </div>
        <div className="wrap footer-disclaimer">As informações serão acompanhadas de fontes, critérios, períodos e datas de atualização. A plataforma não substitui os canais oficiais de transparência.</div>
      </footer>
    </main>
  );
}
