export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 18,
  slug: "ova-18-chaves-pk-fk",
  titulo: "Jogo de Ligação de Chaves (PK e FK)",
  tituloCurto: "Chaves PK e FK",
  subtitulo: "Conecte chaves primárias e estrangeiras entre tabelas relacionais.",
  disciplina: "Banco de Dados",
  disciplinasVinculadas: ["Banco de Dados", "Modelagem de Dados"],
  descricao:
    "Duas tabelas relacionais na tela em que o estudante conecta visualmente chaves primárias às chaves estrangeiras correspondentes em cenários escolares e comerciais.",
  objetivos: [
    "Diferenciar chave primária e chave estrangeira.",
    "Identificar a coluna que referencia outra tabela.",
    "Compreender a integridade referencial.",
    "Modelar relacionamentos um-para-muitos.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-18-chaves-pk-fk",
}
