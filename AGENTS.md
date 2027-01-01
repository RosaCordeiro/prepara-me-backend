# Prepara.me — Backend

## Autonomia do Codex no Prepara.me

Use o modo autônomo por padrão para pedidos de desenvolvimento. Mantenha consultas, diagnósticos e revisões em somente leitura. Aplique as pausas por fase do Cursor somente quando o usuário escolher entrega guiada ou Pro. No modo autônomo, aproveite os critérios técnicos dessas skills sem pedir confirmação a cada etapa. Respeite aprovações obrigatórias do projeto e as já concedidas.

Consulte a skill preparame-orchestrator em .agents/skills/preparame-orchestrator/SKILL.md do frontend. Conduza análise, contrato, implementação, revisão, testes e documentação no escopo pedido. Agrupe decisões de negócio pendentes com recomendação e consequência. Continue o trabalho independente. Não presuma autorização para publicar, abrir PRs, alterar o Linear, fazer merge ou executar operações destrutivas.

Prefira o servidor de desenvolvimento indicado pelo usuário quando acessível. Antes de executar, confirme host, usuário, clones, branches e isolamento do banco. Se a conexão falhar, avance com os recursos disponíveis e explicite a validação pendente.

## Fluxo integrado do Prepara.me no Codex

Trabalhe em português. O app tem dois repositórios independentes na organização RosaCordeiro. Abra a pasta pai com os clones irmãos quando disponíveis. Confira origem, branch base e alterações locais antes de editar. Se só houver acesso remoto, use o conector GitHub e explicite quais testes ficaram sem execução.

| Projeto | Base padrão | Responsabilidade |
| --- | --- | --- |
| [preparame-platform](https://github.com/RosaCordeiro/preparame-platform) | main | Vue 2, Quasar 1, rotas, telas, documentação de produto e especificações |
| [prepara-me-backend](https://github.com/RosaCordeiro/prepara-me-backend) | master | API TypeScript, TypeORM, autorização, persistência e testes Jest |

1. No workspace Linear preparame, equipe PreparaMe (PRE, id c0eac6e1-f09b-4a6d-a32c-d8e34ea76ea0), ao receber uma chave como PRE-123, consulte a issue no Linear, descrição, comentários, critérios de aceite, dependências e PRs vinculados. Se faltar acesso, use a especificação disponível e sinalize lacunas. Não invente estado, escopo ou critérios. Diferencie pedidos de análise de pedidos de implementação.
2. Consulte docs/README.md, docs/desenvolvimento/ e a especificação pertinente no frontend. Respeite as instruções de cada repositório. Verifique o código atual antes de implementar mesmo com status Backlog. Compare os PRs vinculados no Linear com o histórico dos dois repositórios por chave e assunto. Exemplo histórico da [PRE-8](https://linear.app/preparame/issue/PRE-8/adminusuario-canal-de-denuncias-denuncia-painel-e-detalhe) em [SPEC-004](https://github.com/RosaCordeiro/preparame-platform/blob/main/docs/especificacoes/SPEC-004-canal-denuncias.md) e [operação](https://github.com/RosaCordeiro/preparame-platform/blob/main/docs/entregas/pre-7-pre-8-denuncias/OPERACAO-canal-denuncias.md).
   O diretório pre-7-pre-8-denuncias é histórico. [PRE-7](https://linear.app/preparame/issue/PRE-7/admin-painel-de-gestao-de-conflitos-e-duvidas) trata de gestão de conflitos e dúvidas. Avalie os critérios separadamente.
3. Para demandas de interface, consulte no Lovable apenas o protótipo relevante. Compare com a tela atual e adapte aos componentes Vue/Quasar. Dados simulados não definem regras, permissões ou contratos. Não envie informações pessoais ou credenciais ao protótipo.

| Perfil | Projeto Lovable |
| --- | --- |
| Ex-colaborador | [Usuário](https://lovable.dev/projects/d4a60715-267c-4cc3-ab09-7d6b0d9c1408) |
| Empresa | [RH](https://lovable.dev/projects/c70e3781-c3ea-467e-afd1-99729cb95805) |
| Operação | [Admin](https://lovable.dev/projects/6c516224-dcc5-493f-a9c8-43f3018a2ecf) |
| Atendimento | [Especialista](https://lovable.dev/projects/8e19ee4b-a5bd-4cdd-89fe-34c3cba85fe0) |

4. Mapeie tela → chamada Axios → rota → regra de negócio → persistência. Verifique método, payload, resposta, erros, autorização por empresa e perfil e anonimato. Para alterações conjuntas, preserve compatibilidade durante o deploy ou registre a ordem de implantação.
5. Ao implementar, use o nome de branch sugerido pelo Linear quando disponível ou inclua a chave na branch de cada repo afetado. Preserve trabalho local. Para cada critério, associe teste, resultado e pendências. No front use npm test e npm run lint. Na API use Jest via npm test em ambiente de teste isolado. Valide o fluxo entre ambos quando possível.
6. Na entrega, identifique a issue, as mudanças por repo, testes executados e riscos. Quando autorizado a abrir PRs, inclua a chave nos títulos, cruze os links e informe dependências. Confira a automação GitHub–Linear antes de alterar status ou usar comandos de fechamento. Não declare conclusão com base em um único PR se o outro ainda for necessário.
