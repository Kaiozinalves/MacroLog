# MacroLog

App para registrar refeições e acompanhar os macros do dia: proteína, carboidrato, gordura e calorias.

Projeto feito em uma aula do curso de vibe coding da Azimov Academy.

## O que ele faz

- Registra refeições por gramas ou por unidade e calcula os macros
- Compara o que foi consumido com a meta do dia
- Marca treino e cardio
- Mostra o histórico da semana e a aderência à dieta
- Tem tema claro e escuro e pode ser adicionado à tela de início do celular

## Tecnologias

React, TypeScript, Vite e Supabase (login e banco de dados).

## Como rodar

```bash
npm install
npm run dev
```

Sem configuração, o app roda em modo de demonstração e guarda os dados só no navegador.

Para usar o Supabase, aplique o SQL de `supabase/migrations` no seu projeto e crie um arquivo `.env.local`:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_CHAVE_PUBLICA=
```

Para rodar os testes:

```bash
npm test
```
