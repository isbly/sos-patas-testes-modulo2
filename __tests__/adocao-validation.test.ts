import {
    CandidatoFila,
    filtrarPetsVitrine,
    formatarIdadeMeses,
    ItemVitrinePet,
    normalizarTexto,
    obterCorStatusPet,
    ordenarFilaCandidatos,
    validarCadastroPet,
    validarElegibilidadeCandidatura,
} from "../utils/adocao-validation";

describe("Módulo 2", () => {
  // BLOCO 1: VALIDAÇÃO DE CADASTRO DE PETS E FORMATAÇÃO (app/(admin)/pets.tsx)

  describe("Cadastro e Formatação de Dados do Pet", () => {
    it("Aprova cadastro de pet válido e retorna a cor verde (#10B981) para status Disponível", () => {
      const resultado = validarCadastroPet({
        nome: "Caramelo",
        idadeMeses: 18,
        status: "Disponível",
        castrado: true,
        perfil: { porte: "Porte médio", saude: "Vacinado" },
      });

      expect(resultado.valido).toBe(true);
      expect(resultado.corStatus).toBe("#10B981");
    });

    it("Rejeita nome com menos de 2 caracteres ou composto apenas por espaços", () => {
      const resEspacos = validarCadastroPet({
        nome: "   ",
        idadeMeses: 6,
        status: "Disponível",
        castrado: false,
      });
      expect(resEspacos.valido).toBe(false);
      expect(resEspacos.erro).toContain("nome do pet é obrigatório");

      const resUmChar = validarCadastroPet({
        nome: "B",
        idadeMeses: 6,
        status: "Disponível",
        castrado: false,
      });
      expect(resUmChar.valido).toBe(false);
    });

    it("Rejeita idade negativa ou acima do limite biológico de 360 meses (30 anos)", () => {
      expect(
        validarCadastroPet({
          nome: "Rex",
          idadeMeses: -2,
          status: "Disponível",
          castrado: false,
        }).valido,
      ).toBe(false);

      expect(
        validarCadastroPet({
          nome: "Rex",
          idadeMeses: 361,
          status: "Disponível",
          castrado: true,
        }).valido,
      ).toBe(false);
    });

    it("Impede cadastrar filhote com menos de 2 meses como já castrado (regra de saúde)", () => {
      const resultado = validarCadastroPet({
        nome: "Pipoca",
        idadeMeses: 1,
        status: "Disponível",
        castrado: true,
      });

      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toBe(
        "Filhotes com menos de 2 meses não podem ser cadastrados como castrados.",
      );
    });

    it("Formata corretamente idade em singular (1 mês), plural (12 meses) e fallback", () => {
      expect(formatarIdadeMeses(1)).toBe("1 mês");
      expect(formatarIdadeMeses(12)).toBe("12 meses");
      expect(formatarIdadeMeses(0)).toBe("0 meses");
      expect(formatarIdadeMeses(undefined, "Filhote")).toBe("Filhote");
      expect(formatarIdadeMeses(null)).toBe("Idade não informada");
    });

    it("Mapeia as cores corretas para cada status da vitrine (Disponível, Em processo, Adotado)", () => {
      expect(obterCorStatusPet("Disponível")).toBe("#10B981");
      expect(obterCorStatusPet("Em processo de adoção")).toBe("#F59E0B");
      expect(obterCorStatusPet("Adotado")).toBe("#EF4444");
    });
  });

  // BLOCO 2: FILTROS DE BUSCA NA VITRINE

  describe("Filtros e Normalização da Vitrine de Adoção", () => {
    const listaVitrine: ItemVitrinePet[] = [
      {
        id: "1",
        nome: "Paçoca",
        idadeMeses: 8,
        status: "Disponível",
        porte: "Porte pequeno",
      },
      {
        id: "2",
        nome: "Trovão",
        idadeMeses: 24,
        status: "Em processo de adoção",
        porte: "Porte grande",
      },
      {
        id: "3",
        nome: "Amélie",
        idadeMeses: 4,
        status: "Disponível",
        porte: "Porte médio",
      },
      {
        id: "4",
        nome: "Thor",
        idadeMeses: 36,
        status: "Adotado",
        porte: "Porte grande",
      },
    ];

    it("Encontra pets na busca ignorando acentuação e letras maiúsculas/minúsculas", () => {
      expect(normalizarTexto("  PAÇOCA  ")).toBe("pacoca");

      const resSemAcento = filtrarPetsVitrine(listaVitrine, {
        termoBusca: "pacoca",
      });
      expect(resSemAcento).toHaveLength(1);
      expect(resSemAcento[0].id).toBe("1");

      const resComAcento = filtrarPetsVitrine(listaVitrine, {
        termoBusca: "AMÉLIE",
      });
      expect(resComAcento).toHaveLength(1);
      expect(resComAcento[0].nome).toBe("Amélie");
    });

    it("Aplica filtros combinados de status, porte e idade máxima em meses", () => {
      const filtrados = filtrarPetsVitrine(listaVitrine, {
        status: "Disponível",
        porte: "médio",
        idadeMaximaMeses: 12,
      });

      expect(filtrados).toHaveLength(1);
      expect(filtrados[0].nome).toBe("Amélie");
    });

    it("Retorna lista vazia sem gerar exceção quando nenhum pet atende aos critérios", () => {
      const resultado = filtrarPetsVitrine(listaVitrine, {
        termoBusca: "Dinossauro",
        status: "Disponível",
      });

      expect(resultado).toEqual([]);
    });
  });

  // BLOCO 3: CANDIDATURA E FILA DE ADOÇÃO

  describe("Elegibilidade de Candidatura e Prioridade na Fila", () => {
    it("Bloqueia candidatura quando usuário não está autenticado (modo convidado/deslogado)", () => {
      const res = validarElegibilidadeCandidatura({
        usuarioLogadoId: null,
        petStatus: "Disponível",
        listaAdocaoId: "lista-123",
        candidatosAtuais: [],
      });

      expect(res.podeCandidatar).toBe(false);
      expect(res.motivo).toContain("estar autenticado");
    });

    it("Impede candidatura duplicada do mesmo usuário ou em pet já adotado", () => {
      const resDuplicado = validarElegibilidadeCandidatura({
        usuarioLogadoId: "user-abc",
        petStatus: "Disponível",
        listaAdocaoId: "lista-123",
        candidatosAtuais: [{ userId: "user-abc" }],
      });
      expect(resDuplicado.podeCandidatar).toBe(false);
      expect(resDuplicado.motivo).toContain("já está inscrito");

      const resAdotado = validarElegibilidadeCandidatura({
        usuarioLogadoId: "user-xyz",
        petStatus: "Adotado",
        listaAdocaoId: "lista-123",
        candidatosAtuais: [],
      });
      expect(resAdotado.podeCandidatar).toBe(false);
      expect(resAdotado.motivo).toContain("já foi adotado");
    });

    it('Ordena fila colocando "Entrevista marcada" à frente de "Em análise" e respeitando ordem de chegada', () => {
      const filaDesordenada: CandidatoFila[] = [
        {
          userId: "u1",
          nome: "Carlos",
          timestampMs: 1000,
          status: "Em análise",
        },
        {
          userId: "u2",
          nome: "Ana",
          timestampMs: 3000,
          status: "Entrevista marcada",
        },
        {
          userId: "u3",
          nome: "Beatriz",
          timestampMs: 2000,
          status: "Entrevista marcada",
        },
        {
          userId: "u4",
          nome: "Daniel",
          timestampMs: 500,
          status: "Em análise",
        },
      ];

      const ordenada = ordenarFilaCandidatos(filaDesordenada);

      // Beatriz (Entrevista, t=2000) -> Ana (Entrevista, t=3000) -> Daniel (Análise, t=500) -> Carlos (Análise, t=1000)
      expect(ordenada.map((c) => c.nome)).toEqual([
        "Beatriz",
        "Ana",
        "Daniel",
        "Carlos",
      ]);
    });
  });
});
