-- Remove o limite diário de gerações com IA (antes: 5 por dia e 3 minutos entre tentativas).
-- Continua exigindo login e continua contando as tentativas de cada conta, só não bloqueia mais.
-- O teto de gasto fica na conta da OpenAI (Settings → Limits).
begin;
create or replace function public.bartz_reserve_generation() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
 if auth.uid() is null then return false; end if;
 insert into public.bartz_generation_limits as existing(owner_id,usage_day,attempts,last_attempt)
 values(auth.uid(),(now() at time zone 'UTC')::date,1,now())
 on conflict(owner_id) do update set
 usage_day=excluded.usage_day,
 attempts=case when existing.usage_day=excluded.usage_day then existing.attempts+1 else 1 end,
 last_attempt=now();
 return true;
end;
$$;
revoke all on function public.bartz_reserve_generation() from public,anon;
grant execute on function public.bartz_reserve_generation() to authenticated;
commit;
