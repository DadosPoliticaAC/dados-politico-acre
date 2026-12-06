"use client";

import { useEffect, useMemo, useState } from "react";

type Feature = {
  type: string;
  properties?: Record<string, string | number>;
  geometry?: {
    type: string;
    coordinates: any;
  };
};

type FeatureCollection = { type: string; features: Feature[] };

const IBGE_MUNICIPALITIES_URL =
  "https://servicodados.ibge.gov.br/api/v3/malhas/estados/12?formato=application/vnd.geo+json&qualidade=intermediaria&intrarregiao=municipio";
const IBGE_STATE_URL =
  "https://servicodados.ibge.gov.br/api/v3/malhas/estados/12?formato=application/vnd.geo+json&qualidade=intermediaria";
const FLAGS_BASE_URL = "https://strategicprojects.github.io/flags-brasil/";
const FLAGS_MANIFEST_URL = `${FLAGS_BASE_URL}dados/bandeiras.json`;
const STATE_FLAG_URL = `${FLAGS_BASE_URL}flags/uf/ac.svg`;

// Complemento: somente os oito municípios sem arquivo no manifesto principal.
// Os arquivos são mantidos no Wikimedia Commons, com suas páginas de origem.
const MISSING_FLAG_FILES: Record<string, string> = {
  "Capixaba": "Bandeira de Capixaba.jpg",
  "Epitaciolândia": "Bandeira de Epitaciolândia.png",
  "Jordão": "Bandeira de Jordão.jpg",
  "Manoel Urbano": "Bandeira de Manoel Urbano.png",
  "Marechal Thaumaturgo": "Bandeira de Marechal Thaumaturgo.gif",
  "Porto Acre": "Bandeira de Porto Acre.webp",
  "Santa Rosa do Purus": "Bandeira de Santa Rosa do Purus.jpg",
  "Tarauacá": "Bandeira de Tarauacá.jpg",
};
const commonsFileUrl = (filename: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}`;
const commonsPageUrl = (filename: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(filename.replaceAll(" ", "_"))}`;

type FlagRecord = { codigo: string; nome: string; uf: string; arquivo: string | null; fonte?: { autor?: string; licenca?: string; pagina?: string } };

const names = [
  "Acrelândia", "Assis Brasil", "Brasiléia", "Bujari", "Capixaba",
  "Cruzeiro do Sul", "Epitaciolândia", "Feijó", "Jordão", "Mâncio Lima",
  "Manoel Urbano", "Marechal Thaumaturgo", "Plácido de Castro", "Porto Acre",
  "Porto Walter", "Rio Branco", "Rodrigues Alves", "Santa Rosa do Purus",
  "Sena Madureira", "Senador Guiomard", "Tarauacá", "Xapuri"
];

const institutions = [
  { title: "Governo do Estado", office: "governador", description: "Governador e administração estadual" },
  { title: "Assembleia Legislativa", office: "deputado estadual", description: "Deputados estaduais e atividade parlamentar" },
  { title: "Câmara dos Deputados", office: "deputado federal", description: "Deputados federais eleitos pelo Acre" },
  { title: "Senado Federal", office: "senador", description: "Senadores representantes do Acre" },
];

function coordinates(feature: Feature): number[][] {
  const geometry = feature.geometry;
  if (!geometry) return [];
  const result: number[][] = [];
  const walk = (value: any) => {
    if (typeof value?.[0] === "number" && typeof value?.[1] === "number") result.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
  };
  walk(geometry.coordinates);
  return result;
}

function geometryPath(feature: Feature, project: (point: number[]) => [number, number]) {
  const commands: string[] = [];
  const walk = (coords: any) => {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === "number") return;
    if (coords.length && typeof coords[0]?.[0] === "number") {
      coords.forEach((point: number[], index: number) => {
        const [x, y] = project(point);
        commands.push(`${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
      });
      commands.push("Z");
    } else coords.forEach(walk);
  };
  if (feature.geometry) walk(feature.geometry.coordinates);
  return commands.join(" ");
}

function getName(feature: Feature) {
  const props = feature.properties || {};
  const raw = String(props.name || props.NM_MUN || props.nome || props.NAME_2 || "");
  return names.find((name) => name.toLocaleLowerCase("pt-BR") === raw.toLocaleLowerCase("pt-BR")) || raw;
}

export default function InteractiveMaps() {
  const [mode, setMode] = useState<"state" | "municipalities">("state");
  const [municipalData, setMunicipalData] = useState<FeatureCollection | null>(null);
  const [stateData, setStateData] = useState<FeatureCollection | null>(null);
  const [municipalFlags, setMunicipalFlags] = useState<FlagRecord[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [municipalError, setMunicipalError] = useState("");
  const [stateError, setStateError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetch(IBGE_MUNICIPALITIES_URL).then((response) => {
        if (!response.ok) throw new Error("Não foi possível carregar a malha municipal do IBGE.");
        return response.json();
      }),
      fetch(IBGE_STATE_URL).then((response) => {
        if (!response.ok) throw new Error("Não foi possível carregar o limite estadual do IBGE.");
        return response.json();
      }),
      fetch(FLAGS_MANIFEST_URL)
        .then((response) => response.ok ? response.json() : [])
        .catch(() => []),
    ]).then(([municipalResult, stateResult, flagsResult]) => {
      if (!active) return;

      if (municipalResult.status === "fulfilled" && Array.isArray(municipalResult.value?.features) && municipalResult.value.features.length > 0) {
        setMunicipalData(municipalResult.value);
      } else {
        setMunicipalError(
          municipalResult.status === "rejected" && municipalResult.reason instanceof Error
            ? municipalResult.reason.message
            : "A camada municipal do IBGE não retornou áreas válidas."
        );
      }

      if (stateResult.status === "fulfilled" && Array.isArray(stateResult.value?.features) && stateResult.value.features.length > 0) {
        setStateData(stateResult.value);
      } else {
        setStateError(
          stateResult.status === "rejected" && stateResult.reason instanceof Error
            ? stateResult.reason.message
            : "O limite estadual do IBGE não retornou uma área válida."
        );
      }

      const flags = flagsResult.status === "fulfilled" ? flagsResult.value : [];
      setMunicipalFlags(Array.isArray(flags) ? flags.filter((flag: FlagRecord) => flag.uf === "AC" && flag.arquivo) : []);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const municipalFeatures = useMemo(() => {
    if (!municipalData?.features) return [];
    return municipalData.features.map((feature) => ({ feature, name: getName(feature) }));
  }, [municipalData]);

  const mapFeatures = mode === "municipalities" ? municipalFeatures.map((item) => item.feature) : (stateData?.features || []);
  const activeError = mode === "municipalities" ? municipalError : stateError;
  const allPoints = mapFeatures.flatMap(coordinates);
  const bounds = allPoints.length ? {
    minX: Math.min(...allPoints.map((point) => point[0])),
    maxX: Math.max(...allPoints.map((point) => point[0])),
    minY: Math.min(...allPoints.map((point) => point[1])),
    maxY: Math.max(...allPoints.map((point) => point[1])),
  } : null;
  const project = (point: number[]): [number, number] => {
    if (!bounds) return [0, 0];
    const width = Math.max(bounds.maxX - bounds.minX, 0.0001);
    const height = Math.max(bounds.maxY - bounds.minY, 0.0001);
    const scale = Math.min(620 / width, 500 / height);
    const mapWidth = width * scale;
    const mapHeight = height * scale;
    return [((point[0] - bounds.minX) * scale) + (680 - mapWidth) / 2, 540 - ((point[1] - bounds.minY) * scale) - (540 - mapHeight) / 2];
  };

  const selectedMunicipality = selected || "";
  const selectedFlag = municipalFlags.find((flag) => flag.nome.toLocaleLowerCase("pt-BR") === selectedMunicipality.toLocaleLowerCase("pt-BR"));
  const missingFlagFile = MISSING_FLAG_FILES[selectedMunicipality];
  const selectedFlagUrl = selectedFlag?.arquivo
    ? `${FLAGS_BASE_URL}${selectedFlag.arquivo}`
    : missingFlagFile ? commonsFileUrl(missingFlagFile) : null;
  const selectedFlagSource = selectedFlag?.fonte?.pagina
    || (missingFlagFile ? commonsPageUrl(missingFlagFile) : null);
  return (
    <section className="interactive-maps section-pad" id="mapa-interativo">
      <div className="wrap">
        <div className="section-heading map-heading">
          <div>
            <span className="section-kicker">NAVEGAÇÃO TERRITORIAL</span>
            <h2>Explore o Acre<br /><em>pelo mapa.</em></h2>
          </div>
          <p>Escolha a visão estadual para acessar os cargos de todo o Acre ou selecione diretamente um dos 22 municípios.</p>
        </div>
        <div className="map-tabs" role="tablist" aria-label="Tipo de mapa">
          <button type="button" role="tab" aria-selected={mode === "state"} className={mode === "state" ? "active" : ""} onClick={() => { setMode("state"); setSelected(""); }}>Mapa estadual</button>
          <button type="button" role="tab" aria-selected={mode === "municipalities"} className={mode === "municipalities" ? "active" : ""} onClick={() => { setMode("municipalities"); setSelected(""); }}>Municípios</button>
        </div>
        <div className="map-layout">
          <div className="map-canvas">
            {loading && <div className="map-message">Carregando limites territoriais oficiais do IBGE…</div>}
            {!loading && activeError && <div className="map-message map-error" role="status">{activeError} Atualize a página para tentar novamente.</div>}
            {!loading && !activeError && bounds && (
              <svg viewBox="0 0 680 540" role="img" aria-label={mode === "state" ? "Mapa territorial do estado do Acre" : "Mapa interativo dos 22 municípios do Acre"}>
                {mode === "state" && (stateData?.features || []).map((feature, index) => (
                  <path key={index} d={geometryPath(feature, project)} className="acre-state-shape" />
                ))}
                {mode === "municipalities" && municipalFeatures.map(({ feature, name }, index) => (
                  <path key={String(feature.properties?.id || name || index)} d={geometryPath(feature, project)}
                    className={`acre-municipality-shape ${selected === name ? "chosen" : ""}`}
                    role="button" tabIndex={0} aria-label={`Selecionar ${name}`}
                    onClick={() => setSelected(name)}
                    onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelected(name); }}>
                    <title>{name}</title>
                  </path>
                ))}
              </svg>
            )}
            {!loading && !activeError && !bounds && <div className="map-message">Não há geometria territorial disponível para esta visualização.</div>}
            <div className="map-source">Limites territoriais: IBGE · Malhas geográficas</div>
          </div>
          <aside className="map-sidebar">
            {mode === "state" ? (
              <>
                <span className="map-side-kicker">ACRE · BRASIL</span>
                <div className="map-flag-heading"><img className="map-flag state-flag" src={STATE_FLAG_URL} alt="Bandeira oficial do Estado do Acre" /><h3>Visão estadual</h3></div>
                <p>Selecione uma instituição para consultar os representantes eleitos pelo Acre.</p>
                {institutions.map((item) => (
                  <a className="map-link-card" key={item.office} href={`/consulta?scope=estado&office=${encodeURIComponent(item.office)}`}>
                    <strong>{item.title}</strong><span>{item.description}</span><b>Consultar ↗</b>
                  </a>
                ))}
                <button className="map-secondary-action" type="button" onClick={() => setMode("municipalities")}>Explorar os 22 municípios →</button>
              </>
            ) : (
              <>
                <span className="map-side-kicker">ACRE · 22 MUNICÍPIOS</span>
                <div className="map-flag-heading">{selectedFlagUrl && <img className="map-flag" src={selectedFlagUrl} alt={`Bandeira de ${selectedMunicipality}`} />}<h3>{selectedMunicipality || "Selecione um município"}</h3></div>
                <p>{selectedMunicipality ? (selectedFlagUrl ? "Bandeira municipal disponível. Escolha a administração municipal ou a Câmara de Vereadores." : "A bandeira deste município ainda não foi localizada. Escolha a administração municipal ou a Câmara de Vereadores.") : "Toque em uma área do mapa para abrir as opções daquele município."}</p>
                {selectedFlagSource && <a className="map-flag-source" href={selectedFlagSource} target="_blank" rel="noreferrer">Ver origem da bandeira ↗</a>}
                {selectedMunicipality ? (
                  <div className="map-selected-actions">
                    <a className="map-link-card" href={`/consulta?scope=municipio&municipio=${encodeURIComponent(selectedMunicipality)}&office=prefeito`}><strong>Prefeitura Municipal</strong><span>Prefeito e administração municipal</span><b>Consultar ↗</b></a>
                    <a className="map-link-card" href={`/consulta?scope=municipio&municipio=${encodeURIComponent(selectedMunicipality)}&office=vereador`}><strong>Câmara Municipal</strong><span>Vereadores e atividade legislativa</span><b>Consultar ↗</b></a>
                    <button type="button" className="map-secondary-action" onClick={() => setSelected("")}>Escolher outro município</button>
                  </div>
                ) : (
                  <div className="map-municipality-list">
                    {names.map((name) => <button type="button" key={name} onClick={() => setSelected(name)}>{name}<span>›</span></button>)}
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
        {!loading && !municipalError && mode === "municipalities" && municipalFeatures.length !== 22 && (
          <p className="map-footnote">A malha retornou {municipalFeatures.length} áreas. A lista de navegação mantém os 22 municípios oficiais; confira a disponibilidade da camada cartográfica.</p>
        )}
      </div>
    </section>
  );
}
