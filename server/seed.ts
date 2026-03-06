import { drizzle } from "drizzle-orm/mysql2";
import {
  students,
  curriculumUnits,
  competencies,
  capabilities,
  evaluationCriteria,
} from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

const studentNames = [
  "RAISSA SILVA ANDRADE",
  "ISABELLA ARAUJO FERNANDES",
  "ANDERSON DIAS FRANCA JUNIOR",
  "FABIANA SANTOS AGUIAR SILVA",
  "SOPHIA ROMAN PAVLINS CENKYTE SOARES LOUREIRO NUNES PAIXÃO",
  "JÚLIA FERNANDES DE OLIVEIRA",
  "HUORD NASCIMENTO DE SOUZA",
  "LARISSA BRITO DE OLIVEIRA",
  "ALISON NINA ALARCON",
  "GUSTAVO ALVES DA SILVA",
  "AMIRA JAMAL BAZERBACHI",
  "JUNIFHER LOHAYNE FIRMINO CORTES",
  "KAUÃ BATISTA BARBOSA",
  "GISELE LAIZ NAVIA AYCA",
  "SAMUEL BORBOREMA CAMPOS",
  "RAISSA LANDES AGUIAR",
  "MATHEUS PINHEIRO DOS SANTOS",
  "LEONARDO PRADO FERREIRA",
  "LILIAN ELIANI ALANOCA QUISPE",
  "LEONARDO BOURY MIRANDA",
  "ANTHONNY DANIEL BARRETO DOS SANTOS",
  "CICERO CAETANO NERES RIBEIRO ELOIA",
  "THIAGO WILLYAM CALDERON PEREZ",
  "RENATO AUGUSTO RODRIGUES FILHO",
  "GIANLUCCA SOUZA LAUTON",
  "THIAGO HIROSHI",
  "SOPHIA CARVALHO",
  "HENDY JIAN MORALES RIVEIRA",
  "EVELYN HILARY SOUZA DA SILVA",
  "LENNON FONSECA",
  "MAURICIO ALEJANDRO APAZA MARTELA",
  "HUGO YONATHAN BALDERRAMA HILARION",
];

const curriculumUnitsData = [
  {
    code: "UC01",
    name: "Lógica de Programação e Algoritmos",
    module: "basic" as const,
    hours: 75,
    objective: "Proporcionar capacidades básicas e socioemocionais que permitem desenvolver algoritmos, por meio de lógica de programação e versionamento, para resolução de problemas.",
  },
  {
    code: "UC02",
    name: "Sistemas Operacionais",
    module: "basic" as const,
    hours: 90,
    objective: "Desenvolver capacidades básicas e socioemocionais necessárias à compreensão da estrutura, funcionamento, instalação, configuração e operação de sistemas operacionais.",
  },
  {
    code: "UC03",
    name: "Levantamento de Requisitos",
    module: "basic" as const,
    hours: 60,
    objective: "Desenvolver capacidades básicas e socioemocionais relativas ao levantamento, análise e proposição de soluções para atender as necessidades do cliente.",
  },
  {
    code: "UC04",
    name: "Arquitetura de Redes com IoT",
    module: "basic" as const,
    hours: 75,
    objective: "Desenvolver capacidades básicas e socioemocionais necessárias para utilizar serviços de redes locais e industriais.",
  },
  {
    code: "UC05",
    name: "Banco de Dados",
    module: "specific_i" as const,
    hours: 75,
    objective: "Desenvolver capacidades técnicas e socioemocionais relativas à criação da estrutura para armazenamento, manipulação e persistência de dados.",
  },
  {
    code: "UC06",
    name: "Linguagem de Marcação",
    module: "specific_i" as const,
    hours: 75,
    objective: "Desenvolver capacidades técnicas e socioemocionais que permitem a criação de páginas WEB por meio de linguagem de marcação e estilização.",
  },
  {
    code: "UC07",
    name: "Programação Back-End",
    module: "specific_i" as const,
    hours: 225,
    objective: "Desenvolver capacidades técnicas e socioemocionais que permitem desenvolver sistemas promovendo a interação de aplicação entre cliente e servidor.",
  },
  {
    code: "UC08",
    name: "Programação Front-End",
    module: "specific_i" as const,
    hours: 150,
    objective: "Desenvolver capacidades técnicas e socioemocionais que permitem desenvolver interfaces web, otimizando a interação com o usuário.",
  },
  {
    code: "UC09",
    name: "Programação para Dispositivos Móveis",
    module: "specific_i" as const,
    hours: 120,
    objective: "Desenvolver capacidades técnicas e socioemocionais que permitem criar aplicativos para dispositivos móveis.",
  },
  {
    code: "UC10",
    name: "Internet das Coisas",
    module: "specific_i" as const,
    hours: 75,
    objective: "Desenvolver capacidades técnicas e socioemocionais necessárias à implementação de soluções com tecnologias de IoT.",
  },
  {
    code: "UC11",
    name: "Teste de Software",
    module: "specific_ii" as const,
    hours: 45,
    objective: "Desenvolver capacidades técnicas e socioemocionais que permitem aplicar testes para assegurar o atendimento dos requisitos.",
  },
  {
    code: "UC12",
    name: "Projetos de Software",
    module: "specific_ii" as const,
    hours: 135,
    objective: "Desenvolver capacidades técnicas e socioemocionais para a elaboração de soluções em software.",
  },
];

const competenciesData: Record<string, Array<{ description: string; type: "technical" | "socioemotional" }>> = {
  UC01: [
    { description: "Identificar a sequência lógica de passos em um algoritmo", type: "technical" },
    { description: "Utilizar tomada de decisão para elaboração do algoritmo", type: "technical" },
    { description: "Criar estruturas de repetição para executar um conjunto de instruções várias vezes", type: "technical" },
    { description: "Representar algoritmos por meio de fluxogramas", type: "technical" },
    { description: "Utilizar variáveis para armazenar valores durante a execução", type: "technical" },
    { description: "Demonstrar autogestão", type: "socioemotional" },
    { description: "Demonstrar pensamento analítico", type: "socioemotional" },
  ],
  UC02: [
    { description: "Identificar as características técnicas dos sistemas de arquivo", type: "technical" },
    { description: "Instalar sistemas operacionais em máquinas virtuais", type: "technical" },
    { description: "Operar sistemas operacionais por meio de linha de comando e interface gráfica", type: "technical" },
    { description: "Configurar sistemas operacionais", type: "technical" },
    { description: "Demonstrar autogestão", type: "socioemotional" },
  ],
  UC03: [
    { description: "Aplicar técnicas para levantamento de necessidades do cliente", type: "technical" },
    { description: "Registrar requisitos funcionais e não funcionais", type: "technical" },
    { description: "Identificar práticas ágeis de acordo com as características do projeto", type: "technical" },
    { description: "Aplicar processos Design Thinking", type: "technical" },
    { description: "Demonstrar pensamento analítico", type: "socioemotional" },
  ],
  UC04: [
    { description: "Identificar as topologias empregadas nas redes de computadores", type: "technical" },
    { description: "Identificar modelos e protocolo TCP/IP de rede", type: "technical" },
    { description: "Utilizar ativos e passivos que compõem uma rede", type: "technical" },
    { description: "Aplicar arquitetura de hardware em IoT", type: "technical" },
    { description: "Demonstrar autonomia", type: "socioemotional" },
  ],
  UC05: [
    { description: "Identificar as características de banco de dados relacionais e não-relacionais", type: "technical" },
    { description: "Configurar o ambiente para utilização de banco de dados relacional", type: "technical" },
    { description: "Utilizar tipos de dados para definição dos atributos", type: "technical" },
    { description: "Elaborar diagramas de modelagem do banco de dados", type: "technical" },
    { description: "Utilizar relacionamentos entre as tabelas", type: "technical" },
    { description: "Demonstrar inteligência emocional", type: "socioemotional" },
  ],
  UC06: [
    { description: "Identificar as características e tipos de linguagem de marcação", type: "technical" },
    { description: "Desenhar leiautes de tela para ambientes web", type: "technical" },
    { description: "Utilizar linguagem de marcação para desenvolvimento de páginas web", type: "technical" },
    { description: "Codificar leiautes de página web", type: "technical" },
    { description: "Aplicar técnicas de estilização de páginas web", type: "technical" },
    { description: "Demonstrar autogestão", type: "socioemotional" },
  ],
  UC07: [
    { description: "Utilizar o paradigma da programação orientada a objetos", type: "technical" },
    { description: "Elaborar diagramas de classe", type: "technical" },
    { description: "Aplicar técnicas de código limpo (clean code)", type: "technical" },
    { description: "Identificar as características de programação back-end em ambiente web", type: "technical" },
    { description: "Utilizar interações com base de dados", type: "technical" },
    { description: "Desenvolver API (web services)", type: "technical" },
    { description: "Demonstrar pensamento analítico", type: "socioemotional" },
  ],
  UC08: [
    { description: "Utilizar semântica de linguagem de marcação conforme normas", type: "technical" },
    { description: "Elaborar formulários de página web", type: "technical" },
    { description: "Adequar a interface web para diferentes dispositivos de acesso", type: "technical" },
    { description: "Desenvolver interfaces web interativas com linguagem de programação", type: "technical" },
    { description: "Desenvolver interfaces web utilizando frameworks", type: "technical" },
    { description: "Demonstrar criatividade", type: "socioemotional" },
  ],
  UC09: [
    { description: "Identificar as características de programação de dispositivos móveis", type: "technical" },
    { description: "Preparar o ambiente necessário ao desenvolvimento mobile", type: "technical" },
    { description: "Projetar interfaces para dispositivos móveis", type: "technical" },
    { description: "Persistir dados em dispositivos móveis", type: "technical" },
    { description: "Realizar a integração de dispositivos móveis aos serviços web", type: "technical" },
    { description: "Demonstrar autonomia", type: "socioemotional" },
  ],
  UC10: [
    { description: "Identificar as diferenças entre as aplicações do IoT e IIoT", type: "technical" },
    { description: "Identificar os tipos de hardwares e soluções disponíveis", type: "technical" },
    { description: "Configurar ambientes de desenvolvimento", type: "technical" },
    { description: "Implementar protocolos de comunicação", type: "technical" },
    { description: "Integrar a automação em plataforma na nuvem", type: "technical" },
    { description: "Demonstrar inteligência emocional", type: "socioemotional" },
  ],
  UC11: [
    { description: "Definir as técnicas de testes a serem utilizadas", type: "technical" },
    { description: "Elaborar cenários de testes", type: "technical" },
    { description: "Configurar o ambiente de teste", type: "technical" },
    { description: "Executar os testes de acordo com o cenário", type: "technical" },
    { description: "Elaborar relatório dos resultados da validação", type: "technical" },
    { description: "Demonstrar pensamento analítico", type: "socioemotional" },
  ],
  UC12: [
    { description: "Definir a sequência das atividades para desenvolvimento", type: "technical" },
    { description: "Projetar os componentes do sistema", type: "technical" },
    { description: "Definir os recursos humanos e materiais", type: "technical" },
    { description: "Elaborar cronograma das etapas sequenciadas", type: "technical" },
    { description: "Implementar as funcionalidades de acordo com os requisitos", type: "technical" },
    { description: "Trabalhar em equipe", type: "socioemotional" },
    { description: "Demonstrar criatividade e inovação", type: "socioemotional" },
  ],
};

export async function seed() {
  console.log("🌱 Iniciando seed de dados...");

  try {
    // Seed students
    console.log("📚 Inserindo alunos...");
    for (const name of studentNames) {
      await db.insert(students).values({
        name,
        status: "active",
      });
    }
    console.log(`✅ ${studentNames.length} alunos inseridos`);

    // Seed curriculum units and competencies
    console.log("📖 Inserindo unidades curriculares e competências...");
    for (const ucData of curriculumUnitsData) {
      const result = await db.insert(curriculumUnits).values(ucData);
      const unitId = result[0].insertId as number;

      const comps = competenciesData[ucData.code] || [];
      for (let i = 0; i < comps.length; i++) {
        const comp = comps[i];
        const compResult = await db.insert(competencies).values({
          curriculumUnitId: unitId,
          code: `${ucData.code}-C${i + 1}`,
          description: comp.description,
          type: comp.type,
          order: i + 1,
        });
        
        const compId = compResult[0].insertId as number;
        
        await db.insert(capabilities).values({
          competencyId: compId,
          description: `Capacidade associada a: ${comp.description}`,
          order: 1,
        });

        await db.insert(evaluationCriteria).values({
          competencyId: compId,
          description: `Critério: Demonstrar ${comp.description.toLowerCase()}`,
          type: "criterion",
          order: 1,
        });

        await db.insert(evaluationCriteria).values({
          competencyId: compId,
          description: `Evidência: Realizar atividade prática sobre ${comp.description.toLowerCase()}`,
          type: "evidence",
          order: 2,
        });
      }
    }
    console.log(`✅ ${curriculumUnitsData.length} unidades curriculares com competências inseridas`);

    console.log("✨ Seed concluído com sucesso!");
  } catch (error) {
    console.error("❌ Erro durante seed:", error);
    throw error;
  }
}

// Run seed if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed().catch(console.error);
}
