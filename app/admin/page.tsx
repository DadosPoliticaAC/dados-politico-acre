
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Politician = {
  id: string;
  name: string;
  photo_url: string | null;
  biography: string | null;
  birth_date: string | null;
};

type Party = {
  id: number;
  name: string;
  acronym: string;
};

type Municipality = {
  id: number;
  name: string;
};

type Mandate = {
  id: string;
  politician_id: string;
  position: string;
  sphere: string;
  municipality_id: number | null;
  party_id: number | null;
  start_date: string;
  end_date: string | null;
  status: string;
  politician: { name: string } | null;
  party: { name: string; acronym: string } | null;
  municipality: { name: string } | null;
};

type Expense = {
  id: string;
  description: string;
  sphere: string;
  amount: number;
  reference_date: string;
  source_name: string | null;
  source_url: string | null;
  municipality: { name: string } | null;
};

type AppointedPosition = {
  id: string;
  agency: string;
  position_title: string;
  sphere: string;
  quantity: number;
  monthly_cost: number;
  reference_month: string;
  source_name: string | null;
  source_url: string | null;
  municipality: { name: string } | null;
};

type OversightItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  source_name: string | null;
  source_url: string | null;
  politician: { name: string } | null;
  municipality: { name: string } | null;
};

export default function AdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [appointed, setAppointed] = useState<AppointedPosition[]>([]);
  const [oversight, setOversight] = useState<OversightItem[]>([]);

  // Políticos
  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState("");
  const [biografia, setBiografia] = useState("");
  const [aniversario, setAniversario] = useState("");

  // Mandatos
  const [politicianId, setPoliticianId] = useState("");
  const [position, setPosition] = useState("");
  const [sphere, setSphere] = useState("municipal");
  const [municipalityId, setMunicipalityId] = useState("");
  const [partyId, setPartyId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("active");

  // Despesas públicas
  const [expenseDescription, setExpenseDescription] = useState("");
  const [expenseSphere, setExpenseSphere] = useState("state");
  const [expenseMunicipality, setExpenseMunicipality] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [expenseSource, setExpenseSource] = useState("");
  const [expenseUrl, setExpenseUrl] = useState("");

  // Cargos comissionados
  const [agency, setAgency] = useState("");
  const [positionTitle, setPositionTitle] = useState("");
  const [appointedSphere, setAppointedSphere] = useState("state");
  const [appointedMunicipality, setAppointedMunicipality] = useState("");
  const [quantity, setQuantity] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("");
  const [referenceMonth, setReferenceMonth] = useState("");
  const [appointedSource, setAppointedSource] = useState("");
  const [appointedUrl, setAppointedUrl] = useState("");

  // Fiscalização
  const [oversightPolitician, setOversightPolitician] = useState("");
  const [oversightMunicipality, setOversightMunicipality] = useState("");
  const [oversightTitle, setOversightTitle] = useState("");
  const [oversightDescription, setOversightDescription] = useState("");
  const [oversightCategory, setOversightCategory] = useState("transparência");
  const [oversightStatus, setOversightStatus] = useState("open");
  const [oversightSource, setOversightSource] = useState("");
  const [oversightUrl, setOversightUrl] = useState("");

  async function loadPoliticians() {
    const { data, error } = await supabase
      .from("politicians")
      .select("*")
      .order("name");

    if (!error) setPoliticians(data || []);
  }

  async function loadReferenceData() {
    const [partyResult, municipalityResult] = await Promise.all([
      supabase.from("parties").select("*").order("acronym"),
      supabase.from("municipalities").select("*").order("name"),
    ]);

    if (!partyResult.error) setParties(partyResult.data || []);
    if (!municipalityResult.error) {
      setMunicipalities(municipalityResult.data || []);
    }
  }

  async function loadMandates() {
    const { data, error } = await supabase
      .from("mandates")
      .select(`
        *,
        politician:politicians(name),
        party:parties(name, acronym),
        municipality:municipalities(name)
      `)
      .order("start_date", { ascending: false });

    if (!error) {
      setMandates((data || []) as Mandate[]);
    } else {
      setMessage("Erro ao carregar mandatos: " + error.message);
    }
  }

  async function loadExpenses() {
    const { data, error } = await supabase
      .from("public_expenses")
      .select("*, municipality:municipalities(name)")
      .order("reference_date", { ascending: false });

    if (!error) setExpenses((data || []) as Expense[]);
    else setMessage("Erro ao carregar despesas: " + error.message);
  }

  async function loadAppointed() {
    const { data, error } = await supabase
      .from("appointed_positions")
      .select("*, municipality:municipalities(name)")
      .order("reference_month", { ascending: false });

    if (!error) setAppointed((data || []) as AppointedPosition[]);
    else setMessage("Erro ao carregar cargos comissionados: " + error.message);
  }

  async function loadOversight() {
    const { data, error } = await supabase
      .from("oversight_items")
      .select(`
        *,
        politician:politicians(name),
        municipality:municipalities(name)
      `)
      .order("created_at", { ascending: false });

    if (!error) setOversight((data || []) as OversightItem[]);
    else setMessage("Erro ao carregar fiscalização: " + error.message);
  }

  async function loadAll() {
    await Promise.all([
      loadPoliticians(),
      loadReferenceData(),
      loadMandates(),
      loadExpenses(),
      loadAppointed(),
      loadOversight(),
    ]);
  }

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, active")
        .eq("id", user.id)
        .single();

      if (!profile || !profile.active || profile.role !== "primary") {
        setMessage("Acesso não autorizado.");
        setLoading(false);
        return;
      }

      setName(profile.full_name || "Administrador");
      await loadAll();
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function savePolitician(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("politicians").insert({
      name: nome,
      photo_url: foto || null,
      biography: biografia || null,
      birth_date: aniversario || null,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar político: " + error.message);
      return;
    }

    setMessage("Político cadastrado com sucesso.");
    setNome("");
    setFoto("");
    setBiografia("");
    setAniversario("");
    await loadPoliticians();
  }

  async function saveMandate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("mandates").insert({
      politician_id: politicianId,
      position,
      sphere,
      municipality_id: municipalityId ? Number(municipalityId) : null,
      party_id: partyId ? Number(partyId) : null,
      start_date: startDate,
      end_date: endDate || null,
      status,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar mandato: " + error.message);
      return;
    }

    setMessage("Mandato cadastrado com sucesso.");
    setPoliticianId("");
    setPosition("");
    setSphere("municipal");
    setMunicipalityId("");
    setPartyId("");
    setStartDate("");
    setEndDate("");
    setStatus("active");
    await loadMandates();
  }

  async function saveExpense(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("public_expenses").insert({
      description: expenseDescription,
      sphere: expenseSphere,
      municipality_id: expenseMunicipality
        ? Number(expenseMunicipality)
        : null,
      amount: Number(expenseAmount),
      reference_date: expenseDate,
      source_name: expenseSource || null,
      source_url: expenseUrl || null,
      verified: false,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar despesa: " + error.message);
      return;
    }

    setMessage("Despesa pública cadastrada. Ela está marcada como não verificada.");
    setExpenseDescription("");
    setExpenseAmount("");
    setExpenseDate("");
    setExpenseSource("");
    setExpenseUrl("");
    setExpenseMunicipality("");
    await loadExpenses();
  }

  async function saveAppointed(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("appointed_positions").insert({
      agency,
      position_title: positionTitle,
      sphere: appointedSphere,
      municipality_id: appointedMunicipality
        ? Number(appointedMunicipality)
        : null,
      quantity: Number(quantity),
      monthly_cost: Number(monthlyCost),
      reference_month: referenceMonth + "-01",
      source_name: appointedSource || null,
      source_url: appointedUrl || null,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar cargos comissionados: " + error.message);
      return;
    }

    setMessage("Informações sobre cargos comissionados cadastradas.");
    setAgency("");
    setPositionTitle("");
    setQuantity("");
    setMonthlyCost("");
    setReferenceMonth("");
    setAppointedSource("");
    setAppointedUrl("");
    setAppointedMunicipality("");
    await loadAppointed();
  }

  async function saveOversight(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("oversight_items").insert({
      politician_id: oversightPolitician || null,
      municipality_id: oversightMunicipality
        ? Number(oversightMunicipality)
        : null,
      title: oversightTitle,
      description: oversightDescription,
      category: oversightCategory,
      status: oversightStatus,
      source_name: oversightSource || null,
      source_url: oversightUrl || null,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar fiscalização: " + error.message);
      return;
    }

    setMessage("Registro de fiscalização cadastrado.");
    setOversightPolitician("");
    setOversightMunicipality("");
    setOversightTitle("");
    setOversightDescription("");
    setOversightCategory("transparência");
    setOversightStatus("open");
    setOversightSource("");
    setOversightUrl("");
    await loadOversight();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Verificando acesso...</main>;
  }

  return (
    <main style={mainStyle}>
      <h1>Meu Político Favorito</h1>
      <h2>Painel administrativo</h2>
      <p>Bem-vindo, {name}.</p>
      <button onClick={logout}>Sair</button>

      {message && (
        <p style={messageStyle}>{message}</p>
      )}

      <hr style={dividerStyle} />

      <h2>Cadastrar político</h2>
      <form onSubmit={savePolitician}>
        <label>Nome completo</label>
        <input required value={nome} onChange={(e) => setNome(e.target.value)} style={inputStyle} />

        <label>URL da foto</label>
        <input value={foto} onChange={(e) => setFoto(e.target.value)} placeholder="https://..." style={inputStyle} />

        <label>Biografia</label>
        <textarea value={biografia} onChange={(e) => setBiografia(e.target.value)} rows={4} style={inputStyle} />

        <label>Data de nascimento</label>
        <input type="date" value={aniversario} onChange={(e) => setAniversario(e.target.value)} style={inputStyle} />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving ? "Salvando..." : "Cadastrar político"}
        </button>
      </form>

      <hr style={dividerStyle} />

      <h2>Políticos cadastrados ({politicians.length})</h2>
      {politicians.length === 0 ? (
        <p>Nenhum político cadastrado ainda.</p>
      ) : politicians.map((p) => (
        <div key={p.id} style={itemStyle}>
          <strong>{p.name}</strong>
          {p.biography && <p>{p.biography}</p>}
        </div>
      ))}

      <hr style={dividerStyle} />

      <h2>Cadastrar mandato</h2>
      {politicians.length === 0 ? (
        <p>Cadastre um político antes de criar um mandato.</p>
      ) : (
        <form onSubmit={saveMandate}>
          <label>Político</label>
          <select required value={politicianId} onChange={(e) => setPoliticianId(e.target.value)} style={inputStyle}>
            <option value="">Selecione um político</option>
            {politicians.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          <label>Cargo</label>
          <input required value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Ex.: Prefeito, Vereador, Deputado Estadual" style={inputStyle} />

          <label>Esfera</label>
          <select value={sphere} onChange={(e) => setSphere(e.target.value)} style={inputStyle}>
            <option value="municipal">Municipal</option>
            <option value="state">Estadual</option>
            <option value="federal">Federal</option>
          </select>

          <label>Município</label>
          <select value={municipalityId} onChange={(e) => setMunicipalityId(e.target.value)} style={inputStyle}>
            <option value="">Não se aplica</option>
            {municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>

          <label>Partido</label>
          <select value={partyId} onChange={(e) => setPartyId(e.target.value)} style={inputStyle}>
            <option value="">Não informado</option>
            {parties.map((p) => <option key={p.id} value={p.id}>{p.acronym} - {p.name}</option>)}
          </select>

          <label>Data de início</label>
          <input required type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={inputStyle} />

          <label>Data de término</label>
          <input type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEndDate(e.target.value)} style={inputStyle} />

          <label>Situação</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={inputStyle}>
            <option value="active">Em exercício</option>
            <option value="finished">Encerrado</option>
            <option value="interrupted">Interrompido</option>
          </select>

          <button type="submit" disabled={saving} style={buttonStyle}>
            {saving ? "Salvando..." : "Cadastrar mandato"}
          </button>
        </form>
      )}

      <hr style={dividerStyle} />

      <h2>Mandatos cadastrados ({mandates.length})</h2>
      {mandates.length === 0 ? <p>Nenhum mandato cadastrado ainda.</p> :
        mandates.map((m) => (
          <div key={m.id} style={itemStyle}>
            <strong>{m.politician?.name || "Político não identificado"}</strong>
            <p>Cargo: {m.position}</p>
            <p>Esfera: {sphereLabel(m.sphere)}</p>
            <p>Município: {m.municipality?.name || "Não informado"}</p>
            <p>Partido: {m.party ? `${m.party.acronym} - ${m.party.name}` : "Não informado"}</p>
            <p>Início: {formatDate(m.start_date)}</p>
            <p>Término: {m.end_date ? formatDate(m.end_date) : "Em aberto"}</p>
            <p>Situação: {statusLabel(m.status)}</p>
          </div>
        ))
      }

      <hr style={dividerStyle} />

      <h2>Despesas públicas</h2>
      <p>Registre valores de despesas públicas e informe a fonte de consulta.</p>
      <form onSubmit={saveExpense}>
        <label>Descrição da despesa</label>
        <input required value={expenseDescription} onChange={(e) => setExpenseDescription(e.target.value)} style={inputStyle} />

        <label>Esfera</label>
        <select value={expenseSphere} onChange={(e) => setExpenseSphere(e.target.value)} style={inputStyle}>
          <option value="municipal">Municipal</option>
          <option value="state">Estadual</option>
          <option value="federal">Federal</option>
        </select>

        <label>Município</label>
        <select value={expenseMunicipality} onChange={(e) => setExpenseMunicipality(e.target.value)} style={inputStyle}>
          <option value="">Não informado / não se aplica</option>
          {municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>

        <label>Valor (R$)</label>
        <input required type="number" min="0" step="0.01" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} style={inputStyle} />

        <label>Data de referência</label>
        <input required type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} style={inputStyle} />

        <label>Nome da fonte</label>
        <input value={expenseSource} onChange={(e) => setExpenseSource(e.target.value)} placeholder="Ex.: Portal da Transparência" style={inputStyle} />

        <label>Link da fonte</label>
        <input type="url" value={expenseUrl} onChange={(e) => setExpenseUrl(e.target.value)} placeholder="https://..." style={inputStyle} />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving ? "Salvando..." : "Cadastrar despesa"}
        </button>
      </form>

      <h3>Despesas registradas ({expenses.length})</h3>
      {expenses.map((e) => (
        <div key={e.id} style={itemStyle}>
          <strong>{e.description}</strong>
          <p>Valor: {formatMoney(e.amount)}</p>
          <p>Esfera: {sphereLabel(e.sphere)}</p>
          <p>Município: {e.municipality?.name || "Não informado"}</p>
          <p>Referência: {formatDate(e.reference_date)}</p>
          <p>Fonte: {e.source_name || "Não informada"}</p>
          <p>Verificação: Pendente</p>
          {e.source_url && <a href={e.source_url} target="_blank" rel="noreferrer">Consultar fonte</a>}
        </div>
      ))}

      <hr style={dividerStyle} />

      <h2>Cargos comissionados</h2>
      <p>Informe a quantidade de cargos e o custo mensal total correspondente.</p>
      <form onSubmit={saveAppointed}>
        <label>Órgão ou entidade</label>
        <input required value={agency} onChange={(e) => setAgency(e.target.value)} style={inputStyle} />

        <label>Nome do cargo</label>
        <input required value={positionTitle} onChange={(e) => setPositionTitle(e.target.value)} style={inputStyle} />

        <label>Esfera</label>
        <select value={appointedSphere} onChange={(e) => setAppointedSphere(e.target.value)} style={inputStyle}>
          <option value="municipal">Municipal</option>
          <option value="state">Estadual</option>
          <option value="federal">Federal</option>
        </select>

        <label>Município</label>
        <select value={appointedMunicipality} onChange={(e) => setAppointedMunicipality(e.target.value)} style={inputStyle}>
          <option value="">Não informado / não se aplica</option>
          {municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>

        <label>Quantidade de cargos</label>
        <input required type="number" min="0" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} style={inputStyle} />

        <label>Custo mensal total (R$)</label>
        <input required type="number" min="0" step="0.01" value={monthlyCost} onChange={(e) => setMonthlyCost(e.target.value)} style={inputStyle} />

        <label>Mês de referência</label>
        <input required type="month" value={referenceMonth} onChange={(e) => setReferenceMonth(e.target.value)} style={inputStyle} />

        <label>Nome da fonte</label>
        <input value={appointedSource} onChange={(e) => setAppointedSource(e.target.value)} style={inputStyle} />

        <label>Link da fonte</label>
        <input type="url" value={appointedUrl} onChange={(e) => setAppointedUrl(e.target.value)} placeholder="https://..." style={inputStyle} />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving ? "Salvando..." : "Cadastrar cargos comissionados"}
        </button>
      </form>

      <h3>Registros de cargos ({appointed.length})</h3>
      {appointed.map((a) => (
        <div key={a.id} style={itemStyle}>
          <strong>{a.agency}</strong>
          <p>Cargo: {a.position_title}</p>
          <p>Quantidade: {a.quantity}</p>
          <p>Custo mensal total: {formatMoney(a.monthly_cost)}</p>
          <p>Esfera: {sphereLabel(a.sphere)}</p>
          <p>Município: {a.municipality?.name || "Não informado"}</p>
          <p>Referência: {formatMonth(a.reference_month)}</p>
          <p>Fonte: {a.source_name || "Não informada"}</p>
          {a.source_url && <a href={a.source_url} target="_blank" rel="noreferrer">Consultar fonte</a>}
        </div>
      ))}

      <hr style={dividerStyle} />

      <h2>Fiscalização</h2>
      <p>Registre situações que precisam de acompanhamento, sempre com descrição objetiva e fonte.</p>
      <form onSubmit={saveOversight}>
        <label>Político relacionado</label>
        <select value={oversightPolitician} onChange={(e) => setOversightPolitician(e.target.value)} style={inputStyle}>
          <option value="">Nenhum / não se aplica</option>
          {politicians.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <label>Município</label>
        <select value={oversightMunicipality} onChange={(e) => setOversightMunicipality(e.target.value)} style={inputStyle}>
          <option value="">Não informado / não se aplica</option>
          {municipalities.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>

        <label>Título do registro</label>
        <input required value={oversightTitle} onChange={(e) => setOversightTitle(e.target.value)} style={inputStyle} />

        <label>Descrição</label>
        <textarea required rows={4} value={oversightDescription} onChange={(e) => setOversightDescription(e.target.value)} style={inputStyle} />

        <label>Categoria</label>
        <select value={oversightCategory} onChange={(e) => setOversightCategory(e.target.value)} style={inputStyle}>
          <option value="transparência">Transparência</option>
          <option value="gastos públicos">Gastos públicos</option>
          <option value="obras">Obras</option>
          <option value="serviços públicos">Serviços públicos</option>
          <option value="promessas">Promessas</option>
          <option value="outros">Outros</option>
        </select>

        <label>Situação</label>
        <select value={oversightStatus} onChange={(e) => setOversightStatus(e.target.value)} style={inputStyle}>
          <option value="open">Em acompanhamento</option>
          <option value="resolved">Resolvido</option>
          <option value="archived">Arquivado</option>
        </select>

        <label>Nome da fonte</label>
        <input value={oversightSource} onChange={(e) => setOversightSource(e.target.value)} style={inputStyle} />

        <label>Link da fonte</label>
        <input type="url" value={oversightUrl} onChange={(e) => setOversightUrl(e.target.value)} placeholder="https://..." style={inputStyle} />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving ? "Salvando..." : "Cadastrar registro de fiscalização"}
        </button>
      </form>

      <h3>Registros de fiscalização ({oversight.length})</h3>
      {oversight.map((o) => (
        <div key={o.id} style={itemStyle}>
          <strong>{o.title}</strong>
          <p>{o.description}</p>
          <p>Político: {o.politician?.name || "Não relacionado"}</p>
          <p>Município: {o.municipality?.name || "Não informado"}</p>
          <p>Categoria: {o.category}</p>
          <p>Situação: {oversightStatusLabel(o.status)}</p>
          <p>Fonte: {o.source_name || "Não informada"}</p>
          {o.source_url && <a href={o.source_url} target="_blank" rel="noreferrer">Consultar fonte</a>}
        </div>
      ))}
    </main>
  );
}

function sphereLabel(value: string) {
  const labels: Record<string, string> = {
    municipal: "Municipal",
    state: "Estadual",
    federal: "Federal",
  };
  return labels[value] || value;
}

function statusLabel(value: string) {
  const labels: Record<string, string> = {
    active: "Em exercício",
    finished: "Encerrado",
    interrupted: "Interrompido",
  };
  return labels[value] || value;
}

function oversightStatusLabel(value: string) {
  const labels: Record<string, string> = {
    open: "Em acompanhamento",
    resolved: "Resolvido",
    archived: "Arquivado",
  };
  return labels[value] || value;
}

function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("pt-BR");
}

function formatMonth(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}

function formatMoney(value: number) {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

const mainStyle = {
  maxWidth: 900,
  margin: "0 auto",
  padding: 24,
  fontFamily: "Arial, sans-serif",
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: 12,
  marginTop: 6,
  marginBottom: 16,
  border: "1px solid #ccc",
  borderRadius: 6,
  fontSize: 16,
  boxSizing: "border-box" as const,
};

const buttonStyle = {
  padding: "12px 20px",
  background: "#172554",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  fontSize: 16,
  cursor: "pointer",
};

const dividerStyle = {
  margin: "28px 0",
};

const itemStyle = {
  padding: 14,
  border: "1px solid #ddd",
  borderRadius: 8,
  marginBottom: 10,
};

const messageStyle = {
  padding: 12,
  background: "#f1f5f9",
  borderRadius: 6,
};
