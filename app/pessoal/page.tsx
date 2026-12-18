"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type StaffRow = {
  id: string;
  politician_id: string;
  mandate_id: string;
  reference_month: string;
  staff_type: string;
  category: string | null;
  staff_count: number | null;
  monthly_cost: number | null;
  source_agency: string | null;
  source_url: string | null;
  verified: boolean;
  collected_at: string | null;
  politicians: { id: string; name: string } | null;
};

type AppointedPositionRow = { id: string; agency: string; position_title: string; sphere: string; quantity: number | null; monthly_cost: number | null; reference_month: string; source_name: string | null; notes: string | null };

type MandateInfo = {
  id: string;
  position: string;
  sphere: string;
  municipalities: { name: string } | null;
};

type PublicStaffRow = StaffRow & {
  mandate: MandateInfo | null;
};

const sphereNames: Record<string, string> = {
  municipal: "Municipal",
  state: "Estadual",
  federal: "Federal",
};

const staffTypeNames: Record<string, string> = {
  commissioned: "Cargos em comissão",
  cabinet: "Gabinete",
  secretariat: "Secretarias",
  other: "Outros",
};

function money(value: number | null) {
  return value === null
    ? "Não informado"
    : value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function monthLabel(value: string) {
  return new Date(value + "T12:00:00").toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}

export default function PublicStaffPage() {
  const [rows, setRows] = useState<StaffRow[]>([]);
  const [mandates, setMandates] = useState<MandateInfo[]>([]);
  const [appointedRows, setAppointedRows] = useState<AppointedPositionRow[]>([]);
  const [sphere, setSphere] = useState("all");
  const [municipality, setMunicipality] = useState("all");
  const [position, setPosition] = useState("all");
  const [staffType, setStaffType] = useState("all");
  const [month, setMonth] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const [staffResult, mandatesResult, appointedResult] = await Promise.all([
        supabase
          .from("politician_staff_snapshots")
          .select("id, politician_id, mandate_id, reference_month, staff_type, category, staff_count, monthly_cost, source_agency, source_url, verified, collected_at, politicians(id, name)")
          .order("reference_month", { ascending: false })
          .limit(2000),
        supabase
          .from("mandates")
          .select("id, position, sphere, municipalities(name)"),
        supabase.from("appointed_positions").select("id,agency,position_title,sphere,quantity,monthly_cost,reference_month,source_name,notes").order("agency").order("position_title"),
      ]);

      if (!active) return;

      if (staffResult.error || mandatesResult.error || appointedResult.error) {
        setError(
          "Não foi possível carregar os dados agregados. " +
          (staffResult.error?.message || mandatesResult.error?.message || appointedResult.error?.message || "")
        );
      } else {
        setRows((staffResult.data || []) as unknown as StaffRow[]);
        setMandates((mandatesResult.data || []) as unknown as MandateInfo[]);
        setAppointedRows((appointedResult.data || []) as unknown as AppointedPositionRow[]);
      }

      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const mandateById = useMemo(
    () => new Map(mandates.map((mandate) => [mandate.id, mandate])),
    [mandates]
  );

  const rowsWithMandate = useMemo<PublicStaffRow[]>(
    () => rows.map((row) => ({
      ...row,
      mandate: mandateById.get(row.mandate_id) || null,
    })),
    [rows, mandateById]
  );

  const scopedRows = useMemo(
    () => rowsWithMandate.filter((row) => {
      if (!row.mandate) return false;
      if (sphere !== "all" && row.mandate.sphere !== sphere) return false;
      if (municipality !== "all" && row.mandate.municipalities?.name !== municipality) return false;
      if (position !== "all" && row.mandate.position !== position) return false;
      if (staffType !== "all" && row.staff_type !== staffType) return false;
      return true;
    }),
    [rowsWithMandate, sphere, municipality, position, staffType]
  );

  const months = useMemo(
    () => Array.from(new Set(scopedRows.map((row) => row.reference_month))).sort((a, b) => b.localeCompare(a)),
    [scopedRows]
  );

  const activeMonth = month === "latest" ? (months[0] || "") : month;

  const filteredRows = useMemo(
    () => scopedRows
      .filter((row) => !activeMonth || row.reference_month === activeMonth)
      .sort((a, b) =>
        (a.politicians?.name || "").localeCompare(b.politicians?.name || "", "pt-BR") ||
        (a.category || a.staff_type).localeCompare(b.category || b.staff_type, "pt-BR")
      ),
    [scopedRows, activeMonth]
  );

  const verifiedRows = filteredRows.filter((row) => row.verified);
  const pendingCount = filteredRows.filter((row) => !row.verified).length;
  const countIsComplete = verifiedRows.length > 0 && verifiedRows.every((row) => row.staff_count !== null);
  const costIsComplete = verifiedRows.length > 0 && verifiedRows.every((row) => row.monthly_cost !== null);
  const verifiedStaffCount = verifiedRows.reduce((total, row) => total + (row.staff_count ?? 0), 0);
  const verifiedMonthlyCost = verifiedRows.reduce((total, row) => total + (row.monthly_cost ?? 0), 0);
  const statewideAggregate = appointedRows.filter((row) => row.agency === "Administração estadual — 58 órgãos e entidades");
  const statewideQuantity = (label: string) => statewideAggregate.find((row) => row.position_title === label)?.quantity ?? null;
  const statewideEffective = statewideQuantity("Vínculos efetivos");
  const statewideCommissioned = statewideQuantity("Cargos comissionados");
  const statewideOutsourced = statewideQuantity("Vínculos terceirizados");
  const statewideTotal = statewideEffective === null || statewideCommissioned === null || statewideOutsourced === null
    ? null : statewideEffective + statewideCommissioned + statewideOutsourced;


  const municipalityOptions = useMemo(
    () => Array.from(new Set(
      rowsWithMandate
        .filter((row) => row.mandate?.sphere === "municipal")
        .map((row) => row.mandate?.municipalities?.name)
        .filter((name): name is string => Boolean(name))
    )).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [rowsWithMandate]
  );

  const positionOptions = useMemo(
    () => Array.from(new Set(
      rowsWithMandate
        .filter((row) => {
          if (sphere !== "all" && row.mandate?.sphere !== sphere) return false;
          if (municipality !== "all" && row.mandate?.municipalities?.name !== municipality) return false;
          return Boolean(row.mandate?.position);
        })
        .map((row) => row.mandate!.position)
    )).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [rowsWithMandate, sphere, municipality]
  );

  return (
    <main className="directory-page">
      <div className="wrap directory-wrap">
        <Link href="/" className="directory-back">← Página inicial</Link>
        <span className="section-kicker">BANCO DE DADOS POLÍTICOS AC</span>
        <h1>Pessoal e estrutura administrativa</h1>
        <p className="directory-intro">
          Consulte quantitativos e custos mensais agregados informados para gabinetes,
          cargos em comissão e estruturas administrativas vinculadas aos mandatos.
        </p>

        <div className="directory-filters">
          <label>
            ESFERA
            <select value={sphere} onChange={(event) => {
              setSphere(event.target.value);
              setMunicipality("all");
              setPosition("all");
              setMonth("latest");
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
                setMonth("latest");
              }}>
                <option value="all">Todos os municípios</option>
                {municipalityOptions.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
          )}

          <label>
            CARGO
            <select value={position} onChange={(event) => {
              setPosition(event.target.value);
              setMonth("latest");
            }}>
              <option value="all">Todos os cargos</option>
              {positionOptions.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>

          <label>
            TIPO DE ESTRUTURA
            <select value={staffType} onChange={(event) => {
              setStaffType(event.target.value);
              setMonth("latest");
            }}>
              <option value="all">Todos os tipos</option>
              {Object.entries(staffTypeNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>

          <label>
            MÊS DE REFERÊNCIA
            <select value={month} onChange={(event) => setMonth(event.target.value)}>
              <option value="latest">Último mês disponível</option>
              {months.map((value) => <option key={value} value={value}>{monthLabel(value)}</option>)}
            </select>
          </label>
        </div>

        {loading && <p className="directory-state">Carregando dados agregados…</p>}
        {error && <p className="directory-error" role="alert">{error}</p>}

        {!loading && !error && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, margin: "24px 0" }}>
              <div className="profile-metric">
                <span>Pessoas nos registros conferidos</span>
                <strong>{countIsComplete ? verifiedStaffCount.toLocaleString("pt-BR") : "—"}</strong>
                <small>{countIsComplete ? "Soma das categorias do mês selecionado" : "Quantitativo incompleto ou não informado"}</small>
              </div>
              <div className="profile-metric">
                <span>Custo mensal conferido</span>
                <strong>{costIsComplete ? money(verifiedMonthlyCost) : "—"}</strong>
                <small>{costIsComplete ? "Soma dos valores por categoria" : "Valor incompleto ou não informado"}</small>
              </div>
              <div className="profile-metric">
                <span>Registros pendentes</span>
                <strong>{pendingCount.toLocaleString("pt-BR")}</strong>
                <small>Não entram nos totais conferidos</small>
              </div>
            </div>

            {filteredRows.length === 0 ? (
              <div className="directory-empty">
                <strong>Não há registros para os filtros selecionados.</strong>
                <p>A ausência de dados não significa que o órgão não possua servidores, cargos em comissão ou despesas de pessoal.</p>
              </div>
            ) : (
              <>
                <p className="directory-count">
                  {filteredRows.length} registro(s) no mês {activeMonth ? monthLabel(activeMonth) : "selecionado"}
                </p>
                <section className="profile-section">
                  {filteredRows.map((row) => (
                    <article className="profile-record" key={row.id}>
                      <div>
                        <strong>{row.politicians?.name || "Representante não identificado"}</strong>
                        <p>
                          {row.mandate?.position || "Cargo não informado"} ·
                          {" "}{sphereNames[row.mandate?.sphere || ""] || row.mandate?.sphere}
                          {row.mandate?.municipalities?.name ? " · " + row.mandate.municipalities.name : ""}
                        </p>
                        <small>
                          {row.category || staffTypeNames[row.staff_type] || row.staff_type}
                          {" · "}{row.verified ? "Fonte conferida" : "Conferência pendente"}
                          {" · "}{row.source_agency || "Órgão não informado"}
                        </small>
                        
                      </div>
                      <div className="staff-values">
                        <strong>{row.staff_count === null ? "Quantidade não informada" : row.staff_count.toLocaleString("pt-BR") + " pessoas"}</strong>
                        <b>{money(row.monthly_cost)}</b>
                      </div>
                    </article>
                  ))}
                </section>
              </>
            )}

            <section className="profile-section" style={{ marginTop: 36 }}>
              <h2>Quadro agregado da administração estadual</h2>
              <p className="directory-intro">Quantitativos por órgão e tipo de vínculo, extraídos do relatório da Comissão de Transição Governamental com data-base de 13/11/2026, além de limites legais de cargos e funções previstos na LC nº 419/2022. Quantidade autorizada e custo teórico legal não significam ocupação efetiva nem folha paga. Estes números não representam equipe pessoal da governadora ou de um político específico.</p>
              <p className="directory-count">{appointedRows.filter(row => row.sphere === "state").length} registros em {new Set(appointedRows.filter(row => row.sphere === "state").map(row => row.agency)).size} órgãos/entidades cadastrados nesta base.</p>
              {statewideAggregate.length > 0 && (
                <div className="profile-metric-grid" style={{ margin: "20px 0" }}>
                  <article className="profile-metric"><span>Total de vínculos e postos</span><strong>{statewideTotal === null ? "—" : statewideTotal.toLocaleString("pt-BR")}</strong><small>58 órgãos e entidades · data-base 13/11/2026</small></article>
                  <article className="profile-metric"><span>Vínculos efetivos</span><strong>{statewideEffective === null ? "—" : statewideEffective.toLocaleString("pt-BR")}</strong><small>Quantitativo informado no relatório</small></article>
                  <article className="profile-metric"><span>Cargos comissionados</span><strong>{statewideCommissioned === null ? "—" : statewideCommissioned.toLocaleString("pt-BR")}</strong><small>Quantitativo agregado</small></article>
                  <article className="profile-metric"><span>Vínculos terceirizados</span><strong>{statewideOutsourced === null ? "—" : statewideOutsourced.toLocaleString("pt-BR")}</strong><small>Quantitativo agregado</small></article>
                </div>
              )}
              {appointedRows.filter(row => row.sphere === "state").length === 0 ? <div className="directory-empty">Não há quadro agregado importado.</div> : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
                    <thead><tr><th style={{ textAlign: "left", padding: 10 }}>Órgão</th><th style={{ textAlign: "left", padding: 10 }}>Categoria e fonte</th><th style={{ textAlign: "left", padding: 10 }}>Referência</th><th style={{ textAlign: "right", padding: 10 }}>Quantidade</th><th style={{ textAlign: "right", padding: 10 }}>Custo mensal</th></tr></thead>
                    <tbody>{appointedRows.filter(row => row.sphere === "state").map(row => <tr key={row.id} style={{ borderTop: "1px solid #dbe2ea" }}>
                      <td style={{ padding: 10 }}>{row.agency}</td><td style={{ padding: 10 }}><strong>{row.position_title}</strong><small style={{ display: "block", maxWidth: 420, marginTop: 4 }}>{row.source_name || "Fonte não informada"}{row.notes ? " · " + row.notes : ""}</small></td><td style={{ padding: 10 }}>{monthLabel(row.reference_month.slice(0, 7))}</td><td style={{ padding: 10, textAlign: "right" }}>{row.quantity === null ? "Não informado" : row.quantity.toLocaleString("pt-BR")}</td><td style={{ padding: 10, textAlign: "right" }}>{money(row.monthly_cost)}</td>
                    </tr>)}</tbody>
                  </table>
                </div>
              )}
              <p className="directory-note">Os registros distinguem quantitativos observados no relatório de 2026 e limites legais autorizados pela LC nº 419/2022. A fonte, a data de referência e as notas específicas aparecem em cada linha. Custo mensal não informado aparece como “Não informado”, nunca como zero.</p>
            </section>

            <p className="directory-note">
              A página publica somente quantitativos e valores agregados por categoria, sem nomes,
              CPFs, matrículas ou dados individuais de servidores. Os totais consideram apenas
              registros conferidos e somente são apresentados quando todas as categorias do recorte
              têm valores informados. Registros pendentes aparecem separados e não compõem os totais.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
