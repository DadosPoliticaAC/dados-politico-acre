"use client";

import { useState } from "react";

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

export default function HomeConsultation() {
  const [scope, setScope] = useState<"municipio" | "estado" | "">("");
  const [municipality, setMunicipality] = useState("");
  const institutions = scope === "municipio" ? municipalInstitutions : stateInstitutions;

  return (
    <div className="search-panel" id="consulta">
      <label>CONSULTAR REPRESENTANTES</label>
      <div className="scope-picker">
        <button type="button" className={`scope-option ${scope === "municipio" ? "selected" : ""}`} aria-pressed={scope === "municipio"} onClick={() => { setScope("municipio"); setMunicipality(""); }}>
          <strong>Município</strong><span>Prefeito e vereadores</span>
        </button>
        <button type="button" className={`scope-option ${scope === "estado" ? "selected" : ""}`} aria-pressed={scope === "estado"} onClick={() => { setScope("estado"); setMunicipality(""); }}>
          <strong>Estado do Acre</strong><span>Governador, deputados e senadores</span>
        </button>
      </div>

      {scope === "municipio" && (
        <div className="selection-panel">
          <label htmlFor="municipality">MUNICÍPIO</label>
          <select id="municipality" value={municipality} onChange={(event) => setMunicipality(event.target.value)}>
            <option value="">Selecione um município</option>
            {municipalities.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      )}

      {scope === "estado" && <div className="selection-panel"><p>Escolha a instituição que deseja consultar.</p></div>}

      {scope !== "" && (scope === "estado" || municipality !== "") && (
        <div className="institution-grid">
          {institutions.map((item) => (
            <a className="institution-card" href={scope === "municipio" ? `/consulta?scope=municipio&municipio=${encodeURIComponent(municipality)}&office=${encodeURIComponent(item.office)}` : `/consulta?scope=estado&office=${encodeURIComponent(item.office)}`} key={item.title}>
              <strong>{item.title}</strong><span>{item.detail}</span>
              {scope === "municipio" && <small>{municipality}</small>}
              <span className="consult-label" aria-hidden="true">Consultar</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
