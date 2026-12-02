"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Municipality = { id: number; name: string };
type Expense = { id: string; description: string; sphere: string; municipality_id: number | null; amount: number; reference_date: string; source_name: string | null; source_url: string | null; verified: boolean; notes: string | null };
type Contract = { id: string; sphere: string; municipality_id: number | null; agency: string; contract_number: string | null; object: string; supplier: string | null; contract_value: number | null; signed_at: string | null; end_date: string | null; status: string | null; source_name: string | null; source_url: string | null; verified: boolean };
type Appointed = { id: string; agency: string; position_title: string; sphere: string; municipality_id: number | null; quantity: number; monthly_cost: number; reference_month: string; source_name: string | null; source_url: string | null; notes: string | null };
type PersonnelMovement = { id: string; sphere: string; municipality_id: number | null; agency: string; movement_type: string; movement_date: string; quantity: number; estimated_monthly_impact: number | null; source_name: string | null; source_url: string | null; verified: boolean };
type SalaryScale = { id: string; agency: string; sphere: string; job_group: string; symbol: string; monthly_base_salary: number; effective_from: string; source_name: string; source_url: string; notes: string | null; verified: boolean };
type PositionFramework = { id: string; position_title: string; position_type: string; authorized_quantity: number; reference_date: string; source_name: string; source_url: string; notes: string | null; verified: boolean };
type MunicipalPositionFramework = { id: string; municipality_id: number; agency: string; position_title: string; position_type: string; authorized_quantity: number; legal_monthly_reference_amount: number | null; reference_date: string; source_name: string; source_url: string; notes: string | null; verified: boolean };
type SalaryRule = { id: string; rule_code: string; rule_name: string; calculation_base: string; rate_percent: number | null; fixed_amount: number | null; effective_from: string; legal_basis: string; source_url: string; description: string; verified: boolean };

const spheres: Record<string,string> = { municipal: "Municipal", state: "Estadual", federal: "Federal" };
const money = (v: number | null) => v === null ? "Não informado" : v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const date = (v: string | null) => v ? new Date(v+"T12:00:00").toLocaleDateString("pt-BR") : "Não informado";

export default function FiscalizacaoPage() {
  const [municipalities,setMunicipalities] = useState<Municipality[]>([]);
  const [expenses,setExpenses] = useState<Expense[]>([]);
  const [contracts,setContracts] = useState<Contract[]>([]);
  const [appointed,setAppointed] = useState<Appointed[]>([]);
  const [personnelMovements,setPersonnelMovements] = useState<PersonnelMovement[]>([]);
  const [salaryScales,setSalaryScales] = useState<SalaryScale[]>([]);
  const [framework,setFramework] = useState<PositionFramework[]>([]);
  const [municipalFrameworkRows,setMunicipalFrameworkRows] = useState<MunicipalPositionFramework[]>([]);
  const [salaryRules,setSalaryRules] = useState<SalaryRule[]>([]);
  const [sphere,setSphere] = useState("all");
  const [municipality,setMunicipality] = useState("all");
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const [m,e,c,a,s,p,r,pm,mp] = await Promise.all([
        supabase.from("municipalities").select("id,name").order("name"),
        supabase.from("public_expenses").select("id,description,sphere,municipality_id,amount,reference_date,source_name,source_url,verified,notes").order("reference_date",{ascending:false}).limit(1500),
        supabase.from("public_contracts").select("id,sphere,municipality_id,agency,contract_number,object,supplier,contract_value,signed_at,end_date,status,source_name,source_url,verified").order("signed_at",{ascending:false}).limit(1500),
        supabase.from("appointed_positions").select("id,agency,position_title,sphere,municipality_id,quantity,monthly_cost,reference_month,source_name,source_url,notes").order("reference_month",{ascending:false}).limit(1500),
        supabase.from("public_salary_scales").select("id,agency,sphere,job_group,symbol,monthly_base_salary,effective_from,source_name,source_url,notes,verified").order("job_group").order("symbol"),
        supabase.from("public_position_frameworks").select("id,position_title,position_type,authorized_quantity,reference_date,source_name,source_url,notes,verified").order("position_title"),
        supabase.from("public_salary_rules").select("id,rule_code,rule_name,calculation_base,rate_percent,fixed_amount,effective_from,legal_basis,source_url,description,verified").order("rule_name"),
        supabase.from("personnel_movements").select("id,sphere,municipality_id,agency,movement_type,movement_date,quantity,estimated_monthly_impact,source_name,source_url,verified").order("movement_date",{ascending:false}).limit(1000),
        supabase.from("municipal_position_frameworks").select("id,municipality_id,agency,position_title,position_type,authorized_quantity,legal_monthly_reference_amount,reference_date,source_name,source_url,notes,verified").order("position_title"),
      ]);
      if (!active) return;
      const failed = [m.error,e.error,c.error,a.error,s.error,p.error,r.error,pm.error,mp.error].find(Boolean);
      if (failed) setError("Não foi possível carregar todos os módulos de fiscalização. "+failed.message);
      else {
        setMunicipalities((m.data || []) as Municipality[]);
        setExpenses((e.data || []) as Expense[]);
        setContracts((c.data || []) as Contract[]);
        setAppointed((a.data || []) as Appointed[]);
        setPersonnelMovements((pm.data || []) as PersonnelMovement[]);
        setMunicipalFrameworkRows((mp.data || []) as MunicipalPositionFramework[]);
        setSalaryScales((s.data || []) as SalaryScale[]);
        setFramework((p.data || []) as PositionFramework[]);
        setSalaryRules((r.data || []) as SalaryRule[]);
      }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  },[]);

  const allowed = (row: {sphere:string;municipality_id:number|null}) =>
    (sphere === "all" || row.sphere === sphere) &&
    (municipality === "all" || row.municipality_id === Number(municipality));

  const filteredExpenses = useMemo(()=>expenses.filter(allowed),[expenses,sphere,municipality]);
  const filteredContracts = useMemo(()=>contracts.filter(allowed),[contracts,sphere,municipality]);
  const filteredAppointed = useMemo(()=>appointed.filter(allowed),[appointed,sphere,municipality]);
  const filteredPersonnelMovements = useMemo(()=>personnelMovements.filter(allowed),[personnelMovements,sphere,municipality]);
  const stateFramework = framework;
  const municipalFramework = municipalFrameworkRows.filter(x=>municipality === "all" || String(x.municipality_id) === municipality);
  const municipalFrameworkTotal = municipalFramework.reduce((total,x)=>total+x.authorized_quantity,0);
  const municipalFrameworkMonthlyCost = municipalFramework.reduce((total,x)=>total+x.authorized_quantity*Number(x.legal_monthly_reference_amount||0),0);
  const verifiedExpenses = filteredExpenses.filter(x=>x.verified);
  const verifiedContracts = filteredContracts.filter(x=>x.verified);
  const verifiedConcessions = verifiedContracts.filter(x=>(x.status||"").toLowerCase().includes("cessão onerosa"));
  const verifiedExpenseContracts = verifiedContracts.filter(x=>!(x.status||"").toLowerCase().includes("cessão onerosa"));
  const verifiedContractValue = verifiedExpenseContracts.reduce((total,x)=>total + Number(x.contract_value || 0),0);
  const verifiedConcessionValue = verifiedConcessions.reduce((total,x)=>total + Number(x.contract_value || 0),0);
  const sourcedAppointed = filteredAppointed.filter(x=>Boolean(x.source_url));
  const latestDtp = [...filteredExpenses].filter(x => x.description.includes("Despesa total com pessoal (DTP)")).sort((a,b) => b.reference_date.localeCompare(a.reference_date))[0] || null;
  const latestDtpLimit = latestDtp ? filteredExpenses.find(x => x.reference_date === latestDtp.reference_date && x.description.includes("Limite máximo de despesa com pessoal")) : null;
  const latestDtpPct = latestDtp?.notes?.match(/(\d+,\d+)%/)?.[1] || null;
  const limitMargin = latestDtp && latestDtpLimit ? latestDtpLimit.amount - latestDtp.amount : null;

  const municipalityName = (id:number|null) => id === null ? "Abrangência geral" : municipalities.find(m=>m.id===id)?.name || "Município não identificado";

  return <main className="directory-page"><div className="wrap directory-wrap">
    <Link href="/" className="directory-back">← Página inicial</Link>
    <span className="section-kicker">CONTROLE SOCIAL · DADOS PÚBLICOS</span>
    <h1>Fiscalização de gastos e estrutura pública</h1>
    <p className="directory-intro">Consulta de despesas, contratos e cargos em comissão registrados na base, com separação por esfera, município, período e situação da fonte.</p>

    <div className="directory-filters">
      <label>ESFERA<select value={sphere} onChange={e=>{setSphere(e.target.value);setMunicipality("all");}}>
        <option value="all">Todas as esferas</option><option value="municipal">Municipal</option><option value="state">Estadual</option><option value="federal">Federal</option>
      </select></label>
      <label>MUNICÍPIO<select value={municipality} onChange={e=>setMunicipality(e.target.value)}>
        <option value="all">Todos os municípios</option>{municipalities.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
      </select></label>
    </div>

    {loading && <p className="directory-state">Carregando dados de fiscalização…</p>}
    {error && <p className="directory-error" role="alert">{error}</p>}
    {!loading && !error && <>
      <div className="profile-section">
        <h2>Despesas públicas</h2>
        {latestDtp && <div className="profile-metric-grid">
          <article className="profile-metric"><span>{latestDtp.verified ? "Despesa total com pessoal (DTP)" : "DTP aproximada — fonte secundária"}</span><strong>{money(latestDtp.amount)}</strong><small>{municipalityName(latestDtp.municipality_id)} · últimos 12 meses até {date(latestDtp.reference_date)}</small></article>
          <article className="profile-metric"><span>DTP sobre a RCL ajustada</span><strong>{latestDtpPct ? latestDtpPct + "%" : "—"}</strong><small>{latestDtp.verified ? "Percentual informado no RGF" : "Percentual reproduzido da série baseada no SICONFI"}</small></article>
          <article className="profile-metric"><span>Limite máximo da LRF</span><strong>{latestDtpLimit ? money(latestDtpLimit.amount) : "—"}</strong><small>Limite máximo legal: 54% da RCL ajustada</small></article>
          <article className="profile-metric"><span>Margem até o limite máximo</span><strong>{limitMargin === null ? "—" : money(limitMargin)}</strong><small>Diferença entre o limite máximo e a DTP no mesmo período</small></article>
          <article className="profile-metric"><span>Conferência do dado</span><strong>{latestDtp.verified ? "Fonte conferida" : "Valor aproximado"}</strong><small>{latestDtp.verified ? "Documento oficial conferido" : "Série secundária; conferência direta do Anexo I pendente"}</small></article>
        </div>}
        <p className="directory-intro">Lançamentos registrados: {filteredExpenses.length}. Com fonte marcada como conferida: {verifiedExpenses.length}.</p>
        {filteredExpenses.length===0 ? <div className="directory-empty"><strong>Nenhum lançamento cadastrado neste recorte.</strong><p>Isso não significa ausência de gastos. A integração das bases oficiais ainda precisa ser realizada.</p></div> :
          filteredExpenses.map(x=><article className="profile-record" key={x.id}><div><strong>{x.description}</strong><p>{spheres[x.sphere]||x.sphere} · {municipalityName(x.municipality_id)} · {date(x.reference_date)}</p><small>{x.source_name||"Fonte não informada"} · {x.verified?"Fonte conferida":"Conferência pendente"}</small>{x.notes&&<small>{x.notes}</small>}{x.source_url&&<a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Abrir documento de origem</a>}</div><div className="staff-values"><b>{money(x.amount)}</b></div></article>)
        }
      </div>

      <div className="profile-section">
        <h2>Contratos públicos</h2>
        <p className="directory-intro">Contratos registrados: {filteredContracts.length}. Com fonte marcada como conferida: {verifiedContracts.length}. Valor global publicado dos contratos de despesa conferidos neste recorte: <strong>{money(verifiedContractValue)}</strong>. Cessões onerosas e outras contrapartidas recebidas pelo Município são exibidas separadamente: {verifiedConcessions.length} registro(s), no valor de <strong>{money(verifiedConcessionValue)}</strong>. Valores contratuais não comprovam pagamentos ou execução financeira; em contratos sob demanda, a compra pode ser parcial ou não ocorrer integralmente.</p>
        {filteredContracts.length===0 ? <div className="directory-empty"><strong>Nenhum contrato cadastrado neste recorte.</strong><p>A ausência de registro nesta plataforma não significa que o órgão não tenha contratos vigentes.</p></div> :
          filteredContracts.map(x=><article className="profile-record" key={x.id}><div><strong>{x.object}</strong><p>{x.agency} · {spheres[x.sphere]||x.sphere} · {municipalityName(x.municipality_id)}</p><small>{x.contract_number ? "Contrato "+x.contract_number+" · " : ""}{x.supplier||"Fornecedor não informado"} · Assinatura: {date(x.signed_at)} · Término: {date(x.end_date)}</small><small>{x.status||"Situação não informada"} · {x.verified?"Fonte conferida":"Conferência pendente"}</small>{x.source_url&&<a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Abrir documento de origem</a>}</div><div className="staff-values"><b>{money(x.contract_value)}</b><small>Valor contratual publicado</small></div></article>)
        }
      </div>

      {(sphere === "all" || sphere === "state") && <>
      <div className="profile-section">
        <h2>Quadro efetivo previsto em lei</h2>
        <p className="directory-intro">A Lei Estadual nº 4.820/2026 prevê 280 vagas no quadro efetivo. O Anexo II também discrimina separadamente 61 cargos atualmente providos que integram o quadro em extinção. Nenhum desses números deve ser confundido com o total atual de servidores ativos.</p>
        {stateFramework.length === 0 ? <div className="directory-empty"><strong>Quadro legal ainda não carregado.</strong></div> :
          <div className="directory-list">
            {stateFramework.map(x => <article className="profile-record" key={x.id}>
              <div>
                <strong>{x.position_title}</strong>
                <p>{x.source_name} · Referência: {date(x.reference_date)}</p>
                <small>{x.notes}</small>
                <a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Consultar lei oficial ↗</a>
              </div>
              <div className="staff-values"><b>{x.authorized_quantity.toLocaleString("pt-BR")} {x.position_type === "extinction_current" ? "cargos atuais" : "vagas previstas"}</b></div>
            </article>)}
          </div>
        }
        <p className="directory-note">O quadro efetivo é distinto dos cargos em comissão e funções gratificadas. A Lei nº 4.820/2026 determina que a distribuição e os quantitativos dos cargos em comissão observem resoluções específicas e limites financeiros próprios.</p>
      </div>

      <div className="profile-section">
        <h2>Tabela remuneratória legal da ALEAC</h2>
        <p className="directory-intro">Valores mensais previstos no Anexo IV da Lei Estadual nº 4.820/2026, com efeitos financeiros a partir de 1º de agosto de 2026. Esta tabela mostra o valor legal por simbologia; não informa quantos cargos estão ocupados nem o gasto efetivamente pago.</p>
        {salaryScales.length === 0 ? <div className="directory-empty"><strong>Tabela legal ainda não carregada.</strong></div> :
          <div className="directory-list">
            {salaryScales.map(x => <article className="profile-record" key={x.id}>
              <div>
                <strong>{x.job_group} · {x.symbol}</strong>
                <p>{x.source_name} · Vigência: {date(x.effective_from)}</p>
                <small>{x.verified ? "Texto legal conferido" : "Conferência pendente"} · {x.source_name.includes("Anexo III") ? "Vencimento básico por carreira, classe e padrão" : "Vencimento de cargo em comissão/função gratificada"}</small>
                {x.notes && <small>{x.notes}</small>}
                <a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Consultar lei oficial ↗</a>
              </div>
              <div className="staff-values"><b>{money(x.monthly_base_salary)}</b></div>
            </article>)}
          </div>
        }
        <p className="directory-note">Os valores não devem ser multiplicados por um quantitativo presumido. O total efetivamente gasto depende da distribuição de cargos e funções, da ocupação em cada mês e das opções remuneratórias previstas na legislação.</p>
      </div>

      <div className="profile-section">
        <h2>Gratificações e adicionais previstos em lei</h2>
        <p className="directory-intro">Regras legais de cálculo da remuneração. São condições e percentuais normativos, não valores automaticamente pagos a todos os servidores.</p>
        {salaryRules.length === 0 ? <div className="directory-empty"><strong>Regras legais ainda não carregadas.</strong></div> :
          <div className="directory-list">
            {salaryRules.map(x => <article className="profile-record" key={x.id}>
              <div>
                <strong>{x.rule_name}</strong>
                <p>{x.legal_basis} · Vigência: {date(x.effective_from)}</p>
                <small>{x.calculation_base}</small>
                <p>{x.description}</p>
                <a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Consultar lei oficial ↗</a>
              </div>
              <div className="staff-values"><b>{x.rate_percent === null ? money(x.fixed_amount) : x.rate_percent.toLocaleString("pt-BR") + "%"}</b></div>
            </article>)}
          </div>
        }
        <p className="directory-note">A GAL, GAL-C, AQ e adicional de férias têm bases, requisitos e períodos de vigência próprios. A plataforma não calcula remuneração individual presumida nem soma vantagens sem conhecer o enquadramento funcional e os requisitos de cada servidor.</p>
      </div>

      </>}

      {(sphere === "all" || sphere === "municipal") && (municipality === "all" || municipality === "6") && <div className="profile-section">
        <h2>Quadro legal de agentes políticos e cargos em comissão — Cruzeiro do Sul</h2>
        <p className="directory-intro">A Lei Municipal nº 1.045/2025 atualizou o Anexo I da Lei nº 1.025/2024 e prevê <strong>{municipalFrameworkTotal} posições legais em {municipalFramework.length} categorias</strong>: 12 cargos de Secretário Municipal e 60 outras posições do anexo. Se todas estivessem ocupadas, a soma das referências legais seria de <strong>{money(municipalFrameworkMonthlyCost)} por mês</strong>, antes de encargos patronais, 13º, férias e demais vantagens. É uma simulação de ocupação integral do Anexo I, não a folha atual nem despesa comprovadamente realizada. Base dos subsídios: <a href="https://www.cruzeirodosul.ac.leg.br/leis/leis-sancionadas/2025/lei-1-027-de-2024/view" target="_blank" rel="noreferrer">Lei nº 1.027/2025 ↗</a>.</p>
        {municipalFramework.length === 0 ? <div className="directory-empty">Quadro legal municipal ainda não carregado.</div> :
          <div className="directory-list">
            {municipalFramework.map(x=><article className="profile-record" key={x.id}>
              <div>
                <strong>{x.position_title}</strong>
                <p>{x.source_name} · Referência: {date(x.reference_date)}</p>
                <small>{x.notes}</small>
                <a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Consultar lei municipal ↗</a>
              </div>
              <div className="staff-values"><b>{x.authorized_quantity.toLocaleString("pt-BR")} posições legais</b><small>{x.legal_monthly_reference_amount===null?"Referência mensal não calculada":money(x.legal_monthly_reference_amount)+" por posição/mês ("+(x.position_title==="Chefe do Gabinete Militar"?"gratificação legal":"referência legal")+")"}</small></div>
            </article>)}
          </div>
        }
        <p className="directory-note">O Anexo I reúne agentes políticos e cargos em comissão não codificados; não inclui necessariamente todos os cargos codificados da estrutura. A simulação usa os subsídios legais do Prefeito e Vice-Prefeito (Lei nº 1.027/2025) e as proporções do Anexo I (Lei nº 1.045/2025). O Chefe do Gabinete Militar recebe gratificação de 60%, não remuneração integral do posto. A simulação não comprova ocupação nem pagamento efetivo; a folha real deve ser apurada por competência.</p>
      </div>}
      <div className="profile-section">
        <h2>Cargos em comissão e estrutura administrativa</h2>
        {(municipality === "all" || municipality === "6") && <p className="directory-note">Cruzeiro do Sul publicou o Decreto nº 371/2026, com efeitos em 01/12/2026, determinando exoneração geral dos cargos em comissão e revogação das FGs e funções de confiança. O resumo da notificação do TCE no processo nº 150.069 informa que o limite de 54% foi superado, mas ressalva que o percentual exato depende de revisão. Separadamente, o ac24horas reportou 60,72% da RCL ajustada, com possível revisão para 61,86%; esses números são informação jornalística secundária, não índice final confirmado no inteiro teor. Juruá Online atribuiu ao secretário municipal a informação de que mais de 300 comissionados foram exonerados e que a maioria do corpo técnico seria renomeada; o decreto oficial não apresenta quantitativo. A Prefeitura também informou que equipes técnicas e serviços essenciais seriam reconduzidos. Portanto, não se presume redução permanente do quadro ou economia efetiva. A apuração exige comparar folhas anteriores e posteriores, pagamentos e novos atos de nomeação. <a href="https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA3712026-exonera%C3%A7%C3%A3o-dos-ocupantes-de-cargos-em-comiss%C3%A3o-e-revoga%C3%A7%C3%A3o-das-fun%C3%A7%C3%B5es-gratificadas" target="_blank" rel="noreferrer">Decreto oficial ↗</a> · <a href="https://tjac.ia.br/noticias/tce-dec2865-gastos-pessoal-quatro-municipios/" target="_blank" rel="noreferrer">Resumo TJAC IA do DEC 2.865 ↗</a> · <a href="https://ac24horas.com/2026/11/26/tce-determina-que-prefeitura-de-cruzeiro-do-sul-reduza-gastos-com-pessoal-que-ultrapassam-limite-legal/" target="_blank" rel="noreferrer">Números reportados pelo ac24horas ↗</a> · <a href="https://juruaonline.com.br/prefeitura-de-cruzeiro-do-sul-exonera-mais-de-300-comissionados-e-exigira-certidao-criminal-para-renomeacoes/" target="_blank" rel="noreferrer">Declaração reportada pelo Juruá Online ↗</a> · <a href="https://www.cruzeirodosul.ac.gov.br/post/ap%C3%B3s-notifica%C3%A7%C3%A3o-do-tce-prefeitura-de-cruzeiro-do-sul-promove-reorganiza%C3%A7%C3%A3o-administrativa-para-red" target="_blank" rel="noreferrer">Comunicado da Prefeitura ↗</a></p>}
        <h3>Movimentações de pessoal documentadas</h3>
        <p className="directory-intro">Atos oficiais de nomeação, exoneração e alteração remuneratória, registrados de forma agregada.</p>
        {filteredPersonnelMovements.length === 0 ? <div className="directory-empty">Não há movimentações agregadas cadastradas neste recorte.</div> :
          filteredPersonnelMovements.map(x=><article className="profile-record" key={x.id}>
            <div>
              <strong>{x.movement_type === "salary_adjustment" ? "Redução de referência remuneratória" : x.movement_type === "dismissal" ? "Exoneração" : "Nomeação"}</strong>
              <p>{x.agency} · {spheres[x.sphere]||x.sphere} · {municipalityName(x.municipality_id)}</p>
              <small>Data de efeito: {date(x.movement_date)} · {x.verified ? "Fonte oficial conferida" : "Conferência pendente"} · {x.source_name||"Fonte não informada"}</small>
              {x.source_url&&<a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Consultar ato oficial ↗</a>}
            </div>
            <div className="staff-values"><strong>{x.quantity.toLocaleString("pt-BR")} pessoas alcançadas</strong><b>{x.estimated_monthly_impact === null ? "Impacto financeiro não calculado" : money(x.estimated_monthly_impact)+" / mês"}</b></div>
          </article>)
        }
        <p className="directory-note">As quantidades representam pessoas alcançadas pelo ato, não o total de cargos existentes. Impactos financeiros só são publicados quando há base documental suficiente para o cálculo.</p>
        <p className="directory-intro">Registros agregados: {filteredAppointed.length}. Registros com link documental: {sourcedAppointed.length}.</p>
        {filteredAppointed.length===0 ? <div className="directory-empty"><strong>Não há quantitativos cadastrados neste recorte.</strong><p>Os cargos em comissão e seu impacto financeiro ainda dependem da coleta e conferência das folhas, tabelas remuneratórias e estruturas oficiais.</p></div> :
          filteredAppointed.map(x=><article className="profile-record" key={x.id}><div><strong>{x.position_title}</strong><p>{x.agency} · {spheres[x.sphere]||x.sphere} · {municipalityName(x.municipality_id)}</p><small>Referência: {date(x.reference_month)} · {x.source_name||"Fonte não informada"}</small>{x.notes&&<small>{x.notes}</small>}{x.source_url&&<a className="profile-source-note" href={x.source_url} target="_blank" rel="noreferrer">Abrir documento de origem</a>}</div><div className="staff-values"><strong>{x.quantity.toLocaleString("pt-BR")} cargos</strong><b>{money(x.monthly_cost)} / mês</b></div></article>)
        }
        <p className="directory-note">Esta área apresenta somente quantitativos e custos agregados por órgão e categoria. Não publica nomes, CPFs, matrículas ou fichas individuais de servidores. Quantidade ou custo ausente não é tratado como zero.</p>
      </div>
    </>}
  </div></main>;
}
