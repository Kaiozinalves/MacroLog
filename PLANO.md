# Plano de implementação: app de macros

Situação: fases 1 a 4 construídas. Fase 6 (banco e login) em andamento, com o Supabase; a leitura de fotos por IA fica para depois e a versão real não mostra as opções de foto.

## 1. Objetivo

Um app web para celular em que a pessoa registra o que comeu, manualmente ou por foto, e vê quanto falta para a meta de macros do dia. Uso pessoal e poucos usuários, cada um com seus próprios dados.

O trabalho tem duas etapas:

- **Etapa A, mock:** o app completo, com todas as telas, rodando sem custo e sem conta em nenhum serviço.
- **Etapa B, versão real:** as mesmas telas, com banco, login e IA de verdade. Só começa depois que você aprovar o mock.

## 2. Regra principal: o mock usa as telas reais

Não haverá telas de mock. As telas são escritas uma vez e não sabem se os dados são simulados. O que muda entre as etapas são três serviços:

| Serviço | Etapa A (mock) | Etapa B (real) |
|---|---|---|
| Dados | Banco do próprio navegador (IndexedDB) | Postgres |
| Login | Contas só deste navegador, cada uma com seus dados. A senha não é guardada nem conferida | Autenticação real |
| Leitura de foto | Resposta de exemplo, com espera parecida com a real | Modelo de IA |

Consequências:

- Nenhuma tela mostra "simulado", "demo" ou botões de teste. Isso substitui o aviso que eu tinha proposto nas perguntas 24 e 26.
- Os controles de teste ficam em um endereço separado, `/dev`, sem link no app: carregar uma semana de exemplo, apagar tudo e escolher o resultado da próxima foto (sucesso, alimento não reconhecido, falha, limite diário atingido). Esse endereço não existe na versão real.
- As telas de espera, erro e lista vazia são feitas já no mock.

**Limite do mock:** a resposta da foto não tem relação com a imagem enviada. Ele valida o fluxo, não a precisão da IA. Os dados ficam em um só aparelho e somem se o navegador for limpo.

## 3. Telas

1. **Entrar, criar conta e recuperar senha.** E-mail e senha.
2. **Onboarding.** Nome e objetivo (cutting, bulking, manutenção); metas de proteína, carboidrato e gordura em gramas, com as calorias calculadas na hora; dias de treino e de cardio.
3. **Diário.** Tela inicial.
   - Quanto falta de calorias, em destaque, e de cada macro. Acima da meta, mostra "12 g acima".
   - Caixas de treino e cardio.
   - Refeições do dia, com itens e subtotais.
   - Navegação para dias anteriores, que também podem ser editados.
   - Ação principal: adicionar refeição.
4. **Registrar refeição.** Tipo (café da manhã, almoço, lanche, janta ou ceia), sugerido pelo horário e editável. O mesmo tipo pode se repetir no dia. Três formas de adicionar itens:
   - **Buscar alimento:** escolhe, digita os gramas e vê os macros na hora. Os usados recentemente aparecem primeiro.
   - **Foto do prato:** lista de alimentos com gramas estimados, para corrigir, remover ou acrescentar antes de salvar.
   - **Foto do rótulo:** leitura dos valores, conferência e quantidade consumida. O produto fica salvo nos seus alimentos.
5. **Cadastrar alimento à mão.** Alternativa à foto do rótulo.
6. **Histórico.**
   - Dia: consumido e meta.
   - Semana, de segunda a domingo: barras por dia com a linha da meta, médias e treinos e cardios feitos e planejados. A média considera só os dias com registro.
   - Gráfico com os três macros juntos, em % da meta de cada um, ou uma medida por vez.
   - Aderência: média de quanto proteína, carboidrato e gordura chegaram perto da meta. Faltar ou passar desconta igual, mas proteína acima da meta não desconta. Na semana, não conta hoje nem dias sem registro.
7. **Configurações.** Perfil, metas, dias de treino e cardio, meus alimentos e sair.

## 4. Regras de cálculo

- Alimentos contáveis também aceitam unidade, fatia, colher, scoop ou pote. O peso de cada medida vem da tabela do IBGE (POF 2008-2009) ou é informado no cadastro. O registro guarda sempre os gramas.
- Os alimentos guardam valores por 100 g, já preparados. Item = valor por 100 g × gramas ÷ 100. Líquidos usam ml da mesma forma.
- Rótulos trazem valores por porção. O app converte para 100 g usando o tamanho da porção.
- Refeição = soma dos itens. Dia = soma das refeições. Os totais são calculados, nunca gravados, e o arredondamento acontece só na exibição.
- Calorias da meta = proteína × 4 + carboidrato × 4 + gordura × 9. Nos alimentos valem as calorias da TACO ou do rótulo.
- Na foto do prato, a IA informa alimento e gramas, e os macros vêm da TACO. Sem correspondência, usa-se a estimativa da IA e o item recebe a marca "valores estimados". Essa marca também existe na versão real.
- Os macros do item são gravados ao salvar. Corrigir um alimento não altera refeições antigas.
- Uma nova meta vale a partir do dia da mudança. Dias anteriores usam a meta que valia na época.
- O dia vira à meia-noite no fuso do usuário.

## 5. Dados

| Tabela | Campos principais |
|---|---|
| `perfil` | usuário, nome, objetivo, fuso |
| `meta` | usuário, proteína, carboidrato, gordura, vigente desde, tipo de dia (todos, treino ou descanso) |
| `plano_semanal` | usuário, dias de treino, dias de cardio, vigente desde |
| `alimento` | dono (vazio = TACO), nome, marca, unidade (g ou ml), kcal e macros por 100, origem, arquivado |
| `refeicao` | usuário, data, hora, tipo |
| `registro` | refeição, alimento (opcional), nome, quantidade, kcal e macros gravados, origem (manual, prato ou rótulo), estimado, foto (opcional) |
| `foto` | usuário, arquivo; pode servir a vários registros |
| `atividade_dia` | usuário, data, treino feito, cardio feito |
| `uso_ia` | usuário, data, quantidade de fotos, para o limite de 20 por dia |

Itens que faltavam na sua lista: histórico de metas, catálogo de alimentos, plano semanal com data de início (para mudar seus dias de treino sem alterar semanas passadas) e controle de uso da IA.

O campo "tipo de dia" já prepara a redução de carboidrato em dia sem treino. A tela mostra só uma meta por enquanto.

Fotos de prato são comprimidas e guardadas. Fotos de rótulo são descartadas depois da conferência.

## 6. Tecnologia

- React, TypeScript e Vite, instalável como PWA.
- Dexie para o banco do navegador, na etapa A.
- CSS próprio com variáveis de cor, tamanho e espaço, sem kit de componentes pronto.
- Vitest para cálculos e regras. Playwright para os fluxos principais em tela de celular.

```
src/
  dominio/      cálculos e regras, sem React
  servicos/     contratos de dados, login e foto
    mock/       implementações da etapa A
    real/       implementações da etapa B
  telas/        uma pasta por tela
  componentes/  peças usadas em mais de uma tela
  estilos/      variáveis e base
  dev/          painel de teste, fora da versão real
```

As telas só importam os contratos de `servicos/`, e um único arquivo escolhe entre `mock` e `real`.

### Neo Stitch

Recomendo não usar agora. Ele cria telas a partir de imagens geradas no OpenRouter, que é pago (cerca de US$ 0,13 a 0,15 por imagem, segundo o `specs.md`), e a documentação dele diz que não implementa produto. O código fica nesta pasta, `Macros`. Se a direção visual não agradar, ele é um bom lugar para explorar alternativas.

## 7. Design

Números grandes e uma cor fixa por macro. Temas claro e escuro, com a paleta escolhida por você em 28/12/2026 (fundo creme ou grafite, azul-acinzentado como cor principal); os valores estão em `src/estilos/base.css`. Proteína azul, carboidrato ocre, gordura roxo, distinguíveis com daltonismo. O tema é escolhido em Ajustes e fica salvo em cada aparelho.

Fora do projeto:

- degradês, brilhos e sombras em tudo. O vidro (Liquid Glass, pedido depois) fica só no que flutua sobre o conteúdo: barra de navegação, botões do topo, folhas, avisos e rodapé da refeição. O fundo é cinza-claro com grupos brancos, porque vidro sobre branco puro não aparece;
- cada informação dentro de um cartão arredondado igual aos outros;
- fundo creme com serifa e terracota, ou preto com verde neon;
- rótulos em maiúsculas espaçadas, emojis como ícones, etiquetas coloridas decorativas;
- ilustrações genéricas e animações de entrada em todos os blocos;
- frases motivacionais ou textos que explicam a própria interface.

No código: sem comentários que repetem o que a linha faz, abstrações para um único uso, componentes não usados ou dependências para tarefas simples.

Requisitos: contraste AA, áreas de toque de 44 px, uso com uma mão, teclado numérico nos campos de quantidade, vírgula decimal aceita e respeito à opção de reduzir movimento.

Skills: `frontend-design` para a direção visual e `ux-audit` (VectorLab) para a revisão, ambas já instaladas. A `apple-design`, de Emil Kowalski, entra para gestos e movimento se você aprovar a instalação.

## 8. Fases

### Etapa A: mock

**Fase 1. Direção visual**
- Estrutura do projeto, cores, tipografia e espaçamento.
- Diário e revisão da foto do prato, as duas telas mais importantes, com dados fixos.
- Pronto quando: você vê as duas no celular e aprova o visual. **Paro aqui para sua aprovação.**

**Fase 2. Regras e dados**
- Cálculos, contratos dos serviços e versões mock.
- 58 alimentos comuns, com valores extraídos da TACO 4ª edição (NEPA/Unicamp, 2011).
- Pronto quando: os testes cobrem soma, porção de rótulo, troca de meta no meio da semana e virada do dia.

**Fase 3. Registro de refeições**
- Busca, cadastro próprio, foto do prato e foto do rótulo, incluindo espera e erros.
- Diário ligado aos dados, com edição, exclusão com opção de desfazer e dias anteriores.
- Pronto quando: um alimento recente é registrado em poucos toques e tudo continua lá ao reabrir o app.

**Fase 4. Demais telas**
- Login, onboarding, histórico e configurações.
- Painel `/dev`.
- Pronto quando: dá para ir da criação da conta ao gráfico da semana sem ajuda.

**Fase 5. Revisão**
- Auditoria de design, acessibilidade, telas de 375 a 1280 px e testes dos fluxos.
- Pronto quando: você usa o mock por alguns dias e lista os ajustes. **Paro aqui para sua aprovação.**

### Etapa B: versão real

**Fase 6. Banco e login.** Supabase, plano grátis. Cada usuário acessa só os próprios dados, com teste que prova isso. As tabelas estão em `supabase/migrations`.
- O app usa o Supabase quando existe `.env.local` (modelo em `.env.example`); sem ele, usa o banco do navegador.
- No primeiro acesso, o app oferece copiar para a conta o que estava no navegador. Nada é apagado do aparelho. Uma cópia de 28/12/2026 está em `backup/`.
- Projeto `macros` criado em São Paulo, com as tabelas aplicadas. O fluxo foi testado nele com contas fictícias, já apagadas.
- Os dados de 23 e 28/12/2026 já estão na conta real.
- Falta: incluir a TACO completa.

**Fase 7. IA.** Primeiro as opções com cota grátis, comparadas com fotos suas de pratos pesados na balança. A chave fica no servidor, nunca no navegador. Escolha do provedor com você, antes de qualquer gasto.

**Fase 8. Publicação.** Sem App Store e sem custo: o app fica no Cloudflare Pages (plano grátis) e entra no iPhone por "Adicionar à Tela de Início". Vem antes da fase 7.
- Pronto: ícone, nome, tela cheia, bloqueio de buscadores e atualização dos dados ao voltar para o app.
- Publicado em https://macrolog-17v.pages.dev, com o nome MacroLog. Para atualizar: `npm run publicar`.
- Falta: trocar o endereço dos links de e-mail no Supabase, bloquear novas contas, testar no iPhone e definir a cópia de segurança dos dados.

### Depois

1. Seu cálculo de metas.
2. Meta diferente em dia sem treino, com menos carboidrato.
3. Refeições salvas, para repetir combinações frequentes.
4. Peso corporal, visão mensal, login com Google e código de barras.

## 9. Riscos

| Risco | Como lidar |
|---|---|
| A IA erra o peso do prato | Revisão obrigatória antes de salvar e teste com pratos pesados na fase 7 |
| Registrar dá trabalho e o uso é abandonado | Alimentos recentes primeiro; avaliar isso no uso da fase 5 |
| Alimento ausente entre os 58 do mock | Cadastro próprio já funciona; a TACO completa vem na fase 6 |
| Dados do mock se perdem | Não usar o mock como registro definitivo |
