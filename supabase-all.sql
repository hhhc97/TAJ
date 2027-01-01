-- تاج شمس بغداد: شغّل الملف كاملاً في SQL Editor (آمن للتشغيل أكثر من مرة)
create table if not exists profiles(id uuid primary key references auth.users on delete cascade, name text, role text not null default 'rep' check (role in ('admin','rep')));
create table if not exists customers(a text primary key, n text not null);
alter table customers add column if not exists rep text; -- حساب المندوب صاحب العميل
create table if not exists products(n text primary key, b text, f text, k text);
create table if not exists orders(id text primary key, rep uuid not null default auth.uid() references auth.users, data jsonb not null, deleted boolean not null default false, updated_at timestamptz not null default now());

-- صلاحيات Data API (بدونها يظهر خطأ permission denied)
grant usage on schema public to authenticated;
grant select on profiles to authenticated;
grant select, insert, update, delete on customers, products to authenticated;
grant select, insert, update on orders to authenticated;
revoke all on profiles, customers, products, orders from anon;

alter table profiles enable row level security;
alter table customers enable row level security;
alter table products enable row level security;
alter table orders enable row level security;

create or replace function is_admin() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create or replace function is_member() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from profiles where id=auth.uid()) $$;
grant execute on function is_admin(), is_member() to authenticated;

drop policy if exists p_sel on profiles;
create policy p_sel on profiles for select to authenticated using (id=auth.uid() or is_admin());
drop policy if exists c_sel on customers;
create policy c_sel on customers for select to authenticated using (is_admin() or (is_member() and rep = auth.jwt()->>'email'));
drop policy if exists c_adm on customers;
create policy c_adm on customers for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists g_sel on products;
create policy g_sel on products for select to authenticated using (is_member());
drop policy if exists g_adm on products;
create policy g_adm on products for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists o_sel on orders;
create policy o_sel on orders for select to authenticated using (is_member() and (rep=auth.uid() or is_admin()));
drop policy if exists o_ins on orders;
create policy o_ins on orders for insert to authenticated with check (is_member() and (rep=auth.uid() or is_admin()));
drop policy if exists o_upd on orders;
create policy o_upd on orders for update to authenticated using (is_member() and (rep=auth.uid() or is_admin())) with check (rep=auth.uid() or is_admin());

-- النسخ الاحتياطي التلقائي (للمدير فقط)
create table if not exists backups(id text primary key, data jsonb not null, updated_at timestamptz not null default now());
grant select, insert, update, delete on backups to authenticated;
revoke all on backups from anon;
alter table backups enable row level security;
drop policy if exists b_adm on backups;
create policy b_adm on backups for all to authenticated using (is_admin()) with check (is_admin());

-- حالة الفاتورة وأسماء المندوبين
alter table orders add column if not exists status text not null default 'new';
create table if not exists rep_info(email text primary key, n text not null, p text);
grant select, insert, update, delete on rep_info to authenticated;
revoke all on rep_info from anon;
alter table rep_info enable row level security;
drop policy if exists ri_sel on rep_info;
create policy ri_sel on rep_info for select to authenticated using (is_admin() or email = auth.jwt()->>'email');
drop policy if exists ri_adm on rep_info;
create policy ri_adm on rep_info for all to authenticated using (is_admin()) with check (is_admin());
create or replace function guard_status() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then
    if tg_op='INSERT' then new.status := 'new';
    else
      new.status := old.status;
      if old.status <> 'new' then new.data := old.data; new.deleted := old.deleted; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists orders_status on orders;
create trigger orders_status before insert or update on orders for each row execute function guard_status();

-- قفل الفاتورة: المندوب لا يعدل أو يحذف فاتورة قيد التجهيز أو جُهزت
-- الأسعار وسعر الصرف
create table if not exists prices(n text primary key, price numeric not null default 0);
create table if not exists settings(k text primary key, v text);
grant select, insert, update, delete on prices to authenticated;
revoke all on prices from anon;
alter table prices enable row level security;
drop policy if exists pr_sel on prices;
create policy pr_sel on prices for select to authenticated using (is_member());
drop policy if exists pr_adm on prices;
create policy pr_adm on prices for all to authenticated using (is_admin()) with check (is_admin());
grant select, insert, update, delete on settings to authenticated;
revoke all on settings from anon;
alter table settings enable row level security;
drop policy if exists st_sel on settings;
create policy st_sel on settings for select to authenticated using (is_member());
drop policy if exists st_adm on settings;
create policy st_adm on settings for all to authenticated using (is_admin()) with check (is_admin());

-- إذا أضاف المدير فاتورة باسم مندوب تُسجَّل للمندوب
create or replace function set_order_rep() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if is_admin() then new.rep := coalesce((select id from auth.users where email='rep'||substr(new.data->>'pf',2)||'@ts.app'), new.rep); end if;
  return new;
end $$;
drop trigger if exists orders_rep on orders;
create trigger orders_rep before insert on orders for each row execute function set_order_rep();

-- ربط المستخدمين (شغّل الملف مرة ثانية بعد إضافة أي مندوب جديد)
insert into profiles(id,name,role)
select id,
  case when email='admin@ts.app' then 'المدير' else 'مندوب '||substring(email from '^rep([0-9]+)@') end,
  case when email='admin@ts.app' then 'admin' else 'rep' end
from auth.users where email='admin@ts.app' or email ~ '^rep[0-9]+@ts\.app$'
on conflict (id) do nothing;

-- المخزون: شغّله مرة واحدة في Supabase > SQL Editor (بعد نسخة احتياطية)
create table if not exists stock(b text primary key, price numeric not null default 0, qty numeric not null default 0 check(qty>=0), updated_at timestamptz not null default now());
create table if not exists stock_moves(order_id text, b text, qty numeric not null, primary key(order_id,b));
alter table stock enable row level security;
alter table stock_moves enable row level security;
revoke all on stock, stock_moves from anon, authenticated;
grant select on stock to authenticated;
drop policy if exists st_sel on stock;
create policy st_sel on stock for select to authenticated using (is_member());

create or replace function stock_import(p_rows jsonb, p_add boolean) returns void language plpgsql security definer set search_path=public as $$
declare x jsonb;
begin
  if not coalesce(is_admin(),false) then raise exception 'للمدير فقط'; end if;
  for x in select * from jsonb_array_elements(p_rows) loop
    insert into stock(b) values(x->>'b') on conflict(b) do nothing;
    update stock set price=coalesce((x->>'price')::numeric,price),
      qty=case when x->>'qty' is null then qty when p_add then qty+(x->>'qty')::numeric else (x->>'qty')::numeric end,
      updated_at=now() where b=x->>'b';
  end loop;
end $$;

create or replace function export_order(p_id text, p_lines jsonb) returns void language plpgsql security definer set search_path=public as $$
declare r record; have numeric;
begin
  if not coalesce(is_member(),false) then raise exception 'غير مصرح'; end if;
  perform pg_advisory_xact_lock(hashtext('stock'));
  if exists(select 1 from orders where id=p_id and (deleted or (rep<>auth.uid() and not coalesce(is_admin(),false)))) then raise exception 'لا يمكن تصدير هذا الطلب'; end if;
  update stock s set qty=s.qty+m.qty from stock_moves m where m.order_id=p_id and m.b=s.b;
  delete from stock_moves where order_id=p_id;
  for r in select x->>'b' as b, sum((x->>'q')::numeric * case x->>'u' when 'درزن' then 12 when 'نصف درزن' then 6 else 1 end) as need
           from jsonb_array_elements(p_lines) x group by 1 loop
    select qty into have from stock where b=r.b;
    if not found then continue; end if;
    if r.need<=0 then raise exception 'كمية غير صالحة'; end if;
    if have<r.need then raise exception 'STOCK|%|%', r.b, have; end if;
    update stock set qty=qty-r.need where b=r.b;
    insert into stock_moves values(p_id,r.b,r.need);
  end loop;
end $$;
revoke all on function stock_import(jsonb,boolean), export_order(text,jsonb) from public, anon;
grant execute on function stock_import(jsonb,boolean), export_order(text,jsonb) to authenticated;

-- حذف الطلب يُرجع كميته
create or replace function return_stock() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.deleted and not old.deleted then
    perform pg_advisory_xact_lock(hashtext('stock'));
    update stock s set qty=s.qty+m.qty from stock_moves m where m.order_id=new.id and m.b=s.b;
    delete from stock_moves where order_id=new.id;
  end if;
  return null;
end $$;
drop trigger if exists orders_stock on orders;
create trigger orders_stock after update on orders for each row execute function return_stock();

-- سجل حركة المادة: شغّله مرة واحدة في Supabase > SQL Editor (بعد supabase-v24.sql). آمن للتشغيل أكثر من مرة
create table if not exists stock_log(
  id bigint generated always as identity primary key, b text not null, at timestamptz not null default now(),
  tx bigint not null default txid_current(), kind text not null default 'edit', order_id text, ref text,
  delta numeric not null default 0, qty numeric, old_price numeric, price numeric, by_name text);
create index if not exists stock_log_b on stock_log(b, at desc);
alter table stock_log enable row level security;
revoke all on stock_log from anon, authenticated;
grant select on stock_log to authenticated;
drop policy if exists sl_sel on stock_log;
create policy sl_sel on stock_log for select to authenticated using (is_admin());

create or replace function order_ref(p_id text) returns text language sql stable security definer set search_path=public as $$
  select '#' || coalesce(nullif(data->>'pf','')||'-','')
         || case when length(data->>'no')<4 then lpad(data->>'no',4,'0') else coalesce(data->>'no','') end
         || coalesce(' · '||nullif(data->>'c',''),'')
  from orders where id=p_id $$;
revoke all on function order_ref(text) from public, anon, authenticated;

-- حركات الفواتير الحالية (التاريخ = آخر تحديث للفاتورة)، تُضاف مرة واحدة فقط
insert into stock_log(b,at,tx,kind,order_id,ref,delta)
select m.b, o.updated_at, 0, 'sale', m.order_id, order_ref(m.order_id), -m.qty
from stock_moves m join orders o on o.id=m.order_id
where not exists(select 1 from stock_log);

-- كل تغيير بالكمية أو السعر يُسجَّل
create or replace function log_stock() returns trigger language plpgsql security definer set search_path=public as $$
declare q0 numeric := 0; p0 numeric := 0;
begin
  if tg_op='UPDATE' then q0 := old.qty; p0 := old.price; end if;
  if new.qty<>q0 or new.price<>p0 then
    insert into stock_log(b,delta,qty,old_price,price,by_name)
    values(new.b, new.qty-q0, new.qty, p0, new.price, (select name from profiles where id=auth.uid()));
  end if;
  return null;
end $$;
drop trigger if exists stock_logger on stock;
create trigger stock_logger after insert or update on stock for each row execute function log_stock();

-- ربط الحركة بالفاتورة (تصدير أو إرجاع)
create or replace function tag_stock_log() returns trigger language plpgsql security definer set search_path=public as $$
declare m stock_moves;
begin
  if tg_op='INSERT' then m := new; else m := old; end if;
  update stock_log set kind=case when tg_op='INSERT' then 'sale' else 'return' end, order_id=m.order_id, ref=order_ref(m.order_id)
  where id=(select max(id) from stock_log where b=m.b and tx=txid_current() and kind='edit');
  return null;
end $$;
drop trigger if exists stock_moves_tag on stock_moves;
create trigger stock_moves_tag after insert or delete on stock_moves for each row execute function tag_stock_log();

-- رفع تعديلات بطاقة المادة المحفوظة بدون إنترنت: شغّله مرة واحدة (بعد supabase-v24.sql)
create table if not exists stock_applied(id text primary key, at timestamptz not null default now());
alter table stock_applied enable row level security;
revoke all on stock_applied from anon, authenticated;
create or replace function stock_apply(p_id text, p_rows jsonb) returns void language plpgsql security definer set search_path=public as $$
declare x jsonb;
begin
  if not coalesce(is_admin(),false) then raise exception 'للمدير فقط'; end if;
  insert into stock_applied(id) values(p_id) on conflict do nothing;
  if not found then return; end if; -- وصل سابقاً
  perform pg_advisory_xact_lock(hashtext('stock'));
  for x in select * from jsonb_array_elements(p_rows) loop
    insert into stock(b) values(x->>'b') on conflict(b) do nothing;
    update stock set price=coalesce((x->>'price')::numeric,price),
      qty=greatest(0,qty+coalesce((x->>'dq')::numeric,0)), updated_at=now() where b=x->>'b';
  end loop;
end $$;
revoke all on function stock_apply(text,jsonb) from public, anon;
grant execute on function stock_apply(text,jsonb) to authenticated;

-- للتأكد: يجب أن يظهر المدير وكل المندوبين
select name, role from profiles order by role, name;

-- تعديل فاتورة مخصومة: يعاد حساب المخزون فوراً، ويُرفض الحفظ إذا الرصيد لا يكفي
create or replace function resync_stock() returns trigger language plpgsql security definer set search_path=public as $$
declare r record; have numeric;
begin
  if new.deleted or (new.data->'l') is not distinct from (old.data->'l') or not exists(select 1 from stock_moves where order_id=new.id) then return null; end if;
  perform pg_advisory_xact_lock(hashtext('stock'));
  update stock s set qty=s.qty+m.qty from stock_moves m where m.order_id=new.id and m.b=s.b;
  delete from stock_moves where order_id=new.id;
  for r in select x->>'b' as b, sum((x->>'q')::numeric * case x->>'u' when 'درزن' then 12 when 'نصف درزن' then 6 else 1 end) as need
           from jsonb_array_elements(new.data->'l') x group by 1 loop
    select qty into have from stock where b=r.b;
    if not found then continue; end if;
    if have<r.need then raise exception 'STOCK|%|%', r.b, have; end if;
    update stock set qty=qty-r.need where b=r.b;
    insert into stock_moves values(new.id,r.b,r.need);
  end loop;
  return null;
end $$;
drop trigger if exists orders_resync on orders;
create trigger orders_resync after update on orders for each row execute function resync_stock();

-- دخول المندوب باسمه: لا تُعرض قائمة الأسماء
drop function if exists rep_names();
create or replace function rep_login(p_name text) returns table(id int, uid uuid) language sql security definer set search_path=public stable as
$$ select substring(i.email from '^rep([0-9]+)@')::int, u.id
   from rep_info i join auth.users u on u.email=i.email join profiles p on p.id=u.id
   where p.role='rep' and lower(translate(regexp_replace(trim(i.n),'\s+',' ','g'),'أإآىة','ااايه'))=p_name limit 1 $$;
revoke all on function rep_login(text) from public;
grant usage on schema public to anon;
grant execute on function rep_login(text) to anon, authenticated;
