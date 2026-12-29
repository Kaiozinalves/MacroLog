create table public.perfis (
  usuario uuid primary key default auth.uid() references auth.users on delete cascade,
  nome text not null,
  objetivo text not null check (objetivo in ('cutting', 'bulking', 'manutencao'))
);

create table public.metas (
  usuario uuid not null default auth.uid() references auth.users on delete cascade,
  vigente_desde date not null,
  tipo_de_dia text not null default 'todos' check (tipo_de_dia in ('todos', 'treino', 'descanso')),
  proteina double precision not null check (proteina >= 0),
  carboidrato double precision not null check (carboidrato >= 0),
  gordura double precision not null check (gordura >= 0),
  primary key (usuario, vigente_desde, tipo_de_dia)
);

-- Dias da semana de 0 (segunda) a 6 (domingo).
create table public.rotinas (
  usuario uuid not null default auth.uid() references auth.users on delete cascade,
  vigente_desde date not null,
  treino smallint[] not null default '{}' check (treino <@ '{0,1,2,3,4,5,6}'::smallint[]),
  cardio smallint[] not null default '{}' check (cardio <@ '{0,1,2,3,4,5,6}'::smallint[]),
  primary key (usuario, vigente_desde)
);

create table public.atividades (
  usuario uuid not null default auth.uid() references auth.users on delete cascade,
  dia date not null,
  treino boolean not null default false,
  cardio boolean not null default false,
  primary key (usuario, dia)
);

-- Só os alimentos cadastrados pela pessoa. Os da TACO ficam no app.
create table public.alimentos (
  usuario uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  nome text not null,
  marca text,
  unidade text not null check (unidade in ('g', 'ml')),
  kcal double precision not null check (kcal >= 0),
  proteina double precision not null check (proteina >= 0),
  carboidrato double precision not null check (carboidrato >= 0),
  gordura double precision not null check (gordura >= 0),
  medida jsonb,
  arquivado boolean not null default false,
  primary key (usuario, id)
);

create table public.refeicoes (
  usuario uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data date not null,
  hora text not null check (hora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  tipo text not null check (tipo in ('cafe', 'almoco', 'lanche', 'janta', 'ceia')),
  primary key (usuario, id)
);
create index refeicoes_por_data on public.refeicoes (usuario, data desc, hora desc);

-- Os macros ficam gravados: corrigir um alimento não muda refeições antigas.
create table public.registros (
  usuario uuid not null default auth.uid(),
  refeicao text not null,
  id text not null,
  posicao integer not null,
  alimento text,
  nome text not null,
  quantidade double precision not null check (quantidade > 0),
  unidade text not null check (unidade in ('g', 'ml')),
  medida jsonb,
  em_medida boolean not null default false,
  kcal double precision not null,
  proteina double precision not null,
  carboidrato double precision not null,
  gordura double precision not null,
  origem text not null check (origem in ('manual', 'prato', 'rotulo')),
  estimado boolean not null default false,
  primary key (usuario, refeicao, id),
  foreign key (usuario, refeicao) references public.refeicoes (usuario, id) on delete cascade
);

do $$
declare tabela text;
begin
  foreach tabela in array array['perfis', 'metas', 'rotinas', 'atividades', 'alimentos', 'refeicoes', 'registros'] loop
    execute format('alter table public.%I enable row level security', tabela);
    execute format('create policy "cada um acessa só o que é seu" on public.%I for all to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()))', tabela);
    execute format('revoke all on public.%I from anon', tabela);
    execute format('grant select, insert, update, delete on public.%I to authenticated', tabela);
  end loop;
end $$;

-- Grava a refeição e os registros juntos: ou tudo, ou nada.
create function public.salvar_refeicao(refeicao_nova jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.refeicoes (id, data, hora, tipo)
  values (refeicao_nova->>'id', (refeicao_nova->>'data')::date, refeicao_nova->>'hora', refeicao_nova->>'tipo')
  on conflict (usuario, id) do update set data = excluded.data, hora = excluded.hora, tipo = excluded.tipo;

  delete from public.registros where usuario = auth.uid() and refeicao = refeicao_nova->>'id';

  insert into public.registros (refeicao, id, posicao, alimento, nome, quantidade, unidade, medida, em_medida, kcal, proteina, carboidrato, gordura, origem, estimado)
  select refeicao_nova->>'id', r->>'id', ordem, r->>'alimentoId', r->>'nome', (r->>'quantidade')::float8, r->>'unidade', r->'medida',
    coalesce((r->>'emMedida')::boolean, false),
    (r->'macros'->>'kcal')::float8, (r->'macros'->>'proteina')::float8, (r->'macros'->>'carboidrato')::float8, (r->'macros'->>'gordura')::float8,
    r->>'origem', coalesce((r->>'estimado')::boolean, false)
  from jsonb_array_elements(refeicao_nova->'registros') with ordinality as itens(r, ordem);
end $$;

revoke execute on function public.salvar_refeicao(jsonb) from public, anon;
grant execute on function public.salvar_refeicao(jsonb) to authenticated;
