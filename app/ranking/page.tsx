"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type MandateRow = {
  id: string;
  position: string;
  sphere: string;
  start_date: string | null;
  end_date: string | null;
  status: string;
  politicians: { id: string; name: string } | null;
  municipalities: { name: string } | null;
};

type ActionRow = {
  id: string;
  mandate_id: string | null;
  action_type: string;
  verified: boolean;
};

type RankedMandate = MandateRow & {
  verifiedActions: number;
  pendingActions: number;
};

const sphereNames: Record<string, string> = {
  municipal: "Municipal",
  state: "Estadual",
  federal: "Federal",
};

export default function RankingPage() {
  const [mandates, setMandates] = useState<MandateRow[]>([]);
  const [actions, setActions] = useState<ActionRow[]>([]);
  const [sphere, setSphere] = useState("all");
  const [municipality, setMunicipality] = useState("all");
  const [position, setPosition] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const [mandatesResult, actionsResult] = await Promise.all([
        supabase
          .from("mandates")
          .select("id, position, sphere, start_date, end_date, status, politicians(id, name), municipalities(name)")
          .or("start_date.gte.2024-01-01,end_date.gte.2024-01-01,end_date.is.null")
          .order("position", { ascending: true }),
        supabase
          .from("political_actions")
          .select("id, mandate_id, action_type, verified"),
      ]);

      if (!active) return;

      if (mandatesResult.error || actionsResult.error) {
        setError(
          "Não foi possível carregar os dados do ranking. " +
          (mandatesResult.error?.message || actionsResult.error?.message || "")
        );
      } else {
        setMandates((mandatesResult.data || []) as unknown as MandateRow[]);
        setActions((actionsResult.data || []) as ActionRow[]);
      }

      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const scopedMandates = useMemo(
    () => mandates.filter((mandate) => sphere === "all" || mandate.sphere === sphere),
    [mandates, sphere]
  );

  const municipalityOptions = useMemo(
    () => Array.from(new Set(
      scopedMandates
        .map((mandate) => mandate.municipalities?.name)
        .filter((name): name is string => Boolean(name))
    )).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [scopedMandates]
  );

  const positionOptions = useMemo(
    () => Array.from(new Set(
      scopedMandates
        .filter((mandate) => municipality === "all" || mandate.municipalities?.name === municipality)
        .map((mandate) => mandate.position)
    )).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [scopedMandates, municipality]
  );

  const filteredMandates = useMemo(
    () => scopedMandates.filter((mandate) => {
      if (municipality !== "all" && mandate.municipalities?.name !== municipality) return false;
      if (position !== "all" && mandate.position !== position) return false;
      return true;
    }),
    [scopedMandates, municipality, position]
  );

  const ranking = useMemo<RankedMandate[]>(() => {
    const actionCounts = new Map<string, { verified: number; pending: number }>();

    for (const action of actions) {
      if (!action.mandate_id) continue;
      const current = actionCounts.get(action.mandate_id) || { verified: 0, pending: 0 };
      if (action.verified) current.verified += 1;
      else current.pending += 1;
      actionCounts.set(action.mandate_id, current);
    }

    return filteredMandates
      .map((mandate) => {
        const counts = actionCounts.get(mandate.id) || { verified: 0, pending: 0 };
        return {
          ...mandate,
          verifiedActions: counts.verified,
          pendingActions: counts.pending,
        };
      })
      .filter((mandate) => mandate.verifiedActions > 0)
      .sort((a, b) =>
        b.verifiedActions - a.verifiedActions ||
        (a.politicians?.name || "").localeCompare(b.politicians?.name || "", "pt-BR")
      );
  }, [actions, filteredMandates]);

  const matchingMandateIds = useMemo(
    () => new Set(filteredMandates.map((mandate) => mandate.id)),
    [filteredMandates]
  );

  const matchingActions = actions.filter((action) => action.mandate_id && matchingMandateIds.has(action.mandate_id));
  const verifiedTotal = matchingActions.filter((action) => action.verified).length;
  const pendingTotal = matchingActions.length - verifiedTotal;

  return (
    <main className="directory-page">
      <div className="wrap directory-wrap">
        <Link href="/" className="directory-back">← Página inicial</Link>
        <span className="section-kicker">BANCO DE DADOS POLÍTICOS AC</span>
        <h1>Ranking de atividade institucional</h1>
        <p className="directory-intro">
          Compare o volume de ações institucionais registradas e conferidas por mandato,
          cargo, município e esfera de governo.
        </p>

        <div className="directory-filters">
          <label>
            ESFERA
            <select value={sphere} onChange={(event) => {
              setSphere(event.target.value);
              setMunicipality("all");
              setPosition("all");
            }}>
              <option value="all">Todas as esferas</option>
              <option value="municipal">Municipal</option>
              <option value="state">Estadual</option>
              <option value="federal">Federal</option>
            </select>
          </label>

          {sphere === "municipal" && (
            <label>
              MUNICÍPIO
              <select value={municipality} onChange={(event) => {
                setMunicipality(event.target.value);
                setPosition("all");
              }}>
                <option value="all">Todos os municípios</option>
                {municipalityOptions.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
          )}

          <label>
            CARGO
            <select value={position} onChange={(event) => setPosition(event.target.value)}>
              <option value="all">Todos os cargos</option>
              {positionOptions.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
        </div>

        {loading && <p className="directory-state">Carregando dados conferidos…</p>}
        {error && <p className="directory-error" role="alert">{error}</p>}

        {!loading && !error && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, margin: "24px 0" }}>
              <div className="profile-metric">
                <span>Mandatos no recorte</span>
                <strong>{filteredMandates.length.toLocaleString("pt-BR")}</strong>
              </div>
              <div className="profile-metric">
                <span>Ações com fonte conferida</span>
                <strong>{verifiedTotal.toLocaleString("pt-BR")}</strong>
              </div>
              <div className="profile-metric">
                <span>Registros pendentes</span>
                <strong>{pendingTotal.toLocaleString("pt-BR")}</strong>
              </div>
            </div>

            {ranking.length === 0 ? (
              <div className="directory-empty">
                <strong>Ainda não há ações com fonte conferida neste recorte.</strong>
                <p>
                  {pendingTotal > 0
                    ? `Existem ${pendingTotal} registro(s) aguardando conferência. Eles não entram na classificação até que a fonte documental seja verificada.`
                    : "Quando houver atividades institucionais cadastradas e conferidas, a classificação será exibida aqui."}
                </p>
              </div>
            ) : (
              <>
                <p className="directory-count">{ranking.length} mandato(s) com atividade conferida</p>
                <div className="politician-grid" style={{ gridTemplateColumns: "1fr" }}>
                  {ranking.map((mandate, index) => (
                    <article className="politician-card" key={mandate.id}>
                      <div className="politician-avatar" style={{ width: 54, height: 54, flex: "0 0 54px", fontSize: 17 }}>
                        {index + 1}º
                      </div>
                      <div className="politician-card-body" style={{ flex: 1 }}>
                        <span className="politician-office">
                          {mandate.position} · {sphereNames[mandate.sphere] || mandate.sphere}
                          {mandate.municipalities?.name ? ` · ${mandate.municipalities.name}` : ""}
                        </span>
                        <h2>
                          {mandate.politicians
                            ? <Link href={`/politico/${mandate.politicians.id}`}>{mandate.politicians.name}</Link>
                            : "Representante não identificado"}
                        </h2>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", marginTop: 8 }}>
                          <strong style={{ color: "var(--green)", fontSize: 12 }}>
                            {mandate.verifiedActions} ação(ões) conferida(s)
                          </strong>
                          <small>{mandate.pendingActions} pendente(s) de conferência</small>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            <p className="directory-note">
              Critério: quantidade de ações institucionais vinculadas ao mandato cuja fonte documental foi conferida.
              O ranking não mede qualidade, impacto, eficiência, popularidade ou mérito político. Registros pendentes
              são informados separadamente e não alteram a posição. A ausência de um nome não significa inatividade;
              significa apenas que ainda não há atividade conferida cadastrada para aquele mandato.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
