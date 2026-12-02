"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { politicianPhoto } from "@/lib/politician-photos";

type Politician = { id: string; name: string; photo_url: string | null; biography: string | null };
type Mandate = { id: string; position: string; sphere: string; start_date: string | null; end_date: string | null; status: string; source_name: string | null; source_url: string | null; source_checked_at: string | null; verified: boolean; municipalities: { name: string } | null; parties: { acronym: string } | null };
type Action = { id: string; action_type: string; title: string; description: string | null; protocol_number: string | null; action_date: string | null; status: string | null; outcome_date: string | null; official_url: string | null; source_agency: string | null; verified: boolean; source_checked_at: string | null };
type Commitment = { id: string; title: string; description: string | null; status: string; campaign_source_url: string | null; evidence_url: string | null; evaluation_notes: string | null; verified: boolean; source_checked_at: string | null };
type Staff = { id: string; reference_month: string; staff_type: string; category: string | null; staff_count: number | null; monthly_cost: number | null; source_agency: string | null; source_url: string | null; verified: boolean; collected_at: string | null };
type RatingSummary = { average_score: number; total_ratings: number };

const actionNames: Record<string,string> = { bill:"Projeto apresentado", law:"Lei", request:"Requerimento", indication:"Indicação", motion:"Moção", vote:"Votação", speech:"Pronunciamento", attendance:"Presença", other:"Outra atividade" };
const statusNames: Record<string,string> = { active:"Em exercício", elected:"Eleita — posse futura", finished:"Encerrado", interrupted:"Interrompido", not_evaluated:"Não avaliado", in_progress:"Em andamento", completed:"Concluído", partially_completed:"Parcialmente concluído", not_completed:"Não concluído" };

function date(value: string | null) { return value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "Não informado"; }
function verification(value: string | null, verified: boolean) {
  if (!verified) return "Não verificado";
  if (!value) return "Verificado; data da conferência não informada";
  const checked = new Date(value);
  const age = (Date.now() - checked.getTime()) / 86400000;
  return `Verificado em ${checked.toLocaleDateString("pt-BR")}${age > 180 ? " · Conferência antiga; requer atualização" : ""}`;
}
function money(value: number | null) { return value === null ? "Não informado" : value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); }

export default function PoliticianProfilePage() {
  const params = useParams();
  const id = String(params.id || "");
  const [person,setPerson] = useState<Politician|null>(null);
  const [mandates,setMandates] = useState<Mandate[]>([]);
  const [actions,setActions] = useState<Action[]>([]);
  const [commitments,setCommitments] = useState<Commitment[]>([]);
  const [staff,setStaff] = useState<Staff[]>([]);
  const [ratingSummary,setRatingSummary] = useState<RatingSummary|null>(null);
  const [userId,setUserId] = useState<string|null>(null);
  const [myScore,setMyScore] = useState("");
  const [ratingMessage,setRatingMessage] = useState("");
  const [savingRating,setSavingRating] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const [p,m,a,c,s,rating,user] = await Promise.all([
        supabase.from("politicians").select("id,name,photo_url,biography").eq("id",id).maybeSingle(),
        supabase.from("mandates").select("id,position,sphere,start_date,end_date,status,source_name,source_url,source_checked_at,verified,municipalities(name),parties(acronym)").eq("politician_id",id).order("start_date",{ascending:false}),
        supabase.from("political_actions").select("id,action_type,title,description,protocol_number,action_date,status,outcome_date,official_url,source_agency,verified,source_checked_at").eq("politician_id",id).order("action_date",{ascending:false}),
        supabase.from("politician_commitments").select("id,title,description,status,campaign_source_url,evidence_url,evaluation_notes,verified,source_checked_at").eq("politician_id",id),
        supabase.from("politician_staff_snapshots").select("id,reference_month,staff_type,category,staff_count,monthly_cost,source_agency,source_url,verified,collected_at").eq("politician_id",id).order("reference_month",{ascending:false}),
        supabase.from("public_rating_summary").select("average_score,total_ratings").eq("politician_id",id).maybeSingle(),
        supabase.auth.getUser()
      ]);
      if (!active) return;
      if (p.error || !p.data) setError("Perfil não encontrado ou indisponível.");
      else setPerson(p.data as Politician);
      setMandates((m.data || []) as unknown as Mandate[]);
      setActions((a.data || []) as Action[]);
      setCommitments((c.data || []) as Commitment[]);
      setStaff((s.data || []) as Staff[]);
      setRatingSummary(rating.data as RatingSummary | null);
      const currentUser = user.data.user;
      setUserId(currentUser?.id || null);
      if (currentUser) {
        const { data: ownRating } = await supabase.from("ratings").select("score").eq("politician_id",id).eq("user_id",currentUser.id).maybeSingle();
        if (active && ownRating) setMyScore(String(ownRating.score));
      }
      setLoading(false);
    }
    if (id) load();
    return () => { active = false; };
  },[id]);


  async function submitRating() {
    if (!userId || !myScore) return;
    setSavingRating(true);
    setRatingMessage("");
    const { error } = await supabase.from("ratings").upsert(
      { politician_id: id, user_id: userId, score: Number(myScore), updated_at: new Date().toISOString() },
      { onConflict: "politician_id,user_id" }
    );
    if (error) setRatingMessage("Não foi possível registrar a avaliação: " + error.message);
    else {
      setRatingMessage("Sua avaliação foi registrada. A média pública aparece quando atingir cinco avaliações.");
      const { data } = await supabase.from("public_rating_summary").select("average_score,total_ratings").eq("politician_id",id).maybeSingle();
      setRatingSummary(data as RatingSummary | null);
    }
    setSavingRating(false);
  }

  const latestStaff = staff.length ? staff[0] : null;
  const staffCount = latestStaff ? staff.filter(x => x.reference_month === latestStaff.reference_month).reduce((sum,x) => sum + (x.staff_count ?? 0), 0) : null;
  const latestStaffRows = latestStaff ? staff.filter(x => x.reference_month === latestStaff.reference_month) : [];
  const staffCost = latestStaffRows.length && latestStaffRows.every(x => x.monthly_cost !== null) ? latestStaffRows.reduce((sum,x) => sum + (x.monthly_cost as number), 0) : null;
  const normalizedStatus = (value: string | null) => (value || "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
  const isApproved = (value: string | null) => {
    const status = normalizedStatus(value);
    return /aprovad|sancionad|promulgad/.test(status) && !/nao.?aprovad|rejeitad|arquivad/.test(status);
  };
  const isOngoing = (value: string | null) => {
    const status = normalizedStatus(value);
    return /andamento|tramita|comiss|pendente/.test(status) && !/encerrad|arquivad/.test(status);
  };
  const isDecided = (value: string | null) => isApproved(value) || /rejeitad|arquivad/.test(normalizedStatus(value));
  const approvedProjects = actions.filter(x => x.action_type === "bill" && isApproved(x.status)).length;
  const ongoingProjects = actions.filter(x => x.action_type === "bill" && isOngoing(x.status)).length;
  const decidedProjects = actions.filter(x => x.action_type === "bill" && isDecided(x.status)).length;
  const performanceRate = decidedProjects ? Math.round(approvedProjects / decidedProjects * 100) : null;
  const chartMax = Math.max(approvedProjects, ongoingProjects, 1);

  if (loading) return <main className="directory-page"><div className="wrap">Carregando perfil...</div></main>;
  if (error || !person) return <main className="directory-page"><div className="wrap"><Link href="/consulta" className="directory-back">← Voltar à consulta</Link><p className="directory-error">{error || "Perfil indisponível."}</p></div></main>;

  return <main className="directory-page">
    <div className="wrap directory-wrap">
      <Link href="/consulta" className="directory-back">← Voltar à consulta</Link>
      <section className="profile-hero">
        <div className="profile-photo">{politicianPhoto(person.name, person.photo_url) ? <img src={politicianPhoto(person.name, person.photo_url)!} alt={"Foto oficial de " + person.name}/> : <span>{person.name.split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase()}</span>}</div>
        <div><span className="section-kicker">PERFIL PÚBLICO</span><h1>{person.name}</h1><p>{mandates[0]?.position || "Cargo não cadastrado"} {mandates[0]?.parties?.acronym ? " · " + mandates[0].parties.acronym : ""}</p><p className="profile-bio-facts">Idade: ainda não cadastrada · Naturalidade: ainda não cadastrada</p></div>
      </section>


      <section className="profile-section">
        <h2>Painel de desempenho e gestão</h2>
        <p className="profile-muted">Indicadores calculados a partir dos registros cadastrados nesta plataforma. Dados ausentes não são tratados como zero.</p>
        <div className="profile-metric-grid">
          <article className="profile-metric"><span>Pessoal no último mês informado</span><strong>{staffCount === null ? "—" : staffCount.toLocaleString("pt-BR")}</strong><small>{latestStaff ? latestStaff.reference_month : "Sem dados cadastrados"}</small></article>
          <article className="profile-metric"><span>Custo mensal agregado de pessoal</span><strong>{staffCost === null ? "—" : money(staffCost)}</strong><small>{latestStaff ? latestStaff.reference_month : "Sem dados cadastrados"}</small></article>
          <article className="profile-metric"><span>Projetos aprovados</span><strong>{actions.some(x=>x.action_type==="bill") ? approvedProjects : "—"}</strong><small>Com situação registrada como aprovada, sancionada ou promulgada</small></article>
          <article className="profile-metric"><span>Projetos em curso</span><strong>{actions.some(x=>x.action_type==="bill") ? ongoingProjects : "—"}</strong><small>Com situação registrada como em andamento, tramitação, comissão ou pendente</small></article>
          <article className="profile-metric"><span>Taxa de aprovação registrada</span><strong>{performanceRate === null ? "—" : performanceRate + "%"}</strong><small>{decidedProjects ? "Aprovados ÷ projetos com desfecho registrado" : "Sem projetos com desfecho suficiente"}</small></article>
          <article className="profile-metric"><span>Remuneração do cargo</span><strong>—</strong><small>Valor oficial ainda não cadastrado para este mandato</small></article>
        </div>
        <div className="profile-chart">
          <h3>Projetos legislativos registrados</h3>
          <div className="profile-chart-row"><span>Aprovados</span><div className="profile-chart-track"><i style={{width: (approvedProjects/chartMax*100)+"%"}} /></div><b>{actions.some(x=>x.action_type==="bill") ? approvedProjects : "—"}</b></div>
          <div className="profile-chart-row"><span>Em curso</span><div className="profile-chart-track"><i className="ongoing" style={{width: (ongoingProjects/chartMax*100)+"%"}} /></div><b>{actions.some(x=>x.action_type==="bill") ? ongoingProjects : "—"}</b></div>
          <p className="profile-note">A classificação depende do texto de situação registrado em cada proposição. A taxa não mede qualidade, impacto ou relevância das propostas e não substitui análise qualitativa.</p>
        </div>
      </section>

      <section className="profile-section"><h2>Histórico de mandatos</h2>
        {mandates.length ? mandates.map(m=><article className="profile-record" key={m.id}><div><strong>{m.position}</strong><p>{m.municipalities?.name || (m.sphere === "state" ? "Estado do Acre" : "Representação federal")} · {m.parties?.acronym || "Partido não informado"}</p><small>{date(m.start_date)} a {date(m.end_date)}</small>{m.source_url && <a className="profile-source-note" href={m.source_url} target="_blank" rel="noreferrer">Fonte: {m.source_name || "documento de referência"} ↗</a>}</div><span className="record-status">{statusNames[m.status] || m.status} · {verification(m.source_checked_at,m.verified)}</span></article>) : <p className="profile-muted">Histórico de mandatos ainda não cadastrado.</p>}
      </section>

      <section className="profile-section"><h2>Avaliação popular</h2><p className="profile-muted">Média das avaliações de usuários autenticados. Para preservar a privacidade, o resultado só aparece após cinco avaliações. Esta nota representa opinião popular, não desempenho institucional comprovado.</p>{ratingSummary ? <div className="profile-metric-grid"><article className="profile-metric"><span>Nota popular média</span><strong>{Number(ratingSummary.average_score).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1})}/10</strong><small>{ratingSummary.total_ratings} avaliações registradas</small></article></div> : <p className="profile-note">Ainda não há avaliações suficientes para publicar uma média. São necessárias pelo menos cinco avaliações.</p>}{userId ? <div className="rating-form"><label htmlFor="popular-score">Sua nota (0 a 10)</label><select id="popular-score" value={myScore} onChange={event=>setMyScore(event.target.value)}><option value="">Selecione uma nota</option>{Array.from({length:11},(_,score)=><option key={score} value={score}>{score}</option>)}</select><button type="button" disabled={!myScore || savingRating} onClick={submitRating}>{savingRating ? "Registrando…" : myScore ? "Enviar ou atualizar avaliação" : "Selecione uma nota"}</button>{ratingMessage && <p role="status">{ratingMessage}</p>}<small>É permitida uma avaliação por conta para cada político. Você pode atualizar sua nota.</small></div> : <p className="profile-note"><Link href="/login">Entre na sua conta</Link> para avaliar este político. É permitido um voto por conta.</p>}</section>

      <section className="profile-section"><h2>Biografia e histórico político</h2><p className="profile-description">{person.biography || "Biografia ainda não cadastrada."}</p></section>

      <section className="profile-section"><h2>Atividade institucional</h2>
        {actions.length ? actions.map(a=><article className="profile-record" key={a.id}><div><span className="section-kicker">{actionNames[a.action_type] || a.action_type}</span><strong>{a.title}</strong>{a.description && <p>{a.description}</p>}<small>{date(a.action_date)} · {a.protocol_number || "Protocolo não informado"} · {a.source_agency || "Órgão não informado"}</small>{a.status && <small>Situação registrada: {a.status}</small>}{a.outcome_date && <small>Data do resultado: {date(a.outcome_date)}</small>}{a.official_url && <a className="profile-source-note" href={a.official_url} target="_blank" rel="noreferrer">Consultar documento oficial: {a.source_agency || "órgão responsável"} ↗</a>}</div><span className="record-status">{verification(a.source_checked_at, a.verified)}</span></article>) : <p className="profile-muted">Atividades e proposições ainda não cadastradas.</p>}
      </section>

      <section className="profile-section"><h2>Compromissos públicos</h2>
        {commitments.length ? commitments.map(c=><article className="profile-record" key={c.id}><div><strong>{c.title}</strong>{c.description && <p>{c.description}</p>}<small>{c.evaluation_notes || "Sem observação de avaliação."}</small>{c.campaign_source_url && <a className="profile-source-note" href={c.campaign_source_url} target="_blank" rel="noreferrer">Consultar fonte da campanha ↗</a>}{c.evidence_url && <a className="profile-source-note" href={c.evidence_url} target="_blank" rel="noreferrer">Consultar evidência documental ↗</a>}</div><span className="record-status">{statusNames[c.status] || c.status}{c.verified ? " · " + verification(c.source_checked_at, true) : " · Avaliação não verificada"}</span></article>) : <p className="profile-muted">Compromissos ainda não cadastrados. Ausência de registro não significa descumprimento.</p>}
      </section>

      <section className="profile-section"><h2>Estrutura de pessoal e custos agregados</h2>
        {staff.length ? staff.map(s=><article className="profile-record" key={s.id}><div><strong>{s.category || s.staff_type}</strong><p>Referência: {s.reference_month} · Tipo: {s.staff_type}</p><small>{s.source_agency || "Órgão não informado"} · {s.verified ? "Fonte conferida" : "Não verificado"} · Coletado em {s.collected_at ? new Date(s.collected_at).toLocaleDateString("pt-BR") : "data não informada"}</small>{s.source_url && <a className="profile-source-note" href={s.source_url} target="_blank" rel="noreferrer">Consultar fonte: {s.source_agency || "órgão responsável"} ↗</a>}</div><div className="staff-values"><strong>{s.staff_count === null ? "Não informado" : s.staff_count + " pessoas"}</strong><b>{money(s.monthly_cost)}</b></div></article>) : <p className="profile-muted">Dados agregados de pessoal e custos ainda não cadastrados.</p>}
        <p className="profile-note">Esta área apresenta somente quantitativos e valores agregados por categoria. Não publica nomes ou registros individuais de servidores.</p>
      </section>

      <p className="directory-note">As informações exibidas dependem dos registros existentes na plataforma. As referências documentais podem ser abertas nos links indicados em cada registro.</p>
    </div>
  </main>;
}
