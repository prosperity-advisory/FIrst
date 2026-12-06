-- Prosperity Press articles: additive, isolated content collection.
-- Draft fields are never readable by anon. The public role receives access
-- only to a separately stored published snapshot.
begin;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  summary text not null,
  body_md text not null,
  seo_title text not null,
  seo_description text not null,
  author text not null,
  reviewer text not null,
  reviewed_at date not null,
  featured_image_url text,
  featured_image_alt text,
  is_published boolean not null default false,
  published_at timestamptz,
  published_content jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_published_snapshot_check
    check (not is_published or (published_at is not null and published_content is not null))
);

create index if not exists articles_published_date_idx
  on public.articles (published_at desc)
  where is_published = true;

alter table public.articles enable row level security;
alter table public.articles force row level security;

revoke all on public.articles from public, anon, authenticated;
grant select (slug, published_content, published_at, updated_at)
  on public.articles to anon;
grant select, insert, update on public.articles to authenticated;

create policy "Public can read published article snapshots"
  on public.articles for select to anon
  using (is_published = true and published_content is not null);

create policy "Prosperity Press admins can read all articles"
  on public.articles for select to authenticated
  using (public.is_prosperity_press_admin());

create policy "Prosperity Press admins can insert articles"
  on public.articles for insert to authenticated
  with check (public.is_prosperity_press_admin());

create policy "Prosperity Press admins can update articles"
  on public.articles for update to authenticated
  using (public.is_prosperity_press_admin())
  with check (public.is_prosperity_press_admin());

commit;
