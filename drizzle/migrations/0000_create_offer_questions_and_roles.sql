create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.offer_questions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  pergunta text not null check (char_length(pergunta) between 3 and 1200),
  ofertas jsonb not null,
  resumo text not null,
  diferencas jsonb not null default '[]'::jsonb,
  confirmar jsonb not null default '[]'::jsonb
);
grant select, delete on public.offer_questions to authenticated;
grant all on public.offer_questions to service_role;
alter table public.offer_questions enable row level security;
create policy "Admins read questions" on public.offer_questions for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete questions" on public.offer_questions for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create index offer_questions_created_at_idx on public.offer_questions (created_at desc);