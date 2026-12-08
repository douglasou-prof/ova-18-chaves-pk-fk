import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  GitBranch,
  KeyRound,
  Lightbulb,
  Link2,
  MousePointerClick,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { ovaConfig } from './ova.config'
import {
  CENARIOS,
  chaveTexto,
  colunaDoCenario,
  tabelaDoCenario,
  valoresDistintos,
  valoresRepetidos,
  type Cenario,
  type Chave,
  type ColunaTabela,
  type Tabela,
} from './cenarios'

type Status = 'correct' | 'wrong' | 'info'

type Mensagem = { status: Status; titulo: string; texto: string }

type EstadoCenario = {
  primeira: Chave | null
  ligado: boolean
  tentativas: number
  mensagem: Mensagem | null
  respostaCard: string | null
  cardTentativas: number
  cardAcertou: boolean
  orfao: boolean
  exclusao: boolean
}

const TOTAL_PONTOS = 90

function estadoInicial(): EstadoCenario {
  return {
    primeira: null,
    ligado: false,
    tentativas: 0,
    mensagem: null,
    respostaCard: null,
    cardTentativas: 0,
    cardAcertou: false,
    orfao: false,
    exclusao: false,
  }
}

function pontosDoCenario(estado: EstadoCenario): number {
  const ligacao = estado.ligado ? Math.max(5, 20 - 5 * estado.tentativas) : 0
  const cardinalidade = estado.cardAcertou ? (estado.cardTentativas === 0 ? 10 : 5) : 0
  return ligacao + cardinalidade
}

/* ------------------------------------------------------------------ */
/* Explicações didáticas                                               */
/* ------------------------------------------------------------------ */

function explicarNaoPk(cenario: Cenario, ref: Chave, coluna: ColunaTabela): string {
  const tabela = tabelaDoCenario(cenario, ref.tabela)

  if (coluna.chave === 'fk') {
    return `${chaveTexto(ref)} é justamente a coluna de ligação (a FK): ela guarda valores de ${chaveTexto(cenario.pk)}. O caminho começa pela chave primária de ${cenario.pk.tabela}.`
  }
  if (coluna.chave === 'pk') {
    return `${chaveTexto(ref)} é uma chave primária — mas da tabela ${ref.tabela}. Neste cenário a ligação começa em ${chaveTexto(cenario.pk)}.`
  }

  const repetidos = tabela ? valoresRepetidos(tabela, coluna.nome) : []
  if (repetidos.length > 0) {
    return `Em ${ref.tabela}, a coluna ${coluna.nome} tem valores repetidos (${repetidos.join(', ')}). Por isso ela não identifica cada linha de forma única e não pode ser chave primária.`
  }

  return `A coluna ${coluna.nome} até tem valores únicos neste exemplo, mas não é a chave primária de ${ref.tabela}. Uma PK é uma coluna de identificação, curta, estável e sem nulos — repare nos nomes das colunas.`
}

function explicarNaoFk(cenario: Cenario, ref: Chave, coluna: ColunaTabela): string {
  if (coluna.chave === 'pk') {
    return `${chaveTexto(ref)} é a PK de ${ref.tabela}. Uma chave estrangeira não aponta para outra PK: ela guarda valores da PK de ${cenario.pk.tabela}.`
  }
  const tabela = tabelaDoCenario(cenario, ref.tabela)
  const tabelaPk = tabelaDoCenario(cenario, cenario.pk.tabela)
  const valores = tabela ? valoresDistintos(tabela, coluna.nome).slice(0, 4).join(', ') : '...'
  const valoresPk = tabelaPk
    ? valoresDistintos(tabelaPk, cenario.pk.coluna).slice(0, 4).join(', ')
    : '...'
  return `Os valores de ${chaveTexto(ref)} (${valores}...) não batem com os de ${chaveTexto(cenario.pk)} (${valoresPk}). A FK precisa repetir exatamente os valores que existem na chave primária.`
}

/* ------------------------------------------------------------------ */
/* Cartão de tabela                                                    */
/* ------------------------------------------------------------------ */

function TabelaCartao({
  tabela,
  cenario,
  primeira,
  ligado,
  mostrarDica,
  onClicar,
  registrarRef,
}: {
  tabela: Tabela
  cenario: Cenario
  primeira: Chave | null
  ligado: boolean
  mostrarDica: boolean
  onClicar: (chave: Chave) => void
  registrarRef: (chave: string, elemento: HTMLTableCellElement | null) => void
}) {
  return (
    <Card className="relative">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-brand-600">Tabela</p>
          <h3 className="font-mono text-base font-black text-slate-900">{tabela.nome}</h3>
        </div>
        <span className="chip bg-slate-100 text-slate-600">{tabela.linhas.length} linhas</span>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Tabela {tabela.nome}</caption>
          <thead>
            <tr className="bg-slate-50">
              {tabela.colunas.map((coluna) => {
                const chave = { tabela: tabela.nome, coluna: coluna.nome }
                const texto = chaveTexto(chave)
                const selecionada = primeira !== null && chaveTexto(primeira) === texto
                const ehPk = ligado && texto === chaveTexto(cenario.pk)
                const ehFk = ligado && texto === chaveTexto(cenario.fk)
                const dicaPk = !ligado && mostrarDica && coluna.chave === 'pk'

                let classes = 'bg-white hover:bg-brand-50'
                if (ehPk || dicaPk) classes = 'bg-amber-100'
                if (ehFk) classes = 'bg-sky-100'
                if (selecionada) classes = 'bg-brand-100 ring-2 ring-inset ring-brand-500'

                return (
                  <th
                    key={coluna.nome}
                    scope="col"
                    ref={(elemento) => registrarRef(texto, elemento)}
                    className="border-l border-slate-200 p-0 align-top first:border-l-0"
                  >
                    <button
                      type="button"
                      onClick={() => onClicar(chave)}
                      aria-pressed={selecionada}
                      aria-label={`Coluna ${coluna.nome} da tabela ${tabela.nome}${
                        ehPk ? ', chave primária' : ''
                      }${ehFk ? ', chave estrangeira' : ''}`}
                      className={`flex h-full w-full flex-col gap-0.5 px-1 py-1.5 text-left transition ${classes}`}
                    >
                      <span className="flex items-start gap-0.5 font-mono text-[10px] font-extrabold leading-tight text-slate-800">
                        {ehPk || dicaPk ? (
                          <KeyRound size={10} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
                        ) : null}
                        {ehFk ? (
                          <Link2 size={10} className="mt-0.5 shrink-0 text-sky-600" aria-hidden="true" />
                        ) : null}
                        <span className="break-words">{coluna.nome}</span>
                      </span>
                      <span className="text-[8.5px] font-semibold uppercase tracking-wide text-slate-500">
                        {coluna.tipo}
                      </span>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {tabela.linhas.map((linha, indiceLinha) => (
              <tr key={indiceLinha} className="border-t border-slate-100">
                {tabela.colunas.map((coluna) => {
                  const texto = chaveTexto({ tabela: tabela.nome, coluna: coluna.nome })
                  const selecionada = primeira !== null && chaveTexto(primeira) === texto
                  const ehPk = ligado && texto === chaveTexto(cenario.pk)
                  const ehFk = ligado && texto === chaveTexto(cenario.fk)
                  const dicaPk = !ligado && mostrarDica && coluna.chave === 'pk'

                  let classes = indiceLinha % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                  if (ehPk || dicaPk) classes = 'bg-amber-50'
                  if (ehFk) classes = 'bg-sky-50'
                  if (selecionada) classes = 'bg-brand-50'

                  return (
                    <td
                      key={coluna.nome}
                      className={`border-l border-slate-100 px-1.5 py-1 text-[10.5px] font-medium text-slate-700 first:border-l-0 ${classes}`}
                    >
                      {String(linha[coluna.nome])}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-[11px] leading-snug text-slate-500">{tabela.descricao}</p>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Aplicação                                                           */
/* ------------------------------------------------------------------ */

type LinhaSvg = { d: string; x1: number; y1: number; x2: number; y2: number }

export default function App() {
  const [indice, setIndice] = useState(0)
  const [estados, setEstados] = useState<Record<string, EstadoCenario>>(() => {
    const inicial: Record<string, EstadoCenario> = {}
    for (const cenario of CENARIOS) inicial[cenario.id] = estadoInicial()
    return inicial
  })
  const [mostrarDica, setMostrarDica] = useState(false)
  const [tick, setTick] = useState(0)
  const [linha, setLinha] = useState<LinhaSvg | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const refs = useRef(new Map<string, HTMLTableCellElement>())

  const cenario = CENARIOS[indice]
  const estado = estados[cenario.id]

  const atualizar = (parcial: Partial<EstadoCenario>) => {
    setEstados((atual) => ({
      ...atual,
      [cenario.id]: { ...atual[cenario.id], ...parcial },
    }))
  }

  const registrarRef = (chave: string, elemento: HTMLTableCellElement | null) => {
    if (elemento) refs.current.set(chave, elemento)
    else refs.current.delete(chave)
  }

  /* Recalcula a linha quando o layout muda de tamanho. */
  useEffect(() => {
    const elemento = containerRef.current
    if (!elemento) return
    const observador = new ResizeObserver(() => setTick((valor) => valor + 1))
    observador.observe(elemento)
    const aoRedimensionar = () => setTick((valor) => valor + 1)
    window.addEventListener('resize', aoRedimensionar)
    return () => {
      observador.disconnect()
      window.removeEventListener('resize', aoRedimensionar)
    }
  }, [])

  /* Geometria da linha SVG entre a PK e a FK. */
  useEffect(() => {
    const container = containerRef.current
    if (!container || !estado.ligado) {
      setLinha(null)
      return
    }
    const elementoPk = refs.current.get(chaveTexto(cenario.pk))
    const elementoFk = refs.current.get(chaveTexto(cenario.fk))
    if (!elementoPk || !elementoFk) {
      setLinha(null)
      return
    }

    const caixa = container.getBoundingClientRect()
    const a = elementoPk.getBoundingClientRect()
    const b = elementoFk.getBoundingClientRect()

    const x1 = a.left + a.width / 2 - caixa.left
    const y1 = a.top + a.height / 2 - caixa.top
    const x2 = b.left + b.width / 2 - caixa.left
    const y2 = b.top + b.height / 2 - caixa.top

    const dx = x2 - x1
    const dy = y2 - y1

    const d =
      Math.abs(dx) >= Math.abs(dy)
        ? `M ${x1} ${y1} C ${x1 + dx * 0.45} ${y1}, ${x2 - dx * 0.45} ${y2}, ${x2} ${y2}`
        : `M ${x1} ${y1} C ${x1} ${y1 + dy * 0.45}, ${x2} ${y2 - dy * 0.45}, ${x2} ${y2}`

    setLinha({ d, x1, y1, x2, y2 })
  }, [estado.ligado, indice, tick, cenario])

  const clicar = (ref: Chave) => {
    const coluna = colunaDoCenario(cenario, ref)
    if (!coluna) return

    if (estado.ligado) {
      atualizar({
        mensagem: {
          status: 'info',
          titulo: 'Ligação já concluída',
          texto: `A dupla ${chaveTexto(cenario.pk)} → ${chaveTexto(cenario.fk)} já está correta. Use “Reiniciar desafio” para praticar de novo.`,
        },
      })
      return
    }

    if (!estado.primeira) {
      if (chaveTexto(ref) === chaveTexto(cenario.pk)) {
        atualizar({
          primeira: ref,
          mensagem: {
            status: 'info',
            titulo: 'PK encontrada!',
            texto: `${chaveTexto(ref)} é a chave primária: cada valor aparece uma única vez e nunca é nulo. Agora clique, na tabela ${cenario.fk.tabela}, na coluna que guarda esses mesmos valores.`,
          },
        })
      } else {
        atualizar({
          primeira: null,
          tentativas: estado.tentativas + 1,
          mensagem: {
            status: 'wrong',
            titulo: `${chaveTexto(ref)} não é a chave primária`,
            texto: explicarNaoPk(cenario, ref, coluna),
          },
        })
      }
      return
    }

    if (ref.tabela === estado.primeira.tabela) {
      atualizar({
        primeira: null,
        mensagem: {
          status: 'info',
          titulo: 'A FK fica na outra tabela',
          texto: `A chave estrangeira sempre mora na tabela do lado N do relacionamento — aqui, em ${cenario.fk.tabela}. Recomece pela PK de ${cenario.pk.tabela}.`,
        },
      })
      return
    }

    if (chaveTexto(ref) === chaveTexto(cenario.fk)) {
      const ganho = Math.max(5, 20 - 5 * estado.tentativas)
      atualizar({
        primeira: null,
        ligado: true,
        mensagem: {
          status: 'correct',
          titulo: `Ligação correta! +${ganho} pontos`,
          texto: cenario.explicacao,
        },
      })
      return
    }

    atualizar({
      tentativas: estado.tentativas + 1,
      mensagem: {
        status: 'wrong',
        titulo: `${chaveTexto(ref)} não referencia ${cenario.pk.tabela}`,
        texto: explicarNaoFk(cenario, ref, coluna),
      },
    })
  }

  const responderCardinalidade = (opcao: string) => {
    if (estado.cardAcertou) return
    if (opcao === cenario.cardinalidade.correta) {
      atualizar({ respostaCard: opcao, cardAcertou: true })
    } else {
      atualizar({ respostaCard: opcao, cardTentativas: estado.cardTentativas + 1 })
    }
  }

  const reiniciar = () => {
    setEstados((atual) => ({ ...atual, [cenario.id]: estadoInicial() }))
    setMostrarDica(false)
    setLinha(null)
  }

  const abrirCenario = (novoIndice: number) => {
    setIndice(novoIndice)
    setMostrarDica(false)
    setLinha(null)
  }

  const score = CENARIOS.reduce((total, item) => total + pontosDoCenario(estados[item.id]), 0)
  const etapas = CENARIOS.reduce(
    (total, item) =>
      total +
      (estados[item.id].ligado ? 1 : 0) +
      (estados[item.id].cardAcertou ? 1 : 0),
    0,
  )
  const testes = CENARIOS.reduce(
    (total, item) =>
      total + (estados[item.id].orfao ? 1 : 0) + (estados[item.id].exclusao ? 1 : 0),
    0,
  )
  const cenariosOk = CENARIOS.filter(
    (item) => estados[item.id].ligado && estados[item.id].cardAcertou,
  ).length
  const ligacoesCertas = CENARIOS.filter((item) => estados[item.id].ligado).length
  const pontosCenario = pontosDoCenario(estado)

  const instrucao = estado.ligado
    ? `Ligação feita: ${chaveTexto(cenario.pk)} → ${chaveTexto(cenario.fk)}. Responda agora a pergunta sobre cardinalidade.`
    : estado.primeira
      ? `Passo 2 de 2: clique na coluna de ${cenario.fk.tabela} que guarda os valores ${valoresDistintos(
          tabelaDoCenario(cenario, cenario.pk.tabela)!,
          cenario.pk.coluna,
        ).join(', ')}.`
      : `Passo 1 de 2: clique na coluna que é a chave primária (PK) da tabela ${cenario.pk.tabela}.`

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">
            <GitBranch size={13} aria-hidden="true" /> Banco de Dados · Modelagem de Dados
          </span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={TOTAL_PONTOS} />
          <span className="chip bg-slate-100 text-slate-700">
            <Trophy size={13} aria-hidden="true" /> {cenariosOk}/{CENARIOS.length} cenários completos
          </span>
        </div>
      </div>

      <Card className="mb-4">
        <SectionTitle
          icon={<BookOpen size={18} />}
          title="Resumo do conceito"
          hint="PK, FK e integridade referencial antes de jogar"
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-black text-amber-900">
              <KeyRound size={14} aria-hidden="true" /> Chave primária (PK)
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-amber-900/90">
              Identifica cada linha de forma única: não se repete e nunca é nula. Ex.:{' '}
              <span className="font-mono">clientes.id_cliente</span>.
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-black text-sky-900">
              <Link2 size={14} aria-hidden="true" /> Chave estrangeira (FK)
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-sky-900/90">
              Guarda valores da PK de outra tabela e cria o relacionamento. Pode repetir valores. Ex.:{' '}
              <span className="font-mono">pedidos.id_cliente</span>.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-black text-emerald-900">
              <ShieldCheck size={14} aria-hidden="true" /> Integridade referencial
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-emerald-900/90">
              O banco recusa uma FK que aponta para uma PK inexistente e também evita apagar um registro
              que ainda está em uso.
            </p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 font-mono text-[11px] text-slate-200">
          <span className="text-amber-300">clientes</span>
          <span className="text-slate-400">──</span>
          <span className="text-amber-300">1</span>
          <span className="text-slate-400">───────▶</span>
          <span className="text-sky-300">N</span>
          <span className="text-slate-400">──</span>
          <span className="text-sky-300">pedidos</span>
          <span className="ml-auto font-sans text-[10.5px] text-slate-400">
            o lado 1 tem a PK · o lado N guarda a FK
          </span>
        </div>
      </Card>

      <Card className="mb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <SectionTitle
            icon={<Target size={18} />}
            title={`Missão ${indice + 1} · ${cenario.titulo}`}
            hint={cenario.contexto}
          />
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Cenários">
            {CENARIOS.map((item, posicao) => {
              const ativo = posicao === indice
              const completo = estados[item.id].ligado && estados[item.id].cardAcertou
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={ativo}
                  onClick={() => abrirCenario(posicao)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    ativo
                      ? 'bg-brand-600 text-white shadow-lift'
                      : completo
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {completo && !ativo ? <Check size={12} aria-hidden="true" /> : null}
                  {item.titulo}
                </button>
              )
            })}
          </div>
        </div>

        <div
          className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${
            estado.ligado
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-brand-200 bg-brand-50 text-brand-900'
          }`}
          aria-live="polite"
        >
          <p className="flex items-start gap-2">
            <MousePointerClick size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            {instrucao}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <StatBox label="Tentativas" value={estado.tentativas} tone={estado.tentativas > 0 ? 'warn' : 'default'} />
          <StatBox label="Pontos da missão" value={`${pontosCenario}/30`} tone="good" />
          <StatBox label="Ligações certas" value={`${ligacoesCertas}/3`} />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <GhostButton onClick={() => setMostrarDica((valor) => !valor)} aria-expanded={mostrarDica}>
            <Lightbulb size={16} aria-hidden="true" />
            {mostrarDica ? 'Ocultar marcação da PK' : 'Marcar a PK (dica)'}
          </GhostButton>
          <GhostButton onClick={reiniciar}>
            <RotateCcw size={16} aria-hidden="true" /> Reiniciar desafio
          </GhostButton>
        </div>

        {mostrarDica ? (
          <div className="mt-2">
            <Hint>{cenario.dica}</Hint>
          </div>
        ) : null}

        <div className="mt-3">
          <Progress value={etapas} max={6} label="Etapas concluídas (ligação + cardinalidade)" />
        </div>
      </Card>

      <div ref={containerRef} className="relative mb-4">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <TabelaCartao
            tabela={cenario.esquerda}
            cenario={cenario}
            primeira={estado.primeira}
            ligado={estado.ligado}
            mostrarDica={mostrarDica}
            onClicar={clicar}
            registrarRef={registrarRef}
          />
          <TabelaCartao
            tabela={cenario.direita}
            cenario={cenario}
            primeira={estado.primeira}
            ligado={estado.ligado}
            mostrarDica={mostrarDica}
            onClicar={clicar}
            registrarRef={registrarRef}
          />
        </div>

        {linha ? (
          <svg
            className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="seta-fk"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#4f46e5" />
              </marker>
            </defs>
            <path
              d={linha.d}
              fill="none"
              stroke="#4f46e5"
              strokeWidth={2.5}
              strokeLinecap="round"
              markerEnd="url(#seta-fk)"
              style={{ filter: 'drop-shadow(0 1px 2px rgba(15,23,42,0.35))' }}
            />
            <circle cx={linha.x1} cy={linha.y1} r={5} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
            <circle cx={linha.x2} cy={linha.y2} r={5} fill="#0ea5e9" stroke="#ffffff" strokeWidth={2} />
          </svg>
        ) : null}
      </div>

      <div className="mb-4">
        {estado.mensagem ? (
          <Feedback status={estado.mensagem.status} title={estado.mensagem.titulo}>
            {estado.mensagem.texto}
          </Feedback>
        ) : (
          <Hint>
            Clique primeiro na chave primária e depois na chave estrangeira correspondente. Cada acerto
            desenha a linha de ligação entre as duas tabelas.
          </Hint>
        )}
      </div>

      {estado.ligado ? (
        <Card className="mb-4">
          <SectionTitle
            icon={<GitBranch size={18} />}
            title={cenario.cardinalidade.pergunta}
            hint="Pense em quantas linhas de cada lado podem se relacionar"
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Cardinalidade">
            {cenario.cardinalidade.opcoes.map((opcao) => {
              const escolhida = estado.respostaCard === opcao
              const correta = estado.cardAcertou && opcao === cenario.cardinalidade.correta
              const errada = !estado.cardAcertou && escolhida
              return (
                <button
                  key={opcao}
                  type="button"
                  aria-pressed={escolhida}
                  disabled={estado.cardAcertou}
                  onClick={() => responderCardinalidade(opcao)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-black transition disabled:cursor-default ${
                    correta
                      ? 'border-emerald-400 bg-emerald-500 text-white'
                      : errada
                        ? 'border-rose-300 bg-rose-50 text-rose-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                  }`}
                >
                  {correta ? <Check size={15} aria-hidden="true" /> : null}
                  {errada ? <X size={15} aria-hidden="true" /> : null}
                  {opcao}
                </button>
              )
            })}
          </div>

          {estado.cardAcertou ? (
            <div className="mt-3">
              <Feedback
                status="correct"
                title={`Isso mesmo: ${cenario.cardinalidade.correta} · ${cenario.relacao}`}
              >
                {cenario.cardinalidade.explicacao}
              </Feedback>
            </div>
          ) : estado.respostaCard ? (
            <div className="mt-3">
              <Feedback status="wrong" title="Ainda não é essa">
                Lembre-se: o lado “1” tem a chave primária e o lado “N” guarda a chave estrangeira. Tente
                outra opção.
              </Feedback>
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <SectionTitle
          icon={<ShieldCheck size={18} />}
          title="Teste de integridade referencial"
          hint="O que o banco faz quando a ligação é quebrada?"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-black uppercase tracking-wide text-slate-500">Tentar criar um órfão</p>
            <p className="mt-1 text-xs font-semibold text-slate-700">{cenario.integridade.orfao.rotulo}</p>
            <PrimaryButton
              className="mt-2 w-full"
              onClick={() => atualizar({ orfao: true })}
              disabled={estado.orfao}
            >
              <ArrowRight size={15} aria-hidden="true" />
              {estado.orfao ? 'Testado' : 'Executar INSERT'}
            </PrimaryButton>
            {estado.orfao ? (
              <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11.5px] text-rose-900">
                <p className="flex items-center gap-1 font-black">
                  <AlertTriangle size={13} aria-hidden="true" /> {cenario.integridade.orfao.titulo}
                </p>
                <p className="mt-0.5 leading-snug">{cenario.integridade.orfao.resultado}</p>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-black uppercase tracking-wide text-slate-500">
              Tentar apagar um registro em uso
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">{cenario.integridade.exclusao.rotulo}</p>
            <PrimaryButton
              className="mt-2 w-full"
              onClick={() => atualizar({ exclusao: true })}
              disabled={estado.exclusao}
            >
              <ArrowRight size={15} aria-hidden="true" />
              {estado.exclusao ? 'Testado' : 'Executar DELETE'}
            </PrimaryButton>
            {estado.exclusao ? (
              <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11.5px] text-rose-900">
                <p className="flex items-center gap-1 font-black">
                  <AlertTriangle size={13} aria-hidden="true" /> {cenario.integridade.exclusao.titulo}
                </p>
                <p className="mt-0.5 leading-snug">{cenario.integridade.exclusao.resultado}</p>
              </div>
            ) : null}
          </div>
        </div>
        <p className="mt-2 text-[11px] font-semibold text-slate-500">
          Testes de integridade realizados: {testes}/6
        </p>
      </Card>

      {cenariosOk === CENARIOS.length ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-black text-amber-900">
            <Sparkles size={16} aria-hidden="true" /> Você completou os três cenários!
          </p>
          <p className="mt-1 text-xs font-semibold text-amber-800">
            {score} pontos de {TOTAL_PONTOS}. Reveja os cenários com “Reiniciar desafio” para praticar as
            ligações sem a dica das chaves.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <CheckCircle2 size={14} className="text-emerald-600" aria-hidden="true" />
          Complete a ligação e a cardinalidade dos 3 cenários para fechar o jogo.
        </div>
      )}
    </Layout>
  )
}
