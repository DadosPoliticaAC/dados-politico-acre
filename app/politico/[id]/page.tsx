"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { politicianPhoto } from "@/lib/politician-photos";

type Politician = { id: string; name: string; photo_url: string | null; biography: string | null; birth_date: string | null; birth_place: string | null };
type Mandate = { id: string; position: string; sphere: string; start_date: string | null; end_date: string | null; status: string; source_name: string | null; source_url: string | null; source_checked_at: string | null; verified: boolean; municipalities: { name: string } | null; parties: { acronym: string } | null };
type Action = { id: string; action_type: string; title: string; description: string | null; protocol_number: string | null; action_date: string | null; status: string | null; outcome_date: string | null; official_url: string | null; source_agency: string | null; verified: boolean; source_checked_at: string | null };
type Commitment = { id: string; title: string; description: string | null; status: string; campaign_source_url: string | null; evidence_url: string | null; evaluation_notes: string | null; verified: boolean; source_checked_at: string | null };
type Staff = { id: string; reference_month: string; staff_type: string; category: string | null; staff_count: number | null; monthly_cost: number | null; source_agency: string | null; source_url: string | null; verified: boolean; collected_at: string | null };
type Compensation = { id: string; reference_month: string; compensation_type: string; gross_monthly: number | null; net_monthly: number | null; allowances_monthly: number | null; other_payments_monthly: number | null; source_agency: string | null; source_url: string; source_document: string | null; verified: boolean; notes: string | null };
type LegislativeStaffMember = { id: string; full_name: string; position_title: string; employment_type: string | null; gross_monthly: number | null; net_monthly: number | null; reference_month: string; appointment_date: string | null; termination_date: string | null; source_agency: string | null; source_url: string; verified: boolean };
type LegislativeExpense = { id: string; category: string; description: string | null; amount: number; expense_date: string; official_record_id: string | null; source_name: string | null; source_url: string | null; verified: boolean };
type LegislativeActivitySummary = { id: string; reference_year: number; bills_authored: number | null; other_propositions_authored: number | null; indications_authored: number | null; motions_authored: number | null; requests_authored: number | null; proposals_authored: number | null; proposals_reported: number | null; plenary_votes: number | null; speeches: number | null; plenary_presence_days: number | null; plenary_absences_justified: number | null; plenary_absences_unjustified: number | null; committee_presence_meetings: number | null; committee_absences_justified: number | null; committee_absences_unjustified: number | null; source_agency: string | null; verified: boolean };
type ParliamentaryAmendment = { id: string; reference_year: number; amendment_number: string; beneficiary: string; municipality: string | null; object: string; justification: string | null; custeio_amount: number | null; investment_amount: number | null; total_amount: number; paid_amount: number | null; conceding_agency: string | null; status: string; source_agency: string | null; verified: boolean };
type ElectionResult = { id: string; election_year: number; office: string; candidate_name: string; party_acronym: string | null; votes: number | null; result: string; source_name: string | null; verified: boolean };
type RatingSummary = { average_score: number; total_ratings: number };

const actionNames: Record<string,string> = { bill:"Projeto apresentado", law:"Lei", request:"Requerimento", indication:"Indicação", motion:"Moção", vote:"Votação", speech:"Pronunciamento", attendance:"Presença", other:"Outra atividade" };
const statusNames: Record<string,string> = { active:"Em exercício", elected:"Eleita — posse futura", finished:"Encerrado", interrupted:"Interrompido", not_evaluated:"Não avaliado", in_progress:"Em andamento", completed:"Concluído", partially_completed:"Parcialmente concluído", not_completed:"Não concluído" };

function date(value: string | null) { return value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "Não informado"; }
function ageFromBirthDate(value: string | null) { if (!value) return null; const [year,month,day] = value.split("-").map(Number); const today = new Date(); let age = today.getFullYear() - year; if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age--; return age >= 0 ? age : null; }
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
  const [compensation,setCompensation] = useState<Compensation[]>([]);
  const [legislativeStaff,setLegislativeStaff] = useState<LegislativeStaffMember[]>([]);
  const [legislativeExpenses,setLegislativeExpenses] = useState<LegislativeExpense[]>([]);
  const [activitySummaries,setActivitySummaries] = useState<LegislativeActivitySummary[]>([]);
  const [amendments,setAmendments] = useState<ParliamentaryAmendment[]>([]);
  const [electionResults,setElectionResults] = useState<ElectionResult[]>([]);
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
      const [p,m,a,c,s,comp,lsm,le,las,amd,er,rating,user] = await Promise.all([
        supabase.from("politicians").select("id,name,photo_url,biography,birth_date,birth_place").eq("id",id).maybeSingle(),
        supabase.from("mandates").select("id,position,sphere,start_date,end_date,status,source_name,source_url,source_checked_at,verified,municipalities(name),parties(acronym)").eq("politician_id",id).order("start_date",{ascending:false}),
        supabase.from("political_actions").select("id,action_type,title,description,protocol_number,action_date,status,outcome_date,official_url,source_agency,verified,source_checked_at").eq("politician_id",id).order("action_date",{ascending:false}),
        supabase.from("politician_commitments").select("id,title,description,status,campaign_source_url,evidence_url,evaluation_notes,verified,source_checked_at").eq("politician_id",id),
        supabase.from("politician_staff_snapshots").select("id,reference_month,staff_type,category,staff_count,monthly_cost,source_agency,source_url,verified,collected_at").eq("politician_id",id).order("reference_month",{ascending:false}),
        supabase.from("politician_compensation_snapshots").select("id,reference_month,compensation_type,gross_monthly,net_monthly,allowances_monthly,other_payments_monthly,source_agency,source_url,source_document,verified,notes").eq("politician_id",id).order("reference_month",{ascending:false}),
        supabase.from("legislative_staff_members").select("id,full_name,position_title,employment_type,gross_monthly,net_monthly,reference_month,appointment_date,termination_date,source_agency,source_url,verified").eq("politician_id",id).order("reference_month",{ascending:false}),
        supabase.from("legislative_expenses").select("id,category,description,amount,expense_date,official_record_id,source_name,source_url,verified").eq("politician_id",id).order("expense_date",{ascending:false}),
        supabase.from("legislative_activity_summaries").select("id,reference_year,bills_authored,other_propositions_authored,indications_authored,motions_authored,requests_authored,proposals_authored,proposals_reported,plenary_votes,speeches,plenary_presence_days,plenary_absences_justified,plenary_absences_unjustified,committee_presence_meetings,committee_absences_justified,committee_absences_unjustified,source_agency,verified").eq("politician_id",id).order("reference_year",{ascending:false}),
        supabase.from("parliamentary_amendments").select("id,reference_year,amendment_number,beneficiary,municipality,object,justification,custeio_amount,investment_amount,total_amount,paid_amount,conceding_agency,status,source_agency,verified").eq("politician_id",id).order("reference_year",{ascending:false}).order("amendment_number"),
        supabase.from("public_election_results").select("id,election_year,office,candidate_name,party_acronym,votes,result,source_name,verified").eq("politician_id",id).order("election_year",{ascending:false}),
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
      setCompensation((comp.data || []) as Compensation[]);
      setLegislativeStaff((lsm.data || []) as LegislativeStaffMember[]);
      setLegislativeExpenses((le.data || []) as LegislativeExpense[]);
      setActivitySummaries((las.data || []) as LegislativeActivitySummary[]);
      setAmendments((amd.data || []) as ParliamentaryAmendment[]);
      setElectionResults((er.data || []) as ElectionResult[]);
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

  const verifiedStaff = staff.filter(x => x.verified);
  const verifiedCompensation = compensation.filter(x => x.verified);
  const verifiedLegislativeStaff = legislativeStaff.filter(x => x.verified);
  const verifiedLegislativeExpenses = legislativeExpenses.filter(x => x.verified);
  const verifiedActions = actions.filter(x => x.verified);
  const latestStaff = verifiedStaff.length ? verifiedStaff[0] : null;
  const staffCount = latestStaff ? verifiedStaff.filter(x => x.reference_month === latestStaff.reference_month).reduce((sum,x) => sum + (x.staff_count ?? 0), 0) : null;
  const latestStaffRows = latestStaff ? verifiedStaff.filter(x => x.reference_month === latestStaff.reference_month) : [];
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
  const approvedProjects = verifiedActions.filter(x => x.action_type === "bill" && isApproved(x.status)).length;
  const ongoingProjects = verifiedActions.filter(x => x.action_type === "bill" && isOngoing(x.status)).length;
  const decidedProjects = verifiedActions.filter(x => x.action_type === "bill" && isDecided(x.status)).length;
  const performanceRate = decidedProjects ? Math.round(approvedProjects / decidedProjects * 100) : null;
  const chartMax = Math.max(approvedProjects, ongoingProjects, 1);

  if (loading) return <main className="directory-page"><div className="wrap">Carregando perfil...</div></main>;
  if (error || !person) return <main className="directory-page"><div className="wrap"><Link href="/consulta" className="directory-back">← Voltar à consulta</Link><p className="directory-error">{error || "Perfil indisponível."}</p></div></main>;

  return <main className="directory-page">
    <div className="wrap directory-wrap">
      <Link href="/consulta" className="directory-back">← Voltar à consulta</Link>
      <section className="profile-hero">
        <div className="profile-photo">{politicianPhoto(person.name, person.photo_url) ? <img src={politicianPhoto(person.name, person.photo_url)!} alt={"Foto oficial de " + person.name}/> : <span>{person.name.split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase()}</span>}</div>
        <div><span className="section-kicker">PERFIL PÚBLICO</span><h1>{person.name}</h1><p>{mandates[0]?.position || "Cargo não cadastrado"} {mandates[0]?.parties?.acronym ? " · " + mandates[0].parties.acronym : ""}</p><p className="profile-bio-facts">Idade: {ageFromBirthDate(person.birth_date) === null ? "Não informada" : `${ageFromBirthDate(person.birth_date)} anos`} · Nascimento: {date(person.birth_date)} · Naturalidade: {person.birth_place || "Não informada"}</p></div>
      </section>


      <section className="profile-section">
        <h2>Painel de atuação individual</h2>
        <p className="profile-muted">Indicadores calculados a partir dos registros cadastrados nesta plataforma. Dados ausentes não são tratados como zero.</p>
        <div className="profile-metric-grid">
          <article className="profile-metric"><span>Pessoal no último mês informado</span><strong>{staffCount === null ? "—" : staffCount.toLocaleString("pt-BR")}</strong><small>{latestStaff ? latestStaff.reference_month : "Sem dados cadastrados"}</small></article>
          <article className="profile-metric"><span>Custo mensal agregado de pessoal</span><strong>{staffCost === null ? "—" : money(staffCost)}</strong><small>{latestStaff ? latestStaff.reference_month : "Sem dados cadastrados"}</small></article>
          <article className="profile-metric"><span>Projetos aprovados</span><strong>{verifiedActions.some(x=>x.action_type==="bill") ? approvedProjects : "—"}</strong><small>Com situação registrada como aprovada, sancionada ou promulgada</small></article>
          <article className="profile-metric"><span>Projetos em curso</span><strong>{verifiedActions.some(x=>x.action_type==="bill") ? ongoingProjects : "—"}</strong><small>Com situação registrada como em andamento, tramitação, comissão ou pendente</small></article>
          <article className="profile-metric"><span>Taxa de aprovação registrada</span><strong>{performanceRate === null ? "—" : performanceRate + "%"}</strong><small>{decidedProjects ? "Aprovados ÷ projetos com desfecho registrado" : "Sem projetos com desfecho suficiente"}</small></article>
          <article className="profile-metric"><span>Remuneração bruta do mandato</span><strong>{verifiedCompensation.length ? money(verifiedCompensation[0].gross_monthly) : "—"}</strong><small>{verifiedCompensation[0] ? `${verifiedCompensation[0].reference_month} · ${verifiedCompensation[0].compensation_type}` : "Valor oficial ainda não conferido"}</small></article>
        </div>
        <div className="profile-data-charts" aria-label="Gráficos de dados individuais do político">
          <article className={`profile-data-chart ${verifiedCompensation.length ? "" : "is-empty"}`}>
            <div className="profile-data-chart-heading"><h3>Remuneração ao longo do mandato</h3><span>{verifiedCompensation.length ? "Fonte conferida" : "Aguardando dados conferidos"}</span></div>
            <div className="profile-data-chart-plot">
              <div className="profile-chart-axis"><span>R$</span><span>—</span><span>—</span><span>0</span></div>
              <div className={`profile-chart-columns ${verifiedCompensation.length ? "" : "is-empty"}`}>
                {(verifiedCompensation.length ? verifiedCompensation.slice(0,6).reverse() : Array.from({length:6},(_,i)=>null)).map((row,i)=><div className="profile-chart-column" key={row?.id || "salary-empty-"+i}><i className={row ? "" : "empty"} style={{height:row?.gross_monthly ? Math.max(8,Math.min(100,row.gross_monthly/Math.max(...verifiedCompensation.map(x=>x.gross_monthly||0),1)*100))+"%" : "0%"}}/><small>{row?.reference_month || "—"}</small></div>)}
              </div>
            </div>
            {!verifiedCompensation.length && <p className="profile-chart-empty">Sem registros de remuneração para compor a série histórica.</p>}
          </article>
          <article className={`profile-data-chart ${verifiedLegislativeStaff.length ? "" : "is-empty"}`}>
            <div className="profile-data-chart-heading"><h3>Equipe do gabinete</h3><span>{verifiedLegislativeStaff.length ? "Fonte conferida" : "Aguardando dados conferidos"}</span></div>
            <div className="profile-chart-rows">
              {["Assessores","Comissionados","Outros vínculos"].map((label,i)=><div className="profile-chart-row" key={label}><span>{label}</span><div className="profile-chart-track"><i className={verifiedLegislativeStaff.length ? "" : "empty"} style={{width:verifiedLegislativeStaff.length ? Math.min(100,verifiedLegislativeStaff.filter(x=>i===0? /assessor/i.test(x.position_title):i===1? /comission/i.test(x.employment_type||""):true).length/Math.max(verifiedLegislativeStaff.length,1)*100)+"%" : "0%"}}/></div><b>{verifiedLegislativeStaff.length ? verifiedLegislativeStaff.filter(x=>i===0? /assessor/i.test(x.position_title):i===1? /comission/i.test(x.employment_type||""):true).length : "—"}</b></div>)}
            </div>
            {!verifiedLegislativeStaff.length && <p className="profile-chart-empty">A estrutura do gráfico está pronta; os quantitativos serão exibidos após a importação da equipe deste gabinete.</p>}
          </article>
          <article className={`profile-data-chart ${verifiedLegislativeExpenses.length ? "" : "is-empty"}`}>
            <div className="profile-data-chart-heading"><h3>Despesas individualizadas do gabinete</h3><span>{verifiedLegislativeExpenses.length ? "Fonte conferida" : "Aguardando dados conferidos"}</span></div>
            <div className="profile-chart-plot">
              <div className="profile-chart-axis"><span>R$</span><span>—</span><span>—</span><span>0</span></div>
              <div className={`profile-chart-columns ${verifiedLegislativeExpenses.length ? "" : "is-empty"}`}>
                {(verifiedLegislativeExpenses.length ? verifiedLegislativeExpenses.slice(0,6).reverse() : Array.from({length:6},(_,i)=>null)).map((row,i)=><div className="profile-chart-column" key={row?.id || "expense-empty-"+i}><i className={`expense ${row ? "" : "empty"}`} style={{height:row ? Math.max(8,Math.min(100,Number(row.amount)/Math.max(...verifiedLegislativeExpenses.map(x=>Number(x.amount)||0),1)*100))+"%" : "0%"}}/><small>{row ? date(row.expense_date) : "—"}</small></div>)}
              </div>
            </div>
            {!verifiedLegislativeExpenses.length && <p className="profile-chart-empty">Nenhuma despesa individualizada foi importada para este gabinete.</p>}
          </article>
        </div>
        <div className="profile-chart">
          <h3>Projetos legislativos registrados</h3>
          <div className="profile-chart-row"><span>Aprovados</span><div className="profile-chart-track"><i className={verifiedActions.some(x=>x.action_type==="bill") ? "" : "empty"} style={{width: (approvedProjects/chartMax*100)+"%"}} /></div><b>{actions.some(x=>x.action_type==="bill") ? approvedProjects : "—"}</b></div>
          <div className="profile-chart-row"><span>Em curso</span><div className="profile-chart-track"><i className={`ongoing ${actions.some(x=>x.action_type==="bill") ? "" : "empty"}`} style={{width: (ongoingProjects/chartMax*100)+"%"}} /></div><b>{actions.some(x=>x.action_type==="bill") ? ongoingProjects : "—"}</b></div>
          <p className="profile-note">A classificação depende do texto de situação registrado em cada proposição. A taxa não mede qualidade, impacto ou relevância das propostas e não substitui análise qualitativa.</p>
        </div>
      </section>

      <section className="profile-section"><h2>Histórico de mandatos</h2>
        {mandates.length ? mandates.map(m=><article className="profile-record" key={m.id}><div><strong>{m.position}</strong><p>{m.municipalities?.name || (m.sphere === "state" ? "Estado do Acre" : "Representação federal")} · {m.parties?.acronym || "Partido não informado"}</p><small>{date(m.start_date)} a {date(m.end_date)}</small></div><span className="record-status">{statusNames[m.status] || m.status} · {verification(m.source_checked_at,m.verified)}</span></article>) : <p className="profile-muted">Histórico de mandatos ainda não cadastrado.</p>}
      </section>

      <section className="profile-section"><h2>Resultados eleitorais</h2>
        {electionResults.length ? electionResults.map(row=><article className="profile-record" key={row.id}><div>
          <span className="section-kicker">Eleições {row.election_year} · {row.office}</span>
          <strong>{row.candidate_name}</strong>
          <small>Partido na candidatura: {row.party_acronym || "Não informado"}</small>
          <small>Situação: {row.result}</small>
          <small>{row.source_name || "Fonte eleitoral"} · {row.verified ? "Resultado conferido" : "Conferência pendente"}</small>
        </div><div className="staff-values"><strong>{row.votes === null ? "Votos não informados" : row.votes.toLocaleString("pt-BR") + " votos"}</strong></div></article>) : <p className="profile-muted">Resultados eleitorais ainda não vinculados a este perfil.</p>}
      </section>

      <section className="profile-section"><h2>Avaliação popular</h2><p className="profile-muted">Média das avaliações de usuários autenticados. Para preservar a privacidade, o resultado só aparece após cinco avaliações. Esta nota representa opinião popular, não desempenho institucional comprovado.</p>{ratingSummary ? <div className="profile-metric-grid"><article className="profile-metric"><span>Nota popular média</span><strong>{Number(ratingSummary.average_score).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1})}/10</strong><small>{ratingSummary.total_ratings} avaliações registradas</small></article></div> : <p className="profile-note">Ainda não há avaliações suficientes para publicar uma média. São necessárias pelo menos cinco avaliações.</p>}{userId ? <div className="rating-form"><label htmlFor="popular-score">Sua nota (0 a 10)</label><select id="popular-score" value={myScore} onChange={event=>setMyScore(event.target.value)}><option value="">Selecione uma nota</option>{Array.from({length:11},(_,score)=><option key={score} value={score}>{score}</option>)}</select><button type="button" disabled={!myScore || savingRating} onClick={submitRating}>{savingRating ? "Registrando…" : myScore ? "Enviar ou atualizar avaliação" : "Selecione uma nota"}</button>{ratingMessage && <p role="status">{ratingMessage}</p>}<small>É permitida uma avaliação por conta para cada político. Você pode atualizar sua nota.</small></div> : <p className="profile-note"><Link href="/login">Entre na sua conta</Link> para avaliar este político. É permitido um voto por conta.</p>}</section>

      <section className="profile-section"><h2>Biografia e histórico político</h2><p className="profile-description">{person.biography || "Biografia ainda não cadastrada."}</p></section>

      <section className="profile-section"><h2>Atividade institucional</h2>
        {actions.length ? actions.map(a=><article className="profile-record" key={a.id}><div><span className="section-kicker">{actionNames[a.action_type] || a.action_type}</span><strong>{a.title}</strong>{a.description && <p>{a.description}</p>}<small>{date(a.action_date)} · {a.protocol_number || "Protocolo não informado"} · {a.source_agency || "Órgão não informado"}</small>{a.status && <small>Situação registrada: {a.status}</small>}{a.outcome_date && <small>Data do resultado: {date(a.outcome_date)}</small>}</div><span className="record-status">{verification(a.source_checked_at, a.verified)}</span></article>) : <p className="profile-muted">Atividades e proposições ainda não cadastradas.</p>}
      </section>

      <section className="profile-section"><h2>Resumo anual da atividade legislativa</h2>
        {activitySummaries.length ? activitySummaries.map(row=><article className="profile-record" key={row.id}>
          <div style={{width:"100%"}}>
            <strong>Ano {row.reference_year}</strong>
            <div className="profile-metric-grid" style={{marginTop:12}}>
              {[
                ["Projetos de lei e complementares",row.bills_authored],["Outras proposições",row.other_propositions_authored],["Indicações",row.indications_authored],["Moções",row.motions_authored],["Requerimentos",row.requests_authored],
                ["Proposições de autoria",row.proposals_authored],["Proposições relatadas",row.proposals_reported],["Votações nominais",row.plenary_votes],["Discursos em plenário",row.speeches],
                ["Presenças em plenário (dias)",row.plenary_presence_days],["Ausências justificadas",row.plenary_absences_justified],["Ausências não justificadas",row.plenary_absences_unjustified],
                ["Presenças em comissões",row.committee_presence_meetings],["Ausências justificadas em comissões",row.committee_absences_justified],["Ausências não justificadas em comissões",row.committee_absences_unjustified]
              ].filter((item): item is [string,number] => item[1] !== null).map(([label,value])=><div className="profile-metric" key={label}><span>{label}</span><strong>{value.toLocaleString("pt-BR")}</strong></div>)}
            </div>
            <small>{row.source_agency || "Fonte institucional"} · {row.verified ? "Dados conferidos" : "Conferência pendente"}</small>
          </div>
        </article>) : <p className="profile-muted">Resumo anual de atividade ainda não importado. A ausência de resumo não significa ausência de atuação parlamentar.</p>}
        <p className="profile-note">Os quantitativos são reproduzidos conforme os painéis oficiais de cada órgão e não substituem a consulta individual de cada proposição, votação ou presença.</p>
      </section>

      <section className="profile-section"><h2>Emendas parlamentares</h2>
        {amendments.length ? <>
          <div className="profile-metric-grid"><article className="profile-metric"><span>Valor total publicado em editais cadastrados</span><strong>{money(amendments.reduce((sum,row)=>sum+Number(row.total_amount||0),0))}</strong><small>{amendments.length} emenda(s) cadastrada(s); não representa valor pago</small></article></div>
          {amendments.map(row=><article className="profile-record" key={row.id}><div>
            <span className="section-kicker">Emenda {row.amendment_number} · {row.reference_year}</span>
            <strong>{row.beneficiary}</strong>
            <p>{row.object}</p>
            {row.justification && <small>Justificativa: {row.justification}</small>}
            <small>Município: {row.municipality || "Abrangência estadual não especificada"} · Concedente: {row.conceding_agency || "Não informado"}</small>
            <small>{row.status}</small>
            <small>{row.source_agency || "Fonte institucional"} · {row.verified ? "Documento conferido" : "Conferência pendente"}</small>
          </div><div className="staff-values">
            <strong>Total: {money(row.total_amount)}</strong>
            <small>Custeio: {money(row.custeio_amount)}</small>
            <small>Investimento: {money(row.investment_amount)}</small>
            <b>Pago: {money(row.paid_amount)}</b>
          </div></article>)}
        </> : <p className="profile-muted">Emendas parlamentares ainda não importadas para este perfil. Ausência de registro não significa ausência de emendas.</p>}
        <p className="profile-note">Os valores apresentados são os totais publicados no edital. Não comprovam transferência, empenho, liquidação ou pagamento. A execução financeira só será informada quando houver documento específico.</p>
      </section>

      <section className="profile-section"><h2>Compromissos públicos</h2>
        {commitments.length ? commitments.map(c=><article className="profile-record" key={c.id}><div><strong>{c.title}</strong>{c.description && <p>{c.description}</p>}<small>{c.evaluation_notes || "Sem observação de avaliação."}</small></div><span className="record-status">{statusNames[c.status] || c.status}{c.verified ? " · " + verification(c.source_checked_at, true) : " · Avaliação não verificada"}</span></article>) : <p className="profile-muted">Compromissos ainda não cadastrados. Ausência de registro não significa descumprimento.</p>}
      </section>

      <section className="profile-section"><h2>Estrutura de pessoal e custos agregados</h2>
        {staff.length ? staff.map(s=><article className="profile-record" key={s.id}><div><strong>{s.category || s.staff_type}</strong><p>Referência: {s.reference_month} · Tipo: {s.staff_type}</p><small>{s.source_agency || "Órgão não informado"} · {s.verified ? "Fonte conferida" : "Não verificado"} · Coletado em {s.collected_at ? new Date(s.collected_at).toLocaleDateString("pt-BR") : "data não informada"}</small></div><div className="staff-values"><strong>{s.staff_count === null ? "Não informado" : s.staff_count + " pessoas"}</strong><b>{money(s.monthly_cost)}</b></div></article>) : <p className="profile-muted">Dados agregados de pessoal e custos ainda não cadastrados.</p>}
        <p className="profile-note">Esta área apresenta somente quantitativos e valores agregados por categoria. Não publica nomes ou registros individuais de servidores.</p>
      </section>

      <section className="profile-section"><h2>Remuneração do mandato</h2>
        {compensation.length ? compensation.map(row=><article className="profile-record" key={row.id}><div><strong>{row.compensation_type}</strong><p>Competência: {row.reference_month}</p><small>{row.source_agency || "Órgão não informado"} · {row.verified ? "Documento conferido" : "Conferência pendente"}</small>{row.source_document && <small>Documento: {row.source_document}</small>}{row.notes && <p>{row.notes}</p>}</div><div className="staff-values"><strong>Bruto: {money(row.gross_monthly)}</strong><b>Líquido: {money(row.net_monthly)}</b><small>Verbas indenizatórias: {money(row.allowances_monthly)}</small><small>Outros pagamentos: {money(row.other_payments_monthly)}</small></div></article>) : <p className="profile-muted">Remuneração individual do mandato ainda não cadastrada. O valor só será exibido após conferência de ato legal ou folha oficial; não será estimado a partir de tabelas genéricas.</p>}
      </section>

      <section className="profile-section"><h2>Equipe do gabinete</h2>
        {legislativeStaff.length ? legislativeStaff.map(row=><article className="profile-record" key={row.id}><div><strong>{row.full_name}</strong><p>{row.position_title} · {row.employment_type || "Vínculo não informado"}</p><small>Competência: {row.reference_month} · {row.verified ? "Fonte conferida" : "Conferência pendente"}</small>{row.appointment_date && <small>Nomeação: {date(row.appointment_date)}</small>}{row.termination_date && <small>Exoneração: {date(row.termination_date)}</small>}</div><div className="staff-values"><strong>Bruto: {money(row.gross_monthly)}</strong><b>Líquido: {money(row.net_monthly)}</b></div></article>) : <p className="profile-muted">Relação nominal e remuneração da equipe deste gabinete ainda não foram importadas de documento oficial. A ausência de registros não significa gabinete sem servidores.</p>}
      </section>

      <section className="profile-section"><h2>Despesas do gabinete</h2>
        {legislativeExpenses.length ? <><div className="profile-metric-grid"><article className="profile-metric"><span>Total dos lançamentos cadastrados</span><strong>{money(legislativeExpenses.reduce((sum,row)=>sum+Number(row.amount||0),0))}</strong><small>{legislativeExpenses.length} lançamento(s) · não representa necessariamente o teto ou o total anual</small></article></div>{legislativeExpenses.map(row=><article className="profile-record" key={row.id}><div><strong>{row.category}</strong><p>{row.description || "Descrição não informada"}</p><small>{date(row.expense_date)} · {row.official_record_id || "Registro oficial não informado"} · {row.verified ? "Conferido" : "Pendente"}</small></div><div className="staff-values"><b>{money(Number(row.amount))}</b></div></article>)}</> : <p className="profile-muted">Despesas individualizadas deste gabinete ainda não foram importadas. Gastos gerais do órgão não serão atribuídos ao parlamentar sem vínculo documental.</p>}
      </section>

      <p className="directory-note">As informações exibidas dependem dos registros existentes na plataforma. As referências documentais são identificadas na própria plataforma, sem encaminhar o visitante para outros sites.</p>
    </div>
  </main>;
}
