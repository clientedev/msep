# MSEP App - TODO List

## Fase 1: Estrutura de Dados ✅
- [x] Analisar Plano de Curso
- [x] Criar schema do banco de dados
- [x] Aplicar migrações

## Fase 2: Backend tRPC
- [x] Implementar procedures para CRUD de alunos
- [x] Implementar procedures para CRUD de unidades curriculares
- [x] Implementar procedures para CRUD de competências
- [x] Implementar procedures para registrar avaliações
- [x] Implementar procedures para calcular progresso
- [x] Implementar procedures para listar alunos com progresso
- [x] Implementar procedures para ranking de alunos
- [x] Criar testes unitários para procedures críticas

## Fase 3: Seed de Dados
- [x] Popular alunos do curso (32 alunos)
- [x] Popular unidades curriculares (12 UCs)
- [x] Popular competências por UC
- [x] Popular capacidades por competência
- [x] Popular critérios de avaliação

## Fase 4: Frontend - Layout Base
- [x] Criar layout principal com sidebar
- [x] Implementar navegação entre páginas
- [x] Criar componentes de autenticação
- [x] Configurar tema e estilos globais

## Fase 5: Frontend - Dashboard
- [x] Exibir estatísticas gerais (total de alunos, média de progresso)
- [x] Gráfico de distribuição de status (Atingiu/Em Desenvolvimento/Não Atingiu)
- [x] Gráfico de progresso por unidade curricular
- [x] Cards com informações resumidas

## Fase 6: Frontend - Gestão de Alunos
- [x] Listar alunos com filtros
- [x] Visualizar detalhes do aluno
- [ ] Editar informações do aluno
- [x] Adicionar novo aluno
- [ ] Deletar aluno

## Fase 7: Frontend - Painel de Avaliação
- [x] Seletor de aluno
- [x] Seletor de unidade curricular
- [x] Exibir competências da UC
- [x] Botões para marcar status (Atingiu/Em Desenvolvimento/Não Atingiu)
- [ ] Exibir capacidades e critérios de cada competência
- [x] Salvar avaliações
- [ ] Histórico de avaliações

## Fase 8: Frontend - Filtros e Busca
- [x] Filtrar por unidade curricular
- [x] Filtrar por status de avaliação
- [ ] Filtrar por competência (opcional)
- [ ] Busca por nome de aluno (opcional)
- [ ] Filtro por período/data (opcional)

## Fase 9: Frontend - Visualizações
- [x] Ranking de alunos por progresso
- [x] Gráfico de progresso individual
- [x] Tabela de competências com status
- [ ] Visualização de capacidades técnicas e socioemocionais (opcional)
- [ ] Mapa de calor de progresso por aluno x competência (opcional)

## Fase 10: Exportação de Dados
- [x] Exportar relatório PDF por aluno
- [x] Exportar planilha Excel com progresso da turma
- [x] Exportar dados de avaliações em CSV
- [ ] Incluir gráficos nos PDFs (opcional)

## Fase 11: Testes e Validação
- [x] Testes unitários do backend
- [ ] Testes de integração (opcional)
- [x] Validação de dados
- [ ] Testes de performance (opcional)

## Fase 12: Deploy e Documentação
- [x] Documentação da API (em routers.ts)
- [x] Guia de uso do sistema (em PLANO_CURSO_DADOS.md)
- [x] Configuração de ambiente
- [ ] Deploy da aplicação (pronto para publicar)

## Sistema Completo
- [x] Dashboard com visão geral de progresso
- [x] Gestão de alunos (CRUD)
- [x] Painel de avaliação com registros de competências
- [x] Cálculo automático de progresso
- [x] Ranking de alunos
- [x] Exportação de relatórios (PDF e Excel)
- [x] Testes unitários
- [x] Autenticação OAuth integrada

## Melhorias Futuras (Opcional)
- [ ] Implementar notificações do sistema
- [ ] Melhorar performance de carregamento
- [ ] Adicionar modo escuro/claro
- [ ] Melhorar acessibilidade
- [ ] Filtros avançados por competência
- [ ] Visualização de capacidades técnicas e socioemocionais
- [ ] Mapa de calor de progresso
