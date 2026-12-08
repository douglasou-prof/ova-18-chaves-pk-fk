export type Chave = { tabela: string; coluna: string }

export type ColunaTabela = {
  nome: string
  tipo: string
  chave: 'pk' | 'fk' | null
  nota?: string
}

export type Tabela = {
  nome: string
  descricao: string
  colunas: ColunaTabela[]
  linhas: Record<string, string | number>[]
}

export type Cenario = {
  id: string
  titulo: string
  contexto: string
  esquerda: Tabela
  direita: Tabela
  pk: Chave
  fk: Chave
  relacao: string
  explicacao: string
  dica: string
  cardinalidade: {
    pergunta: string
    opcoes: string[]
    correta: string
    explicacao: string
  }
  integridade: {
    orfao: { rotulo: string; titulo: string; resultado: string }
    exclusao: { rotulo: string; titulo: string; resultado: string }
  }
}

export const CENARIOS: Cenario[] = [
  {
    id: 'escolar',
    titulo: 'Escolar',
    contexto:
      'Uma escola organiza os estudantes em turmas. Cada aluno está matriculado em uma turma, e é a tabela alunos que guarda essa informação.',
    esquerda: {
      nome: 'turmas',
      descricao: 'Cada linha é uma turma oferecida pela escola.',
      colunas: [
        { nome: 'id_turma', tipo: 'int', chave: 'pk' },
        { nome: 'nome_turma', tipo: 'texto', chave: null },
        { nome: 'ano', tipo: 'texto', chave: null },
        { nome: 'turno', tipo: 'texto', chave: null },
      ],
      linhas: [
        { id_turma: 1, nome_turma: '2º Info A', ano: '2º ano', turno: 'Manhã' },
        { id_turma: 2, nome_turma: '3º Info B', ano: '3º ano', turno: 'Tarde' },
        { id_turma: 3, nome_turma: '1º Edif.', ano: '1º ano', turno: 'Manhã' },
      ],
    },
    direita: {
      nome: 'alunos',
      descricao: 'Cada linha é um estudante matriculado.',
      colunas: [
        { nome: 'matricula', tipo: 'int', chave: 'pk' },
        { nome: 'nome', tipo: 'texto', chave: null },
        { nome: 'id_turma', tipo: 'int', chave: 'fk' },
        { nome: 'nota', tipo: 'decimal', chave: null },
      ],
      linhas: [
        { matricula: 101, nome: 'Ana Beatriz', id_turma: 1, nota: 9.5 },
        { matricula: 102, nome: 'Bruno Lima', id_turma: 1, nota: 6.2 },
        { matricula: 103, nome: 'Carla Mendes', id_turma: 2, nota: 8.4 },
        { matricula: 104, nome: 'Diego Ferreira', id_turma: 2, nota: 7.8 },
        { matricula: 105, nome: 'Elisa Rocha', id_turma: 3, nota: 5.9 },
      ],
    },
    pk: { tabela: 'turmas', coluna: 'id_turma' },
    fk: { tabela: 'alunos', coluna: 'id_turma' },
    relacao: '1 turma tem N alunos',
    explicacao:
      'alunos.id_turma guarda exatamente os mesmos valores de turmas.id_turma (1, 2 e 3). Como cada aluno aponta para uma turma existente, essa coluna é a chave estrangeira (FK) que referencia a chave primária (PK) turmas.id_turma.',
    dica: 'A PK de turmas é o identificador da turma. Procure na tabela alunos a coluna que repete esses mesmos números.',
    cardinalidade: {
      pergunta: 'Qual é a cardinalidade entre turmas e alunos?',
      opcoes: ['1:1', '1:N', 'N:N'],
      correta: '1:N',
      explicacao:
        'Uma turma tem vários alunos (o lado N), mas cada aluno pertence a uma única turma (o lado 1). Por isso a FK fica na tabela alunos — o lado N do relacionamento.',
    },
    integridade: {
      orfao: {
        rotulo: 'Matricular o aluno 106 na turma 9',
        titulo: 'INSERT recusado pelo banco',
        resultado:
          'Não existe turma com id_turma = 9. A integridade referencial impede que um aluno aponte para uma turma inexistente.',
      },
      exclusao: {
        rotulo: 'Apagar a turma 1',
        titulo: 'DELETE recusado pelo banco',
        resultado:
          'Os alunos 101 (Ana) e 102 (Bruno) ainda apontam para a turma 1. O banco bloqueia a exclusão (ON DELETE RESTRICT) até que esses alunos sejam transferidos ou apagados.',
      },
    },
  },
  {
    id: 'comercial',
    titulo: 'Comercial',
    contexto:
      'Uma loja registra clientes e os pedidos que cada um faz. O pedido precisa saber de quem é: essa informação fica na tabela pedidos.',
    esquerda: {
      nome: 'clientes',
      descricao: 'Cada linha é um cliente cadastrado na loja.',
      colunas: [
        { nome: 'id_cliente', tipo: 'int', chave: 'pk' },
        { nome: 'nome', tipo: 'texto', chave: null },
        { nome: 'cpf', tipo: 'texto', chave: null },
        { nome: 'cidade', tipo: 'texto', chave: null },
      ],
      linhas: [
        { id_cliente: 1, nome: 'Ana Souza', cpf: '111.222.333-44', cidade: 'Cascavel' },
        { id_cliente: 2, nome: 'Bruno Lima', cpf: '222.333.444-55', cidade: 'Toledo' },
        { id_cliente: 3, nome: 'Carla Mendes', cpf: '333.444.555-66', cidade: 'Foz do Iguaçu' },
      ],
    },
    direita: {
      nome: 'pedidos',
      descricao: 'Cada linha é uma compra feita por um cliente.',
      colunas: [
        { nome: 'id_pedido', tipo: 'int', chave: 'pk' },
        { nome: 'data', tipo: 'data', chave: null },
        { nome: 'valor', tipo: 'decimal', chave: null },
        { nome: 'id_cliente', tipo: 'int', chave: 'fk' },
      ],
      linhas: [
        { id_pedido: 501, data: '12/03/2026', valor: '249,90', id_cliente: 1 },
        { id_pedido: 502, data: '15/03/2026', valor: '89,50', id_cliente: 1 },
        { id_pedido: 503, data: '18/03/2026', valor: '420,00', id_cliente: 2 },
      ],
    },
    pk: { tabela: 'clientes', coluna: 'id_cliente' },
    fk: { tabela: 'pedidos', coluna: 'id_cliente' },
    relacao: '1 cliente faz N pedidos',
    explicacao:
      'pedidos.id_cliente guarda valores de clientes.id_cliente (1 e 2), então é a FK que referencia a PK da tabela clientes. O CPF também é único, mas o modelo usa um identificador numérico curto e estável como chave primária.',
    dica: 'Cuidado: clientes.cpf tem valores únicos, mas não é a PK escolhida. Procure em pedidos a coluna com números iguais a 1, 2 e 3.',
    cardinalidade: {
      pergunta: 'Qual é a cardinalidade entre clientes e pedidos?',
      opcoes: ['1:1', '1:N', 'N:N'],
      correta: '1:N',
      explicacao:
        'Um cliente pode fazer vários pedidos, mas cada pedido pertence a um único cliente. A FK id_cliente fica em pedidos, o lado N.',
    },
    integridade: {
      orfao: {
        rotulo: 'Registrar o pedido 504 para o cliente 99',
        titulo: 'INSERT recusado pelo banco',
        resultado:
          'Não existe cliente com id_cliente = 99. Um pedido não pode existir sem um cliente válido: o banco recusa o registro órfão.',
      },
      exclusao: {
        rotulo: 'Apagar o cliente 1 (Ana)',
        titulo: 'DELETE recusado pelo banco',
        resultado:
          'Os pedidos 501 e 502 ainda apontam para a cliente 1. O banco bloqueia a exclusão (ON DELETE RESTRICT) para não deixar pedidos sem dono.',
      },
    },
  },
  {
    id: 'biblioteca',
    titulo: 'Biblioteca',
    contexto:
      'Uma biblioteca empresta livros para estudantes. O empréstimo registra qual livro saiu e para quem, ligando as duas tabelas.',
    esquerda: {
      nome: 'livros',
      descricao: 'Cada linha é um exemplar do acervo.',
      colunas: [
        { nome: 'id_livro', tipo: 'int', chave: 'pk' },
        { nome: 'titulo', tipo: 'texto', chave: null },
        { nome: 'isbn', tipo: 'texto', chave: null },
        { nome: 'ano', tipo: 'int', chave: null },
      ],
      linhas: [
        { id_livro: 10, titulo: 'Dom Casmurro', isbn: '978-85-359-0277-1', ano: 1899 },
        { id_livro: 11, titulo: 'O Cortiço', isbn: '978-85-01-00842-3', ano: 1890 },
        { id_livro: 12, titulo: 'Capitães da Areia', isbn: '978-85-359-0134-7', ano: 1937 },
      ],
    },
    direita: {
      nome: 'emprestimos',
      descricao: 'Cada linha é um empréstimo registrado no balcão.',
      colunas: [
        { nome: 'id_emprestimo', tipo: 'int', chave: 'pk' },
        { nome: 'data', tipo: 'data', chave: null },
        { nome: 'id_livro', tipo: 'int', chave: 'fk' },
        { nome: 'matricula', tipo: 'int', chave: null },
      ],
      linhas: [
        { id_emprestimo: 901, data: '02/04/2026', id_livro: 10, matricula: 101 },
        { id_emprestimo: 902, data: '05/04/2026', id_livro: 11, matricula: 103 },
        { id_emprestimo: 903, data: '09/04/2026', id_livro: 10, matricula: 104 },
      ],
    },
    pk: { tabela: 'livros', coluna: 'id_livro' },
    fk: { tabela: 'emprestimos', coluna: 'id_livro' },
    relacao: '1 livro tem N empréstimos',
    explicacao:
      'emprestimos.id_livro guarda os valores 10, 11 e 12 — os mesmos de livros.id_livro. Por isso é a FK que referencia a PK do livro. O ISBN também identifica o livro no mundo real, mas o banco prefere um id numérico: é mais curto e não muda de formato.',
    dica: 'O ISBN parece uma chave, mas é um dado do livro. Veja qual coluna de emprestimos repete os valores 10, 11 e 12.',
    cardinalidade: {
      pergunta: 'Qual é a cardinalidade entre livros e empréstimos?',
      opcoes: ['1:1', '1:N', 'N:N'],
      correta: '1:N',
      explicacao:
        'Um mesmo livro pode ser emprestado várias vezes ao longo do tempo (N empréstimos), mas cada empréstimo se refere a um único livro. A FK id_livro fica em emprestimos.',
    },
    integridade: {
      orfao: {
        rotulo: 'Registrar o empréstimo 904 do livro 99',
        titulo: 'INSERT recusado pelo banco',
        resultado:
          'Não existe livro com id_livro = 99. Sem a integridade referencial, o empréstimo ficaria apontando para um livro fantasma.',
      },
      exclusao: {
        rotulo: 'Apagar o livro 10 (Dom Casmurro)',
        titulo: 'DELETE recusado pelo banco',
        resultado:
          'Os empréstimos 901 e 903 ainda usam o livro 10. O banco bloqueia a exclusão (ON DELETE RESTRICT) enquanto houver empréstimos ligados a ele.',
      },
    },
  },
]

export function tabelaDoCenario(cenario: Cenario, nome: string): Tabela | undefined {
  if (cenario.esquerda.nome === nome) return cenario.esquerda
  if (cenario.direita.nome === nome) return cenario.direita
  return undefined
}

export function colunaDoCenario(cenario: Cenario, chave: Chave): ColunaTabela | undefined {
  const tabela = tabelaDoCenario(cenario, chave.tabela)
  return tabela?.colunas.find((coluna) => coluna.nome === chave.coluna)
}

/** Valores que se repetem em uma coluna (para explicar por que ela não pode ser PK). */
export function valoresRepetidos(tabela: Tabela, coluna: string): string[] {
  const contagem = new Map<string, number>()
  for (const linha of tabela.linhas) {
    const valor = String(linha[coluna])
    contagem.set(valor, (contagem.get(valor) ?? 0) + 1)
  }
  return Array.from(contagem.entries())
    .filter(([, quantidade]) => quantidade > 1)
    .map(([valor, quantidade]) => `${valor} (${quantidade}x)`)
}

export function valoresDistintos(tabela: Tabela, coluna: string): string[] {
  return Array.from(new Set(tabela.linhas.map((linha) => String(linha[coluna]))))
}

export function chaveTexto(chave: Chave): string {
  return `${chave.tabela}.${chave.coluna}`
}
