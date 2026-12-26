// =====================================================
//  DADOS
// =====================================================

// Nome com o qual tudo fica guardado no navegador
const CHAVE = "minha-rotina-v2";

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
               "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const MESES_CURTOS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
                      "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const NOMES_TIPO = { semana: "Dias de semana", fim: "Fim de semana" };
const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

// Categorias que já vêm prontas (você pode criar outras e apagar estas)
const CATEGORIAS_PADRAO = ["Limpeza doméstica", "Autodesenvolvimento", "Alimentação",
                           "Trabalho", "Família", "Lazer", "Compra de suprimentos"];
const CORES = ["#3ddc84", "#5ab0ff", "#f0b44c", "#c58bff",
               "#ff7a90", "#4dd0e1", "#ffa05a", "#a3d65c"];
const SEM_CAT = "Sem categoria";
const COR_SEM_CAT = "#8d99a6";

// Blocos prontos: grupos de tarefas para adicionar de uma vez.
// "min" é quantos minutos depois do início do bloco a tarefa acontece.
// Para criar um bloco seu, copie um destes e mude os textos.
const BLOCOS = [
  {
    nome: "Café da manhã",
    descricao: "Preparar, tomar e arrumar a cozinha.",
    inicio: "07:00",
    passos: [
      { min: 0,  texto: "Preparar o café da manhã",         categoria: "Alimentação" },
      { min: 15, texto: "Tomar o café da manhã com calma",  categoria: "Alimentação" },
      { min: 35, texto: "Lavar a louça do café",            categoria: "Limpeza doméstica" }
    ]
  },
  {
    nome: "Café da tarde",
    descricao: "O lanche da tarde, sem correria.",
    inicio: "16:00",
    passos: [
      { min: 0,  texto: "Preparar o café da tarde",         categoria: "Alimentação" },
      { min: 15, texto: "Tomar o café da tarde",            categoria: "Alimentação" },
      { min: 30, texto: "Lavar a louça do café",            categoria: "Limpeza doméstica" }
    ]
  },
  {
    nome: "Compra de suprimentos",
    descricao: "Da lista de compras até guardar tudo em casa.",
    inicio: "18:00",
    passos: [
      { min: 0,  texto: "Conferir o que falta em casa",            categoria: "Compra de suprimentos" },
      { min: 10, texto: "Montar a lista de compras",               categoria: "Compra de suprimentos" },
      { min: 30, texto: "Ir às compras (mercado ou varejão)",      categoria: "Compra de suprimentos" },
      { min: 90, texto: "Guardar as compras",                      categoria: "Compra de suprimentos" }
    ]
  },
  {
    nome: "Limpeza da manhã",
    descricao: "Um pouco de arrumação logo cedo.",
    inicio: "07:15",
    passos: [
      { min: 0,  texto: "Arrumar a cama",                   categoria: "Limpeza doméstica" },
      { min: 5,  texto: "Arrumar o guarda-roupa",           categoria: "Limpeza doméstica" },
      { min: 15, texto: "Limpar o chão do quarto",          categoria: "Limpeza doméstica" }
    ]
  },
  {
    nome: "Treino rápido",
    descricao: "Alongar, flexões e alongar de novo.",
    inicio: "17:00",
    passos: [
      { min: 0,  texto: "Aquecer e alongar",                categoria: "Autodesenvolvimento" },
      { min: 10, texto: "Fazer as flexões",                 categoria: "Autodesenvolvimento" },
      { min: 25, texto: "Alongar no final",                 categoria: "Autodesenvolvimento" }
    ]
  },
  {
    nome: "Sessão de estudo",
    descricao: "Estudar com foco e revisar no fim.",
    inicio: "20:00",
    passos: [
      { min: 0,  texto: "Preparar o material e deixar o celular longe", categoria: "Autodesenvolvimento" },
      { min: 5,  texto: "Estudar com foco",                             categoria: "Autodesenvolvimento" },
      { min: 50, texto: "Revisar e anotar o que aprendeu",              categoria: "Autodesenvolvimento" }
    ]
  }
];

// Quantos dias de histórico ficam guardados
const DIAS_DE_HISTORICO = 120;

// Atalho para pegar um elemento da página pelo id
function $(id) {
  return document.getElementById(id);
}

// Transforma uma data em texto no formato 2026-12-25 (horário local)
function dataString(d) {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mes + "-" + dia;
}

function hoje() {
  return dataString(new Date());
}

// Hoje é dia de semana ("semana") ou sábado/domingo ("fim")?
function tipoDeHoje() {
  const diaDaSemana = new Date().getDay(); // 0 = domingo, 6 = sábado
  return diaDaSemana === 0 || diaDaSemana === 6 ? "fim" : "semana";
}

// Cria um identificador único para cada tarefa
function novoId() {
  return Date.now() + "-" + Math.floor(Math.random() * 100000);
}

function categoriasPadrao() {
  return CATEGORIAS_PADRAO.map(function (nome, i) {
    return { nome: nome, cor: CORES[i % CORES.length] };
  });
}

// Estrutura guardada:
//   rotinas:    { "11-semana": [tarefas], "11-fim": [tarefas], ... }  (mês 0 a 11)
//   feitos:     { data: "2026-12-25", ids: [ids das tarefas feitas hoje] }
//   categorias: [ { nome, cor } ]
//   historico:  { "2026-12-25": { total, feitas, cat: { nome: [total, feitas] } } }
function estadoInicial() {
  return {
    rotinas: {},
    feitos: { data: hoje(), ids: [] },
    categorias: categoriasPadrao(),
    historico: {}
  };
}

function carregar() {
  let salvo = null;
  try {
    salvo = JSON.parse(localStorage.getItem(CHAVE));
  } catch (erro) {
    salvo = null;
  }

  if (!salvo || typeof salvo.rotinas !== "object" || salvo.rotinas === null) {
    return estadoInicial();
  }
  if (!salvo.feitos || !Array.isArray(salvo.feitos.ids)) {
    salvo.feitos = { data: hoje(), ids: [] };
  }
  if (!Array.isArray(salvo.categorias)) {
    salvo.categorias = categoriasPadrao();
  }
  if (!salvo.historico || typeof salvo.historico !== "object") {
    salvo.historico = {};
  }
  return salvo;
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch (erro) {
    // Se o navegador não deixar salvar, o app continua funcionando
  }
}

let estado = carregar();

// Qual mês e tipo de dia estão abertos na tela de edição
let edicao = { mes: new Date().getMonth(), tipo: tipoDeHoje() };

// Quantos dias o resumo mostra (7 ou 30)
let periodo = 7;

// Mensagem que aparece depois de adicionar um bloco pronto
let avisoBloco = "";

// Devolve a lista de tarefas de um mês + tipo de dia (cria vazia se não existir)
function rotina(mes, tipo) {
  const chave = mes + "-" + tipo;
  if (!Array.isArray(estado.rotinas[chave])) {
    estado.rotinas[chave] = [];
  }
  return estado.rotinas[chave];
}

function temAlgumaRotina() {
  return Object.keys(estado.rotinas).some(function (chave) {
    return estado.rotinas[chave].length > 0;
  });
}

// Se virou o dia, desmarca todas as tarefas
function conferirNovoDia() {
  if (estado.feitos.data !== hoje()) {
    estado.feitos = { data: hoje(), ids: [] };
    salvar();
  }
}

// Ordena por horário; tarefas sem horário ficam no fim
function ordenar(lista) {
  return lista.slice().sort(function (a, b) {
    if (a.hora && b.hora) return a.hora.localeCompare(b.hora);
    if (a.hora) return -1;
    if (b.hora) return 1;
    return 0;
  });
}

// =====================================================
//  CATEGORIAS
// =====================================================

function corDaCategoria(nome) {
  for (let i = 0; i < estado.categorias.length; i++) {
    if (estado.categorias[i].nome === nome) return estado.categorias[i].cor;
  }
  return COR_SEM_CAT;
}

function criarCategoria(nome) {
  nome = nome.trim();
  if (nome === "" || nome === SEM_CAT) return false;

  const jaExiste = estado.categorias.some(function (c) {
    return c.nome.toLowerCase() === nome.toLowerCase();
  });
  if (jaExiste) return false;

  estado.categorias.push({ nome: nome, cor: CORES[estado.categorias.length % CORES.length] });
  salvar();
  return true;
}

function apagarCategoria(nome) {
  estado.categorias = estado.categorias.filter(function (c) { return c.nome !== nome; });

  // As tarefas que usavam essa categoria ficam sem categoria
  Object.keys(estado.rotinas).forEach(function (chave) {
    estado.rotinas[chave].forEach(function (t) {
      if (t.categoria === nome) t.categoria = "";
    });
  });
  salvar();
}

// Preenche um <select> com "Sem categoria" + as categorias criadas
function preencherSeletorCategoria(seletor, valorAtual) {
  seletor.innerHTML = "";

  const nenhuma = document.createElement("option");
  nenhuma.value = "";
  nenhuma.textContent = SEM_CAT;
  seletor.appendChild(nenhuma);

  estado.categorias.forEach(function (c) {
    const opcao = document.createElement("option");
    opcao.value = c.nome;
    opcao.textContent = c.nome;
    seletor.appendChild(opcao);
  });

  const existe = estado.categorias.some(function (c) { return c.nome === valorAtual; });
  seletor.value = existe ? valorAtual : "";
}

// Bolinha colorida com o nome da categoria
function criarEtiquetaCategoria(nome) {
  const caixa = document.createElement("small");
  caixa.className = "cat";

  const bolinha = document.createElement("span");
  bolinha.className = "bolinha";
  bolinha.style.background = corDaCategoria(nome);

  caixa.appendChild(bolinha);
  caixa.appendChild(document.createTextNode(nome));
  return caixa;
}

// =====================================================
//  HISTÓRICO (alimenta o resumo)
// =====================================================

// Tira uma "foto" de como está o dia de hoje: quantas tarefas e quantas feitas
function fotoDeHoje() {
  conferirNovoDia();
  const itens = rotina(new Date().getMonth(), tipoDeHoje());
  const feitos = estado.feitos.ids;
  const foto = { total: itens.length, feitas: 0, cat: {} };

  itens.forEach(function (t) {
    const nome = t.categoria || SEM_CAT;
    if (!foto.cat[nome]) foto.cat[nome] = [0, 0];
    foto.cat[nome][0]++;
    if (feitos.indexOf(t.id) !== -1) {
      foto.feitas++;
      foto.cat[nome][1]++;
    }
  });
  return foto;
}

// Guarda a foto de hoje no histórico e apaga registros muito antigos
function guardarHistorico() {
  const chave = hoje();
  const foto = fotoDeHoje();
  const antes = JSON.stringify(estado.historico[chave] || null);

  if (foto.total === 0) {
    delete estado.historico[chave];
  } else {
    estado.historico[chave] = foto;
  }

  const limite = new Date();
  limite.setDate(limite.getDate() - DIAS_DE_HISTORICO);
  const textoLimite = dataString(limite);
  Object.keys(estado.historico).forEach(function (dia) {
    if (dia < textoLimite) delete estado.historico[dia];
  });

  if (JSON.stringify(estado.historico[chave] || null) !== antes) salvar();
}

// =====================================================
//  DESTAQUES DA HORA ATUAL
// =====================================================

// Transforma "07:30" em minutos desde a meia-noite (450)
function minutos(hora) {
  const partes = hora.split(":");
  return Number(partes[0]) * 60 + Number(partes[1]);
}

// agora = pendente mais recente que já chegou na hora
// atrasadas = pendentes mais antigas ainda não feitas
// proxima = primeira pendente que ainda vai chegar
function marcarDestaques(itens, feitos) {
  const agora = new Date();
  const minAgora = agora.getHours() * 60 + agora.getMinutes();

  const pendentes = itens.filter(function (t) {
    return t.hora && feitos.indexOf(t.id) === -1;
  });
  const jaChegou = pendentes.filter(function (t) { return minutos(t.hora) <= minAgora; });
  const aindaVem = pendentes.filter(function (t) { return minutos(t.hora) > minAgora; });

  return {
    agora: jaChegou.length > 0 ? jaChegou[jaChegou.length - 1] : null,
    atrasadas: jaChegou.slice(0, -1),
    proxima: aindaVem.length > 0 ? aindaVem[0] : null
  };
}

// =====================================================
//  TELA 1: HOJE
// =====================================================

function desenharHoje() {
  conferirNovoDia();

  const mes = new Date().getMonth();
  const tipo = tipoDeHoje();
  const itens = ordenar(rotina(mes, tipo));
  const feitos = estado.feitos.ids;

  // Data por extenso, com a primeira letra maiúscula
  let data = new Date().toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long"
  });
  data = data.charAt(0).toUpperCase() + data.slice(1);
  $("data").textContent = data;
  $("qual-rotina").textContent = "Rotina de " + MESES[mes].toLowerCase() + " · " + NOMES_TIPO[tipo];

  // Progresso
  const total = itens.length;
  const feitas = itens.filter(function (t) { return feitos.indexOf(t.id) !== -1; }).length;
  const porcentagem = total === 0 ? 0 : Math.round((feitas / total) * 100);
  $("progresso").style.display = total === 0 ? "none" : "block";
  $("preenchido").style.width = porcentagem + "%";
  $("contagem").textContent = feitas + " de " + total + " feitas";

  // Lista vazia: convida a montar a rotina
  $("vazio-hoje").style.display = total === 0 ? "block" : "none";
  $("texto-vazio-hoje").textContent =
    "Você ainda não montou a rotina de " + MESES[mes].toLowerCase() +
    " para " + NOMES_TIPO[tipo].toLowerCase() + ".";

  const lista = $("lista-hoje");
  lista.innerHTML = "";
  const destaques = marcarDestaques(itens, feitos);

  itens.forEach(function (tarefa) {
    const feita = feitos.indexOf(tarefa.id) !== -1;
    const li = document.createElement("li");
    if (feita) li.classList.add("feito");

    // Decide se esta tarefa recebe uma etiqueta de destaque
    let etiqueta = "";
    if (tarefa === destaques.agora) {
      li.classList.add("agora");
      etiqueta = "AGORA";
    } else if (destaques.atrasadas.indexOf(tarefa) !== -1) {
      li.classList.add("atrasada");
      etiqueta = "ATRASADA";
    } else if (tarefa === destaques.proxima) {
      li.classList.add("proxima");
      etiqueta = "A SEGUIR";
    }

    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = feita;
    caixa.setAttribute("aria-label", "Marcar como feita");
    caixa.addEventListener("change", function () {
      if (caixa.checked) {
        estado.feitos.ids.push(tarefa.id);
      } else {
        estado.feitos.ids = estado.feitos.ids.filter(function (id) { return id !== tarefa.id; });
      }
      salvar();
      desenharHoje();
    });

    const hora = document.createElement("span");
    hora.className = "hora";
    hora.textContent = tarefa.hora || "";

    const texto = document.createElement("span");
    texto.className = "texto";
    if (etiqueta) {
      const marca = document.createElement("small");
      marca.className = "etiqueta";
      marca.textContent = etiqueta;
      texto.appendChild(marca);
    }
    texto.appendChild(document.createTextNode(tarefa.texto));
    if (tarefa.categoria) {
      texto.appendChild(criarEtiquetaCategoria(tarefa.categoria));
    }

    li.appendChild(caixa);
    li.appendChild(hora);
    li.appendChild(texto);
    lista.appendChild(li);
  });

  guardarHistorico();
}

// =====================================================
//  TELA 2: RESUMO
// =====================================================

// Monta uma linha do tipo "Nome ........ 3/5 · 60%" com barra colorida
function criarLinhaCategoria(nome, total, feitas) {
  const pct = total === 0 ? 0 : Math.round((feitas / total) * 100);

  const li = document.createElement("li");
  li.className = "linha-cat";

  const topo = document.createElement("div");
  topo.className = "linha-cat-topo";

  const nomeEl = document.createElement("span");
  nomeEl.className = "linha-cat-nome";
  const bolinha = document.createElement("span");
  bolinha.className = "bolinha";
  bolinha.style.background = nome === SEM_CAT ? COR_SEM_CAT : corDaCategoria(nome);
  nomeEl.appendChild(bolinha);
  nomeEl.appendChild(document.createTextNode(nome));

  const numeros = document.createElement("span");
  numeros.className = "linha-cat-numeros";
  numeros.textContent = feitas + "/" + total + " · " + pct + "%";

  topo.appendChild(nomeEl);
  topo.appendChild(numeros);

  const trilho = document.createElement("div");
  trilho.className = "barra";
  const preenchido = document.createElement("div");
  preenchido.className = "barra-cor";
  preenchido.style.width = pct + "%";
  preenchido.style.background = nome === SEM_CAT ? COR_SEM_CAT : corDaCategoria(nome);
  trilho.appendChild(preenchido);

  li.appendChild(topo);
  li.appendChild(trilho);
  return li;
}

function desenharResumo() {
  guardarHistorico(); // garante que o dia de hoje está atualizado

  document.querySelectorAll("#periodos button").forEach(function (botao) {
    botao.classList.toggle("ativa", Number(botao.dataset.dias) === periodo);
  });

  // Junta os dias do período, do mais antigo para o de hoje
  const dias = [];
  for (let i = periodo - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dias.push({ data: d, registro: estado.historico[dataString(d)] || null, hoje: i === 0 });
  }

  let totalGeral = 0;
  let feitasGeral = 0;
  let diasComRegistro = 0;
  const porCategoria = {};

  dias.forEach(function (dia) {
    if (!dia.registro) return;
    diasComRegistro++;
    totalGeral += dia.registro.total;
    feitasGeral += dia.registro.feitas;
    Object.keys(dia.registro.cat).forEach(function (nome) {
      if (!porCategoria[nome]) porCategoria[nome] = [0, 0];
      porCategoria[nome][0] += dia.registro.cat[nome][0];
      porCategoria[nome][1] += dia.registro.cat[nome][1];
    });
  });

  $("vazio-resumo").style.display = diasComRegistro === 0 ? "block" : "none";
  $("conteudo-resumo").style.display = diasComRegistro === 0 ? "none" : "block";
  if (diasComRegistro === 0) return;

  // Resumo geral
  const pctGeral = Math.round((feitasGeral / totalGeral) * 100);
  const geral = $("resumo-geral");
  geral.innerHTML = "";
  const grande = document.createElement("p");
  grande.className = "grande";
  grande.textContent = pctGeral + "%";
  const detalhe = document.createElement("p");
  detalhe.className = "detalhe";
  detalhe.textContent = feitasGeral + " de " + totalGeral + " tarefas feitas em " +
    diasComRegistro + (diasComRegistro === 1 ? " dia" : " dias");
  geral.appendChild(grande);
  geral.appendChild(detalhe);

  // Gráfico por dia
  const grafico = $("grafico-dias");
  grafico.innerHTML = "";
  grafico.classList.toggle("compacto", periodo > 7);

  dias.forEach(function (dia, indice) {
    const coluna = document.createElement("div");
    coluna.className = "coluna";
    if (dia.hoje) coluna.classList.add("hoje");

    const nomeDoDia = DIAS_CURTOS[dia.data.getDay()] + " " + dia.data.getDate();
    const reg = dia.registro;
    coluna.title = reg
      ? nomeDoDia + ": " + reg.feitas + " de " + reg.total + " feitas"
      : nomeDoDia + ": sem registro";

    const valor = document.createElement("span");
    valor.className = "valor";
    valor.textContent = reg && periodo <= 7 ? reg.feitas + "/" + reg.total : "";

    const area = document.createElement("div");
    area.className = "area";
    const barra = document.createElement("div");
    barra.className = "barra-dia";
    if (reg) {
      barra.style.height = Math.max(4, Math.round((reg.feitas / reg.total) * 100)) + "%";
    } else {
      barra.classList.add("sem-dado");
    }
    area.appendChild(barra);

    const rotulo = document.createElement("span");
    rotulo.className = "rotulo";
    if (periodo <= 7) {
      rotulo.textContent = DIAS_CURTOS[dia.data.getDay()];
    } else {
      // Em 30 dias, mostra o número do dia só de vez em quando
      rotulo.textContent = (dias.length - 1 - indice) % 5 === 0 ? String(dia.data.getDate()) : "";
    }

    coluna.appendChild(valor);
    coluna.appendChild(area);
    coluna.appendChild(rotulo);
    grafico.appendChild(coluna);
  });

  // Por categoria (a que tem mais tarefas aparece primeiro)
  const lista = $("lista-categorias");
  lista.innerHTML = "";
  Object.keys(porCategoria)
    .sort(function (a, b) { return porCategoria[b][0] - porCategoria[a][0]; })
    .forEach(function (nome) {
      lista.appendChild(criarLinhaCategoria(nome, porCategoria[nome][0], porCategoria[nome][1]));
    });
}

// =====================================================
//  TELA 3: EDITAR ROTINAS
// =====================================================

// Cria as 12 abinhas de mês (só uma vez)
function construirMeses() {
  const caixa = $("meses");
  MESES_CURTOS.forEach(function (nome, indice) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = nome;
    botao.setAttribute("aria-label", MESES[indice]);
    botao.addEventListener("click", function () {
      edicao.mes = indice;
      avisoBloco = "";
      desenharEditar();
    });
    caixa.appendChild(botao);
  });
}

function desenharEditar() {
  const lista = rotina(edicao.mes, edicao.tipo);

  // Passo 1: botões do tipo de dia
  document.querySelectorAll("#tipos button").forEach(function (botao) {
    botao.classList.toggle("ativa", botao.dataset.tipo === edicao.tipo);
  });

  // Passo 2: abinhas dos meses (com pontinho nos que já têm tarefas)
  document.querySelectorAll("#meses button").forEach(function (botao, indice) {
    botao.classList.toggle("ativa", indice === edicao.mes);
    botao.classList.toggle("tem", rotina(indice, edicao.tipo).length > 0);
  });
  const mesAtivo = document.querySelector("#meses button.ativa");
  if (mesAtivo && mesAtivo.scrollIntoView) {
    mesAtivo.scrollIntoView({ inline: "center", block: "nearest" });
  }

  // Passo 3: título, formulário e lista
  $("titulo-edicao").textContent = MESES[edicao.mes] + " · " + NOMES_TIPO[edicao.tipo];
  $("aviso-bloco").textContent = avisoBloco;
  $("aviso-bloco").hidden = avisoBloco === "";
  preencherSeletorCategoria($("categoria"), $("categoria").value);
  $("vazio-editar").style.display = lista.length === 0 ? "block" : "none";

  const ul = $("lista-editar");
  ul.innerHTML = "";
  ordenar(lista).forEach(function (tarefa) {
    const li = document.createElement("li");

    const hora = document.createElement("span");
    hora.className = "hora";
    hora.textContent = tarefa.hora || "";

    const coluna = document.createElement("div");
    coluna.className = "coluna-texto";

    const texto = document.createElement("span");
    texto.className = "texto";
    texto.textContent = tarefa.texto;

    // Dá para trocar a categoria de uma tarefa já criada
    const seletor = document.createElement("select");
    seletor.className = "cat-select";
    seletor.setAttribute("aria-label", "Categoria da tarefa");
    preencherSeletorCategoria(seletor, tarefa.categoria || "");
    seletor.addEventListener("change", function () {
      tarefa.categoria = seletor.value;
      salvar();
      desenharEditar();
    });

    coluna.appendChild(texto);
    coluna.appendChild(seletor);

    const apagar = document.createElement("button");
    apagar.type = "button";
    apagar.className = "apagar";
    apagar.textContent = "✕";
    apagar.setAttribute("aria-label", "Apagar tarefa");
    apagar.addEventListener("click", function () {
      estado.rotinas[edicao.mes + "-" + edicao.tipo] = lista.filter(function (t) {
        return t.id !== tarefa.id;
      });
      salvar();
      desenharEditar();
    });

    li.appendChild(hora);
    li.appendChild(coluna);
    li.appendChild(apagar);
    ul.appendChild(li);
  });

  // Caixa "Copiar de": só quando esta lista está vazia e outro mês tem tarefas
  const origens = [];
  for (let m = 0; m < 12; m++) {
    if (m !== edicao.mes && rotina(m, edicao.tipo).length > 0) origens.push(m);
  }
  $("copiar").style.display = lista.length === 0 && origens.length > 0 ? "flex" : "none";
  const seletorOrigem = $("origem");
  seletorOrigem.innerHTML = "";
  origens.forEach(function (m) {
    const opcao = document.createElement("option");
    opcao.value = String(m);
    opcao.textContent = MESES[m];
    seletorOrigem.appendChild(opcao);
  });

  desenharCategoriasDeEdicao();
}

// ---------- Blocos prontos ----------

// Soma minutos a um horário: somarMinutos("07:00", 35) devolve "07:35"
function somarMinutos(hora, extras) {
  let total = minutos(hora) + extras;
  if (total > 23 * 60 + 59) total = 23 * 60 + 59; // não passa da meia-noite
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return h + ":" + m;
}

// Cria os cartões dos blocos (só uma vez)
function construirBlocos() {
  const caixa = $("lista-blocos");

  BLOCOS.forEach(function (bloco) {
    const cartao = document.createElement("div");
    cartao.className = "bloco";

    const nome = document.createElement("h3");
    nome.className = "bloco-nome";
    nome.textContent = bloco.nome;

    const descricao = document.createElement("p");
    descricao.className = "bloco-descricao";
    descricao.textContent = bloco.descricao;

    // Prévia: mostra a que horas cada tarefa vai cair
    const previa = document.createElement("div");
    previa.className = "bloco-previa";

    const rodape = document.createElement("div");
    rodape.className = "bloco-rodape";

    const rotuloHora = document.createElement("label");
    rotuloHora.textContent = "Começar às";

    const campoHora = document.createElement("input");
    campoHora.type = "time";
    campoHora.value = bloco.inicio;
    campoHora.setAttribute("aria-label", "Horário de início de " + bloco.nome);

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao";
    botao.textContent = "Adicionar";

    function atualizarPrevia() {
      const inicio = campoHora.value || bloco.inicio;
      previa.innerHTML = "";
      bloco.passos.forEach(function (passo) {
        const linha = document.createElement("div");
        linha.className = "passo";
        const hora = document.createElement("span");
        hora.className = "passo-hora";
        hora.textContent = somarMinutos(inicio, passo.min);
        linha.appendChild(hora);
        linha.appendChild(document.createTextNode(passo.texto));
        previa.appendChild(linha);
      });
    }

    campoHora.addEventListener("input", atualizarPrevia);
    botao.addEventListener("click", function () {
      adicionarBloco(bloco, campoHora.value || bloco.inicio);
    });

    rodape.appendChild(rotuloHora);
    rodape.appendChild(campoHora);
    rodape.appendChild(botao);

    cartao.appendChild(nome);
    cartao.appendChild(descricao);
    cartao.appendChild(previa);
    cartao.appendChild(rodape);
    caixa.appendChild(cartao);

    atualizarPrevia();
  });
}

// Coloca as tarefas do bloco na lista aberta (mês + tipo de dia atuais)
function adicionarBloco(bloco, inicio) {
  const destino = rotina(edicao.mes, edicao.tipo);
  let novas = 0;

  bloco.passos.forEach(function (passo) {
    const hora = somarMinutos(inicio, passo.min);

    // Se a mesma tarefa no mesmo horário já existe, não repete
    const repetida = destino.some(function (t) {
      return t.texto === passo.texto && t.hora === hora;
    });
    if (repetida) return;

    // Cria a categoria do bloco se ela ainda não existir
    const existe = estado.categorias.some(function (c) { return c.nome === passo.categoria; });
    if (passo.categoria && !existe) criarCategoria(passo.categoria);

    destino.push({ id: novoId(), hora: hora, texto: passo.texto, categoria: passo.categoria || "" });
    novas++;
  });

  const onde = MESES[edicao.mes] + " · " + NOMES_TIPO[edicao.tipo];
  avisoBloco = novas === 0
    ? "\"" + bloco.nome + "\" já estava na lista de " + onde + "."
    : "\"" + bloco.nome + "\" adicionado a " + onde + ": " + novas +
      (novas === 1 ? " tarefa." : " tarefas.");

  salvar();
  desenharEditar();
}

// Lista das categorias, com botão para apagar
function desenharCategoriasDeEdicao() {
  const ul = $("lista-cats-edicao");
  ul.innerHTML = "";

  estado.categorias.forEach(function (c) {
    const li = document.createElement("li");
    li.className = "chip";

    const bolinha = document.createElement("span");
    bolinha.className = "bolinha";
    bolinha.style.background = c.cor;

    const nome = document.createElement("span");
    nome.textContent = c.nome;

    const apagar = document.createElement("button");
    apagar.type = "button";
    apagar.className = "chip-apagar";
    apagar.textContent = "✕";
    apagar.setAttribute("aria-label", "Apagar categoria " + c.nome);
    apagar.addEventListener("click", function () {
      apagarCategoria(c.nome);
      desenharEditar();
    });

    li.appendChild(bolinha);
    li.appendChild(nome);
    li.appendChild(apagar);
    ul.appendChild(li);
  });
}

// =====================================================
//  NAVEGAÇÃO ENTRE AS TELAS
// =====================================================

const TELAS = ["hoje", "resumo", "editar"];

function mostrarTela(nome) {
  TELAS.forEach(function (tela) {
    $("tela-" + tela).hidden = tela !== nome;
    $("aba-" + tela).classList.toggle("ativa", tela === nome);
  });

  if (nome === "hoje") desenharHoje();
  else if (nome === "resumo") desenharResumo();
  else desenharEditar();
}

TELAS.forEach(function (tela) {
  $("aba-" + tela).addEventListener("click", function () { mostrarTela(tela); });
});

// Botão "Montar agora": abre a edição já no mês e tipo de hoje
$("ir-editar").addEventListener("click", function () {
  edicao = { mes: new Date().getMonth(), tipo: tipoDeHoje() };
  mostrarTela("editar");
});

// Resumo: troca entre 7 e 30 dias
document.querySelectorAll("#periodos button").forEach(function (botao) {
  botao.addEventListener("click", function () {
    periodo = Number(botao.dataset.dias);
    desenharResumo();
  });
});

// Passo 1 da edição: troca entre dias de semana e fim de semana
document.querySelectorAll("#tipos button").forEach(function (botao) {
  botao.addEventListener("click", function () {
    edicao.tipo = botao.dataset.tipo;
    avisoBloco = "";
    desenharEditar();
  });
});

// Adicionar tarefa
$("form-tarefa").addEventListener("submit", function (evento) {
  evento.preventDefault();

  const texto = $("texto").value.trim();
  if (texto === "") return;

  avisoBloco = "";
  rotina(edicao.mes, edicao.tipo).push({
    id: novoId(),
    hora: $("hora").value,
    texto: texto,
    categoria: $("categoria").value
  });

  salvar();
  desenharEditar();
  $("texto").value = "";
  $("hora").value = "";
  $("texto").focus();
});

// Criar categoria
$("form-categoria").addEventListener("submit", function (evento) {
  evento.preventDefault();
  if (criarCategoria($("nova-categoria").value)) {
    $("nova-categoria").value = "";
    desenharEditar();
  }
});

// Copiar a rotina de outro mês (só funciona com a lista vazia, para não apagar nada)
$("btn-copiar").addEventListener("click", function () {
  const destino = rotina(edicao.mes, edicao.tipo);
  if (destino.length > 0) return;

  const origem = Number($("origem").value);
  rotina(origem, edicao.tipo).forEach(function (t) {
    destino.push({ id: novoId(), hora: t.hora, texto: t.texto, categoria: t.categoria || "" });
  });

  salvar();
  desenharEditar();
});

// =====================================================
//  COMEÇAR
// =====================================================

construirMeses();
construirBlocos();

// Primeira vez (ainda sem nenhuma rotina): abre direto na edição
mostrarTela(temAlgumaRotina() ? "hoje" : "editar");

// A cada minuto, atualiza os destaques conforme o relógio anda
setInterval(function () {
  if (!$("tela-hoje").hidden) desenharHoje();
}, 60000);
