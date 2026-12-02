"use client";

import Link from "next/link";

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
  { title: "Prefeitura Municipal", detail: "Prefeito e administração municipal", office: "prefeito" },
  { title: "Câmara Municipal", detail: "Vereadores e atividade legislativa", office: "vereador" },
];

const stateInstitutions = [
  { title: "Governo do Estado", detail: "Governador e administração estadual", office: "governador" },
  { title: "Assembleia Legislativa", detail: "Deputados estaduais", office: "deputado estadual" },
  { title: "Câmara dos Deputados", detail: "Deputados federais do Acre", office: "deputado federal" },
  { title: "Senado Federal", detail: "Senadores do Acre", office: "senador" },
];

export default function Home() {
  const [scope, setScope] = useState<"municipio" | "estado" | "">("");
  const [municipality, setMunicipality] = useState("");

  const institutions = scope === "municipio" ? municipalInstitutions : stateInstitutions;

  return (
    <main>
      <header className="header wrap">
        <a className="brand" href="#inicio" aria-label="Observatório Político do Acre - início">
          <span className="brand-mark" aria-hidden="true"><span style={{fontWeight: 800, fontSize: 17}}>OP</span></span>
          <span className="brand-copy">
            <strong>OBSERVATÓRIO <b>POLÍTICO DO ACRE</b></strong>
            <small>BASE PÚBLICA DE MANDATOS E FISCALIZAÇÃO</small>
          </span>
        </a>
        <nav className="nav">
          <a href="#consulta">Consultar</a>
          <a href="/ranking">Ranking</a>\n          <a href="/vereadores">Vereadores</a>
          <a href="/fiscalizacao">Fiscalização</a>
          <a href="/metodologia">Metodologia</a>
          <a href="/pessoal">Pessoal</a>
        </nav>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-grid" />
        <div className="wrap hero-content">
          <span className="section-kicker">PORTAL INDEPENDENTE · ACRE</span>
          <h1>Informação pública.<br /><em>Fiscalização cidadã.</em></h1>
          <p className="hero-lead">
            Consulte representantes, mandatos e informações públicas por município, cargo e esfera de governo.
          </p>

          <div className="search-panel" id="consulta">
            <label>CONSULTAR REPRESENTANTES</label>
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
                <label htmlFor="municipality">MUNICÍPIO</label>
                <select id="municipality" value={municipality} onChange={(e) => setMunicipality(e.target.value)}>
                  <option value="">Selecione um município</option>
                  {municipalities.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
            )}

            {scope === "estado" && (
              <div className="selection-panel">
                <p>Escolha a instituição que deseja consultar.</p>
              </div>
            )}

            {scope !== "" && (scope === "estado" || municipality !== "") && (
              <div className="institution-grid">
                {institutions.map((item) => (
                  <a className="institution-card" href={scope === "municipio" ? `/consulta?scope=municipio&municipio=${encodeURIComponent(municipality)}&office=${encodeURIComponent(item.office)}` : `/consulta?scope=estado&office=${encodeURIComponent(item.office)}`} key={item.title}>
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                    {scope === "municipio" && <small>{municipality}</small>}
                    <b className="institution-link">Consultar</b>
                  </a>
                ))}
              </div>
            )}
          </div>
          <p className="hero-note">Independente de partidos. Fontes identificadas e registros em conferência.</p>
        </div>
      </section>

      <InteractiveMaps />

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
            <span className="brand-mark" aria-hidden="true"><span style={{fontWeight: 800, fontSize: 17}}>OP</span></span>
            <span className="brand-copy"><strong>OBSERVATÓRIO <b>POLÍTICO DO ACRE</b></strong><small>BASE PÚBLICA DE MANDATOS E FISCALIZAÇÃO</small></span>
          </a>
          <p>Projeto independente · Acre, Brasil</p>
          <Link href="/metodologia">Metodologia e critérios</Link>
          <span className="copyright">© 2026 Observatório Político do Acre</span>
        </div>
        <div className="wrap footer-disclaimer">Dados sujeitos à disponibilidade das fontes oficiais. A plataforma não substitui os canais oficiais de transparência.</div>
      </footer>
    </main>
  );
}
