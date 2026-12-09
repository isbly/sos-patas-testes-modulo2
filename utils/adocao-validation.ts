// MÓDULO 2

export type StatusPet = "Disponível" | "Em processo de adoção" | "Adotado";
export type StatusCandidato = "Entrevista marcada" | "Em análise";

export interface DadosCadastroPet {
  nome: string;
  idadeMeses: number;
  status: string;
  castrado: boolean;
  perfil?: {
    especie?: string;
    porte?: string;
    saude?: string;
    temperamento?: string;
  };
}

export interface ResultadoValidacaoPet {
  valido: boolean;
  erro?: string;
  corStatus?: string;
}

export interface ItemVitrinePet {
  id: string;
  nome: string;
  idadeMeses: number;
  status: string;
  porte?: string;
  especie?: string;
}

export interface FiltrosVitrine {
  termoBusca?: string;
  status?: string;
  porte?: string;
  idadeMaximaMeses?: number;
}

export interface CandidatoFila {
  userId: string;
  nome: string;
  timestampMs: number;
  status: StatusCandidato;
}

// 1. Normaliza texto removendo acentos e espaços extras
export function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// 2. Formata idade em meses para exibição nos cards e detalhes
export function formatarIdadeMeses(
  idadeMeses: unknown,
  fallback?: string,
): string {
  if (
    typeof idadeMeses === "number" &&
    !Number.isNaN(idadeMeses) &&
    idadeMeses >= 0
  ) {
    return `${idadeMeses} ${idadeMeses === 1 ? "mês" : "meses"}`;
  }
  return fallback || "Idade não informada";
}

// 3. Retorna a cor hexadecimal correspondente ao status do pet
export function obterCorStatusPet(status: string): string {
  const normalizado = normalizarTexto(status || "");
  if (normalizado === "disponivel") return "#10B981";
  if (normalizado === "em processo de adocao") return "#F59E0B";
  if (normalizado === "adotado") return "#EF4444";
  return "#10B981";
}

// 4. Valida os dados de cadastro/edição do pet antes de salvar no Firestore
export function validarCadastroPet(
  pet: DadosCadastroPet,
): ResultadoValidacaoPet {
  if (!pet || !pet.nome || pet.nome.trim().length < 2) {
    return {
      valido: false,
      erro: "O nome do pet é obrigatório e deve ter ao menos 2 caracteres.",
    };
  }

  if (
    typeof pet.idadeMeses !== "number" ||
    Number.isNaN(pet.idadeMeses) ||
    pet.idadeMeses < 0 ||
    pet.idadeMeses > 360
  ) {
    return {
      valido: false,
      erro: "A idade em meses deve ser um número válido entre 0 e 360.",
    };
  }

  const statusPermitidos = ["disponivel", "em processo de adocao", "adotado"];
  if (!pet.status || !statusPermitidos.includes(normalizarTexto(pet.status))) {
    return {
      valido: false,
      erro: "Status inválido. Escolha: Disponível, Em processo de adoção ou Adotado.",
    };
  }

  const portesValidos = [
    "pequeno",
    "medio",
    "grande",
    "porte pequeno",
    "porte medio",
    "porte grande",
  ];
  if (
    pet.perfil?.porte &&
    !portesValidos.includes(normalizarTexto(pet.perfil.porte))
  ) {
    return {
      valido: false,
      erro: "Porte inválido. Informe Pequeno, Médio ou Grande.",
    };
  }

  // Regra de negócio: filhote com menos de 2 meses não pode ser marcado como castrado
  if (pet.castrado === true && pet.idadeMeses < 2) {
    return {
      valido: false,
      erro: "Filhotes com menos de 2 meses não podem ser cadastrados como castrados.",
    };
  }

  return {
    valido: true,
    corStatus: obterCorStatusPet(pet.status),
  };
}

// 5. Filtra a vitrine de adoção combinando busca sem acento, status, porte e idade
export function filtrarPetsVitrine(
  pets: ItemVitrinePet[],
  filtros: FiltrosVitrine = {},
): ItemVitrinePet[] {
  if (!Array.isArray(pets)) return [];

  const termo = filtros.termoBusca ? normalizarTexto(filtros.termoBusca) : "";
  const statusFiltro = filtros.status ? normalizarTexto(filtros.status) : "";
  const porteFiltro = filtros.porte ? normalizarTexto(filtros.porte) : "";

  return pets.filter((pet) => {
    if (termo && !normalizarTexto(pet.nome || "").includes(termo)) {
      return false;
    }

    if (statusFiltro && normalizarTexto(pet.status || "") !== statusFiltro) {
      return false;
    }

    if (
      porteFiltro &&
      !normalizarTexto(pet.porte || "").includes(porteFiltro)
    ) {
      return false;
    }

    if (
      typeof filtros.idadeMaximaMeses === "number" &&
      !Number.isNaN(filtros.idadeMaximaMeses) &&
      pet.idadeMeses > filtros.idadeMaximaMeses
    ) {
      return false;
    }

    return true;
  });
}

// 6. Valida se um usuário pode se candidatar à adoção de um pet
export function validarElegibilidadeCandidatura(params: {
  usuarioLogadoId?: string | null;
  petStatus: string;
  listaAdocaoId?: string;
  candidatosAtuais: Array<{ userId: string }>;
}): { podeCandidatar: boolean; motivo?: string } {
  const { usuarioLogadoId, petStatus, listaAdocaoId, candidatosAtuais } =
    params;

  if (!usuarioLogadoId || !usuarioLogadoId.trim()) {
    return {
      podeCandidatar: false,
      motivo: "É necessário estar autenticado para se candidatar à adoção.",
    };
  }

  if (normalizarTexto(petStatus) === "adotado") {
    return {
      podeCandidatar: false,
      motivo: "Este pet já foi adotado e não aceita novas candidaturas.",
    };
  }

  if (!listaAdocaoId || !listaAdocaoId.trim()) {
    return {
      podeCandidatar: false,
      motivo: "Este pet ainda não possui uma lista de adoção vinculada.",
    };
  }

  const jaInscrito = candidatosAtuais.some((c) => c.userId === usuarioLogadoId);
  if (jaInscrito) {
    return {
      podeCandidatar: false,
      motivo: "Você já está inscrito na lista de adoção deste pet.",
    };
  }

  return { podeCandidatar: true };
}

// 7. Ordena a fila de candidatos colocando entrevistas marcadas na frente e depois ordem de chegada
export function ordenarFilaCandidatos(
  candidatos: CandidatoFila[],
): CandidatoFila[] {
  const prioridade: Record<StatusCandidato, number> = {
    "Entrevista marcada": 0,
    "Em análise": 1,
  };

  return [...candidatos].sort((a, b) => {
    const diffStatus = prioridade[a.status] - prioridade[b.status];
    if (diffStatus !== 0) return diffStatus;
    return a.timestampMs - b.timestampMs;
  });
}
