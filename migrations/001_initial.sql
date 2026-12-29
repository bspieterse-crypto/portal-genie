create table family_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  emoji text not null default '👤',
  color text not null default '#6366f1',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table wall_posts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references family_members(id) on delete cascade,
  body text not null default '',
  created_at timestamptz not null default now()
);

create table wall_post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references wall_posts(id) on delete cascade,
  content_type text not null,
  data bytea not null,
  width int,
  height int,
  created_at timestamptz not null default now()
);

create table wall_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references wall_posts(id) on delete cascade,
  member_id uuid not null references family_members(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table wall_reactions (
  post_id uuid not null references wall_posts(id) on delete cascade,
  member_id uuid not null references family_members(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, member_id)
);

create table calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  location text,
  notes text,
  repeat_rule text,
  member_id uuid references family_members(id) on delete set null,
  member_ids uuid[] not null default '{}',
  created_by uuid references family_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create table lists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid references family_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create table list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references lists(id) on delete cascade,
  text text not null,
  checked boolean not null default false,
  sort_order int not null default 0,
  created_by uuid references family_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create table chores (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  assigned_member_id uuid references family_members(id) on delete set null,
  due_date date,
  done boolean not null default false,
  done_at timestamptz,
  created_by uuid references family_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create index wall_posts_created_at_idx on wall_posts (created_at desc);
create index calendar_events_starts_at_idx on calendar_events (starts_at);
create index list_items_list_sort_idx on list_items (list_id, checked, sort_order);
create index chores_due_idx on chores (done, due_date);