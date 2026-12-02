"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Politician = { id: string; name: string };
type Mandate = { id: string; politician_id: string; position: string; sphere: string; status: string };
type Option = { id: string; title: string };

const input: React.CSSProperties = { width: "100%", padding: 11, border: "1px solid #cbd5e1", borderRadius: 7, marginTop: 6, marginBottom: 14, boxSizing: "border-box" };
const button: React.CSSProperties = { padding: "12px 18px", border: 0, borderRadius: 7, background: "#172554", color: "#fff", fontWeight: 700, cursor: "pointer" };
const card: React.CSSProperties = { border: "1px solid #dbe2ea", borderRadius: 10, padding: 20, marginBottom: 22, background: "#fff" };

export default function MonitoramentoPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [politicianId, setPoliticianId] = useState("");
  const [mandateId, setMandateId] = useState("");
  const [action, setAction] = useState({ action_type: "bill", title: "", description: "", protocol_number: "", action_date: "", status: "pending", outcome_date: "", official_url: "", source_agency: "" });
  const [commitment, setCommitment] = useState({ title: "", description: "", status: "not_evaluated", campaign_source_url: "", evidence_url: "", evaluation_notes: "" });
  const [staff, setStaff] = useState({ reference_month: new Date().toISOString().slice(0,7), staff_type: "commissioned", category: "", staff_count: "", monthly_cost: "", source_agency: "", source_url: "" });
  const [pendingMandates, setPendingMandates] = useState<any[]>([]);
  const [pendingActions, setPendingActions] = useState<any[]>([]);
  const [pendingCommitments, setPendingCommitments] = useState<any[]>([]);
  const [pendingStaff, setPendingStaff] = useState<any[]>([]);

  useEffect(() => { initialize(); }, []);

  async function initialize() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) { window.location.href = "/login"; return; }
    const { data: profile, error } = await supabase.from("profiles").select("role, active").eq("id", data.user.id).single();
    if (error || !profile || profile.role !== "primary" || profile.active !== true) {
      setMessage("Acesso restrito ao administrador principal."); setLoading(false); return;
    }
    const [people, terms] = await Promise.all([
      supabase.from("politicians").select("id, name").order("name"),
      supabase.from("mandates").select("id, politician_id, position, sphere, status").order("start_date", { ascending: false })
    ]);
    if (people.error) setMessage("Erro ao carregar políticos: " + people.error.message);
    else setPoliticians(people.data || []);
    if (terms.error) setMessage("Erro ao carregar mandatos: " + terms.error.message);
    else setMandates(terms.data || []);
    await loadPending();
    setLoading(false);
  }

  async function loadPending() {
    const [m, a, c, s] = await Promise.all([
      supabase.from("mandates").select("id,position,sphere,source_name,source_url,politicians(name)").eq("verified", false).order("start_date", { ascending: false }).limit(200),
      supabase.from("political_actions").select("id,title,action_type,official_url,source_agency,politicians(name)").eq("verified", false).order("action_date", { ascending: false }).limit(100),
      supabase.from("politician_commitments").select("id,title,campaign_source_url,evidence_url,politicians(name)").eq("verified", false).limit(100),
      supabase.from("politician_staff_snapshots").select("id,category,reference_month,source_url,source_agency,politicians(name)").eq("verified", false).order("reference_month", { ascending: false }).limit(100)
    ]);
    setPendingMandates(m.data || []);
    setPendingActions(a.data || []);
    setPendingCommitments(c.data || []);
    setPendingStaff(s.data || []);
  }

  async function verifyRecord(table: string, id: string) {
    setSaving(true);
    setMessage("");
    const update = table === "politician_staff_snapshots" ? { verified: true } : { verified: true, source_checked_at: new Date().toISOString() };
    const { error } = await supabase.from(table).update(update).eq("id", id);
    if (error) setMessage("Não foi possível verificar o registro: " + error.message);
    else {
      setMessage("Registro marcado como verificado. A fonte deve permanecer acessível para conferência pública.");
      await loadPending();
    }
    setSaving(false);
  }

  const availableMandates = mandates.filter(m => m.politician_id === politicianId);
  const selectedMandate = mandates.find(m => m.id === mandateId);

  function selectPolitician(value: string) {
    setPoliticianId(value);
    setMandateId("");
  }

  async function save(table: string, payload: Record<string, unknown>, success: string) {
    setSaving(true); setMessage("");
    const { error } = await supabase.from(table).insert(payload);
    setMessage(error ? "Erro ao salvar: " + error.message : success);
    setSaving(false);
  }

  async function submitAction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!politicianId || !mandateId) { setMessage("Selecione o político e o mandato."); return; }
    await save("political_actions", {
      politician_id: politicianId, mandate_id: mandateId, ...action,
      action_date: action.action_date || null, outcome_date: action.outcome_date || null,
      official_url: action.official_url || null, protocol_number: action.protocol_number || null,
      description: action.description || null, source_agency: action.source_agency || null,
      verified: false
    }, "Ação institucional registrada como não verificada. Confira a fonte antes de marcar como verificada.");
    setAction({ action_type: "bill", title: "", description: "", protocol_number: "", action_date: "", status: "pending", outcome_date: "", official_url: "", source_agency: "" });
  }

  async function submitCommitment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!politicianId || !mandateId) { setMessage("Selecione o político e o mandato."); return; }
    await save("politician_commitments", {
      politician_id: politicianId, mandate_id: mandateId, ...commitment,
      campaign_source_url: commitment.campaign_source_url || null,
      evidence_url: commitment.evidence_url || null,
      description: commitment.description || null,
      evaluation_notes: commitment.evaluation_notes || null,
      verified: false
    }, "Compromisso registrado. A avaliação permanece separada da informação oficial e ainda não está verificada.");
    setCommitment({ title: "", description: "", status: "not_evaluated", campaign_source_url: "", evidence_url: "", evaluation_notes: "" });
  }

  async function submitStaff(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!politicianId || !mandateId) { setMessage("Selecione o político e o mandato."); return; }
    const count = staff.staff_count === "" ? null : Number(staff.staff_count);
    const cost = staff.monthly_cost === "" ? null : Number(staff.monthly_cost.replace(",", "."));
    if ((count !== null && (!Number.isInteger(count) || count < 0)) || (cost !== null && (!Number.isFinite(cost) || cost < 0))) {
      setMessage("Informe quantitativos e custos válidos, sem valores negativos."); return;
    }
    await save("politician_staff_snapshots", {
      politician_id: politicianId, mandate_id: mandateId,
      reference_month: staff.reference_month + "-01",
      staff_type: staff.staff_type, category: staff.category,
      staff_count: count, monthly_cost: cost,
      source_agency: staff.source_agency || null, source_url: staff.source_url || null,
      verified: false
    }, "Registro agregado de pessoal salvo como não verificado.");
    setStaff({ ...staff, category: "", staff_count: "", monthly_cost: "", source_agency: "", source_url: "" });
  }

  if (loading) return <main style={{ padding: 28 }}>Carregando módulo…</main>;

  return <main style={{ maxWidth: 920, margin: "0 auto", padding: 22, color: "#172033", fontFamily: "Arial, sans-serif" }}>
    <a href="/admin" style={{ color: "#1d4ed8" }}>← Painel administrativo</a>
    <h1>Monitoramento político</h1>
    <p>Registre atividades, compromissos e dados agregados com referência documental. Todo registro novo começa como não verificado.</p>
    {message && <p role="status" style={{ background: "#eff6ff", padding: 13, borderRadius: 7 }}>{message}</p>}
    <section style={card}>
      <h2>Vincular registros a um mandato</h2>
      <label>Político</label>
      <select style={input} value={politicianId} onChange={e => selectPolitician(e.target.value)}>
        <option value="">Selecione</option>{politicians.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <label>Mandato</label>
      <select style={input} value={mandateId} onChange={e => setMandateId(e.target.value)} disabled={!politicianId}>
        <option value="">Selecione o mandato</option>{availableMandates.map(m => <option key={m.id} value={m.id}>{m.position} · {m.sphere} · {m.status}</option>)}
      </select>
      {politicianId && availableMandates.length === 0 && <p>Esse político ainda não possui mandato cadastrado.</p>}
    </section>

    <section style={card}>
      <h2>Revisão de registros pendentes</h2>
      <p>Confira o documento original antes de marcar qualquer informação como verificada. Registros sem fonte documental acessível devem permanecer pendentes.</p>
      <h3>Mandatos ({pendingMandates.length})</h3>
      {pendingMandates.map(item => <article key={item.id} style={{ borderTop: "1px solid #e2e8f0", padding: "12px 0" }}><strong>{item.politicians?.name || "Político não identificado"}</strong><p>{item.position} · {item.sphere} · {item.source_name || "Fonte não identificada"}</p>{item.source_url ? <p><a href={item.source_url} target="_blank" rel="noreferrer">Abrir fonte documental</a></p> : <p>Sem link documental cadastrado.</p>}<button style={button} disabled={saving || !item.source_url || !item.source_name} onClick={() => verifyRecord("mandates", item.id)}>Confirmar conferência do mandato</button></article>)}
      <h3>Ações institucionais ({pendingActions.length})</h3>
      {pendingActions.map(item => <article key={item.id} style={{ borderTop: "1px solid #e2e8f0", padding: "12px 0" }}><strong>{item.title}</strong><p>{item.politicians?.name || "Político não identificado"} · {item.action_type} · {item.source_agency || "Órgão não informado"}</p>{item.official_url ? <p><a href={item.official_url} target="_blank" rel="noreferrer">Abrir documento oficial</a></p> : <p>Sem link oficial cadastrado.</p>}<button style={button} disabled={saving || !item.official_url} onClick={() => verifyRecord("political_actions", item.id)}>Confirmar verificação</button></article>)}
      <h3>Compromissos ({pendingCommitments.length})</h3>
      {pendingCommitments.map(item => <article key={item.id} style={{ borderTop: "1px solid #e2e8f0", padding: "12px 0" }}><strong>{item.title}</strong><p>{item.politicians?.name || "Político não identificado"}</p>{item.campaign_source_url && <p><a href={item.campaign_source_url} target="_blank" rel="noreferrer">Fonte da campanha</a></p>}{item.evidence_url && <p><a href={item.evidence_url} target="_blank" rel="noreferrer">Evidência</a></p>}<button style={button} disabled={saving || (!item.campaign_source_url || !item.evidence_url)} onClick={() => verifyRecord("politician_commitments", item.id)}>Confirmar verificação</button></article>)}
      <h3>Estrutura de pessoal ({pendingStaff.length})</h3>
      {pendingStaff.map(item => <article key={item.id} style={{ borderTop: "1px solid #e2e8f0", padding: "12px 0" }}><strong>{item.category || "Categoria não informada"}</strong><p>{item.politicians?.name || "Político não identificado"} · {item.reference_month} · {item.source_agency || "Órgão não informado"}</p>{item.source_url ? <p><a href={item.source_url} target="_blank" rel="noreferrer">Abrir fonte oficial</a></p> : <p>Sem link oficial cadastrado.</p>}<button style={button} disabled={saving || !item.source_url} onClick={() => verifyRecord("politician_staff_snapshots", item.id)}>Confirmar verificação</button></article>)}
      {!pendingMandates.length && !pendingActions.length && !pendingCommitments.length && !pendingStaff.length && <p>Não há registros pendentes para revisão.</p>}
    </section>

    <section style={card}>
      <h2>1. Ações institucionais</h2>
      <p>Projetos, leis, requerimentos, indicações, votações, discursos e presença. Não confunda projeto apresentado com lei aprovada ou sancionada.</p>
      <form onSubmit={submitAction}>
        <label>Tipo de ação</label>
        <select style={input} value={action.action_type} onChange={e => setAction({ ...action, action_type: e.target.value })}>
          <option value="bill">Projeto apresentado</option><option value="law">Lei</option><option value="request">Requerimento</option><option value="indication">Indicação</option><option value="motion">Moção</option><option value="vote">Votação</option><option value="speech">Discurso</option><option value="attendance">Presença</option><option value="other">Outro</option>
        </select>
        <label>Título ou identificação</label><input style={input} required value={action.title} onChange={e => setAction({ ...action, title: e.target.value })} />
        <label>Descrição e contexto</label><textarea style={{ ...input, minHeight: 90 }} value={action.description} onChange={e => setAction({ ...action, description: e.target.value })} />
        <label>Número do protocolo</label><input style={input} value={action.protocol_number} onChange={e => setAction({ ...action, protocol_number: e.target.value })} />
        <label>Data da ação</label><input style={input} type="date" value={action.action_date} onChange={e => setAction({ ...action, action_date: e.target.value })} />
        <label>Situação</label><input style={input} value={action.status} onChange={e => setAction({ ...action, status: e.target.value })} />
        <label>Data do resultado (se houver)</label><input style={input} type="date" value={action.outcome_date} onChange={e => setAction({ ...action, outcome_date: e.target.value })} />
        <label>Órgão/fonte responsável</label><input style={input} value={action.source_agency} onChange={e => setAction({ ...action, source_agency: e.target.value })} />
        <label>Link oficial do documento</label><input style={input} type="url" value={action.official_url} onChange={e => setAction({ ...action, official_url: e.target.value })} />
        <button style={button} disabled={saving || !mandateId}>Salvar ação institucional</button>
      </form>
    </section>

    <section style={card}>
      <h2>2. Compromissos de campanha</h2>
      <p>Registre a promessa com sua fonte e documente a avaliação sem apresentá-la como dado oficial.</p>
      <form onSubmit={submitCommitment}>
        <label>Compromisso</label><input style={input} required value={commitment.title} onChange={e => setCommitment({ ...commitment, title: e.target.value })} />
        <label>Descrição</label><textarea style={{ ...input, minHeight: 80 }} value={commitment.description} onChange={e => setCommitment({ ...commitment, description: e.target.value })} />
        <label>Situação da avaliação</label>
        <select style={input} value={commitment.status} onChange={e => setCommitment({ ...commitment, status: e.target.value })}>
          <option value="not_evaluated">Não avaliado</option><option value="in_progress">Em andamento</option><option value="completed">Cumprido</option><option value="partially_completed">Parcialmente cumprido</option><option value="not_completed">Não cumprido</option>
        </select>
        <label>Link da fonte de campanha</label><input style={input} type="url" value={commitment.campaign_source_url} onChange={e => setCommitment({ ...commitment, campaign_source_url: e.target.value })} />
        <label>Link da evidência/documento</label><input style={input} type="url" value={commitment.evidence_url} onChange={e => setCommitment({ ...commitment, evidence_url: e.target.value })} />
        <label>Notas de avaliação e justificativa</label><textarea style={{ ...input, minHeight: 80 }} value={commitment.evaluation_notes} onChange={e => setCommitment({ ...commitment, evaluation_notes: e.target.value })} />
        <button style={button} disabled={saving || !mandateId}>Salvar compromisso</button>
      </form>
    </section>

    <section style={card}>
      <h2>3. Pessoal e estrutura — dados agregados</h2>
      <p>Cadastre somente totais por categoria e custo agregado. Não insira nomes, CPFs, matrículas ou registros individuais de servidores.</p>
      <form onSubmit={submitStaff}>
        <label>Mês de referência</label><input style={input} type="month" required value={staff.reference_month} onChange={e => setStaff({ ...staff, reference_month: e.target.value })} />
        <label>Tipo de estrutura</label>
        <select style={input} value={staff.staff_type} onChange={e => setStaff({ ...staff, staff_type: e.target.value })}>
          <option value="commissioned">Cargos em comissão</option><option value="cabinet">Gabinete</option><option value="secretariat">Secretarias</option><option value="other">Outros</option>
        </select>
        <label>Categoria agregada (ex.: CAS-1, CAS-2, secretários)</label><input style={input} required value={staff.category} onChange={e => setStaff({ ...staff, category: e.target.value })} />
        <label>Quantidade total</label><input style={input} type="number" min="0" step="1" value={staff.staff_count} onChange={e => setStaff({ ...staff, staff_count: e.target.value })} />
        <label>Custo mensal total (R$)</label><input style={input} inputMode="decimal" value={staff.monthly_cost} onChange={e => setStaff({ ...staff, monthly_cost: e.target.value })} />
        <label>Órgão/fonte responsável</label><input style={input} value={staff.source_agency} onChange={e => setStaff({ ...staff, source_agency: e.target.value })} />
        <label>Link da fonte oficial</label><input style={input} type="url" value={staff.source_url} onChange={e => setStaff({ ...staff, source_url: e.target.value })} />
        <button style={button} disabled={saving || !mandateId}>Salvar quantitativo agregado</button>
      </form>
    </section>
  </main>;
}
