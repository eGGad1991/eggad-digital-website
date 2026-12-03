-- Mila productivity GTD system
create table if not exists public.productivity_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  description text not null default '',
  color text not null default 'violet',
  status text not null default 'active' check (status in ('active','on_hold','done','archived')),
  sort_order integer not null default 100,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.productivity_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.productivity_projects(id) on delete set null,
  parent_task_id uuid references public.productivity_tasks(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 240),
  description text not null default '',
  waiting_for text not null default '',
  bucket text not null default 'next_action' check (bucket in ('next_action','waiting_for','someday','calendar')),
  status text not null default 'todo' check (status in ('todo','in_progress','done','cancelled')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  context text not null default '',
  energy text not null default 'medium' check (energy in ('low','medium','high')),
  estimate_minutes integer check (estimate_minutes is null or estimate_minutes between 1 and 1440),
  scheduled_for timestamptz,
  due_at timestamptz,
  remind_at timestamptz,
  reminder_sent_at timestamptz,
  completed_at timestamptz,
  sort_order integer not null default 100,
  source text not null default 'manual' check (source in ('manual','chatgpt','import')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists productivity_tasks_due_idx on public.productivity_tasks (due_at) where status in ('todo','in_progress');
create index if not exists productivity_tasks_scheduled_idx on public.productivity_tasks (scheduled_for) where status in ('todo','in_progress');
create index if not exists productivity_tasks_project_idx on public.productivity_tasks (project_id);
create index if not exists productivity_tasks_parent_idx on public.productivity_tasks (parent_task_id);
create index if not exists productivity_tasks_bucket_status_idx on public.productivity_tasks (bucket, status);
alter table public.productivity_projects enable row level security;
alter table public.productivity_tasks enable row level security;
create policy "Admins manage productivity projects" on public.productivity_projects for all to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Admins manage productivity tasks" on public.productivity_tasks for all to authenticated using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
revoke all privileges on table public.productivity_projects from anon, public;
revoke all privileges on table public.productivity_tasks from anon, public;
grant select, insert, update, delete on public.productivity_projects to authenticated;
grant select, insert, update, delete on public.productivity_tasks to authenticated;
