-- 0150 order margin and freight: the freight estimate (admin only, on order_costs), the courier charge booked from a challan (admin and
-- sales, never an engineer) and v_order_margin: net sale - supplier cost - freight (booked, else the estimate, never both) - courier.
-- Fixture users come from supabase/seed.sql: admin a0..01, sales a0..02, engineer a0..03. Fixtures are written as the table owner.
begin;
select * from no_plan();

create function pg_temp.uid(persona text) returns text language sql immutable as
  $$ select case persona when 'admin' then 'a0000000-0000-4000-8000-000000000001' when 'sales' then 'a0000000-0000-4000-8000-000000000002'
       when 'engineer' then 'a0000000-0000-4000-8000-000000000003' else '00000000-0000-0000-0000-000000000000' end $$;
create function pg_temp.u(h text) returns uuid language sql immutable as $$ select ('15000000-0000-4000-8000-0000000000' || h)::uuid $$;
create function pg_temp.adm() returns void language sql as
  $$ select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}', true) $$;

create function pg_temp.try_(persona text, stmt text, keep boolean default false) returns text language plpgsql as $f$
declare v text; d text; h text; m text; n bigint; s text;
begin
  s := regexp_replace(stmt, '@([0-9a-f]{2})\M', '''15000000-0000-4000-8000-0000000000\1''::uuid', 'g');
  begin
    perform set_config('request.jwt.claims', json_build_object('sub', pg_temp.uid(persona), 'role', 'authenticated')::text, true);
    set local role authenticated;
    perform qtech_private.pre_request();
    -- INTO only for a select: an insert or update without RETURNING refuses INTO (42601)
    if left(ltrim(lower(s)), 6) = 'select' then execute s into v; else execute s; end if;
    get diagnostics n = row_count;
    d := case when left(ltrim(lower(s)), 6) = 'select' then 'ok:' || coalesce(v, '') when n = 0 then '<none>' else 'ok:' || n end;
    if keep then reset role; perform pg_temp.adm(); return d; end if;
    raise exception 'done' using errcode = 'P0999', detail = d;
  exception
    when sqlstate 'P0999' then get stacked diagnostics d = pg_exception_detail; perform pg_temp.adm(); return d;
    when others then get stacked diagnostics h = pg_exception_hint, m = message_text; perform pg_temp.adm(); return 'E:' || sqlstate || ':' || coalesce(h, '') || '|' || m;
  end;
end $f$;
create function pg_temp.code_(persona text, stmt text, keep boolean default false) returns text language sql as
  $$ select split_part(pg_temp.try_(persona, stmt, keep), '|', 1) $$;

select pg_temp.adm();

-- Order 10: two goods lines sold at 1000 and 500 net (qty 2 and 1) and one service line at 300.
--   line 21 on a PKR supplier order at 400 a unit (2 x 400 = 800), with a PO whose latest revision says 350 (so 700 counts);
--   line 22 on a USD supplier order (an older order) at 3: left out, not converted;
--   the service line has no supplier and is not a supplier cost.
-- Order 11: one line, value basis unknown (an imported order): no expected margin.
insert into public.companies (id, name) values (pg_temp.u('01'), '0150 Customer'), (pg_temp.u('02'), '0150 PKR supplier'), (pg_temp.u('03'), '0150 USD supplier');
insert into public.orders (id, company_id, owner_id, created_by) values
  (pg_temp.u('10'), pg_temp.u('01'), 'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001');
insert into public.orders (id, company_id, owner_id, created_by, legacy_flags) values
  (pg_temp.u('11'), pg_temp.u('01'), 'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', array['value_basis_unknown']);
insert into public.supplier_orders (id, order_id, supplier_id, currency) values
  (pg_temp.u('30'), pg_temp.u('10'), pg_temp.u('02'), 'PKR'),
  (pg_temp.u('31'), pg_temp.u('10'), pg_temp.u('03'), 'USD');
insert into public.order_items (id, order_id, position, description, qty, unit_price_net, gst_rate, supplier_order_id, supplier_unit_price, is_service, created_by) values
  (pg_temp.u('21'), pg_temp.u('10'), 0, 'PKR line', 2, 1000, 18, pg_temp.u('30'), 400, false, 'a0000000-0000-4000-8000-000000000001'),
  (pg_temp.u('22'), pg_temp.u('10'), 1, 'USD line', 1, 500, 18, pg_temp.u('31'), 3, false, 'a0000000-0000-4000-8000-000000000001'),
  (pg_temp.u('23'), pg_temp.u('10'), 2, 'Service line', 1, 300, 18, null, null, true, 'a0000000-0000-4000-8000-000000000001'),
  (pg_temp.u('24'), pg_temp.u('11'), 0, 'Imported line', 1, 900, 18, null, null, false, 'a0000000-0000-4000-8000-000000000001');
insert into public.purchase_orders (id, supplier_order_id, number, revision, currency, total, lines) values
  (pg_temp.u('40'), pg_temp.u('30'), 15001, 0, 'PKR', 800, jsonb_build_array(jsonb_build_object('order_item_id', pg_temp.u('21'), 'qty', 2, 'unit_price', 400))),
  (pg_temp.u('41'), pg_temp.u('30'), 15001, 1, 'PKR', 700, jsonb_build_array(jsonb_build_object('order_item_id', pg_temp.u('21'), 'qty', 2, 'unit_price', 350)));

-- ================================================================== the category and the column
select is((select grp from public.expense_categories where id = 'ca7e0000-0000-4000-8000-000000000036'), 'order_cost', 'Courier to customer is an order cost');
select is((select group_id from public.expense_categories where id = 'ca7e0000-0000-4000-8000-000000000036'), 'ca7e9000-0000-4000-8000-000000000005'::uuid, 'filed under Order costs');
select is((select grp from public.expense_categories where id = 'ca7e0000-0000-4000-8000-000000000006'), 'overhead', 'Courier & postage stays an office overhead');
select has_column('public', 'order_costs', 'freight_estimate_pkr', 'order_costs.freight_estimate_pkr exists');

-- ================================================================== nothing yet
select is((select net_sale from public.v_order_margin where order_id = pg_temp.u('10')), 2800.00::numeric, 'net sale: 2 x 1000 + 500 + 300, GST outside');
select is((select supplier_cost from public.v_order_margin where order_id = pg_temp.u('10')), 700.00::numeric, 'supplier cost: the PKR line at its latest PO price, 2 x 350');
select is((select supplier_lines_left_out from public.v_order_margin where order_id = pg_temp.u('10')), 1, 'the USD line is left out, not converted');
select is((select freight_source from public.v_order_margin where order_id = pg_temp.u('10')), 'none', 'no freight yet');
select is((select freight from public.v_order_margin where order_id = pg_temp.u('10')), 0::numeric, 'freight counts 0');
select is((select expected_margin from public.v_order_margin where order_id = pg_temp.u('10')), 2100.00::numeric, 'expected margin: 2800 - 700');

-- ================================================================== the estimate: admin only
select is(pg_temp.code_('sales', $q$insert into public.order_costs (order_id, freight_estimate_pkr) values (@10, 1)$q$), 'E:42501:', 'sales cannot write a freight estimate');
select is(pg_temp.code_('engineer', $q$insert into public.order_costs (order_id, freight_estimate_pkr) values (@10, 1)$q$), 'E:42501:', 'nor can an engineer');
select is(pg_temp.code_('admin', $q$insert into public.order_costs (order_id, freight_estimate_pkr) values (@10, 400) on conflict (order_id) do update set freight_estimate_pkr = excluded.freight_estimate_pkr$q$, true), 'ok:1', 'the admin enters Freight, estimate 400');
select is(pg_temp.code_('sales', $q$select count(*)::text from public.order_costs where order_id = @10$q$), 'ok:0', 'sales cannot read it');
select is(pg_temp.code_('admin', $q$update public.order_costs set freight_estimate_pkr = -1 where order_id = @10$q$), 'E:23514:', 'an estimate below 0 is refused');
select is((select freight_source from public.v_order_margin where order_id = pg_temp.u('10')), 'estimate', 'freight from the estimate');
select is((select expected_margin from public.v_order_margin where order_id = pg_temp.u('10')), 1700.00::numeric, 'expected margin: 2800 - 700 - 400');

-- ================================================================== a booked Freight expense replaces the estimate (never both)
insert into public.expenses (id, order_id, amount_pkr, input_tax_pkr, category_id, paid_on) values
  (pg_temp.u('50'), pg_temp.u('10'), 550, 50, 'ca7e0000-0000-4000-8000-000000000012', public.today_pkt());
select is((select freight_source from public.v_order_margin where order_id = pg_temp.u('10')), 'booked', 'once Freight is booked, it is the freight');
select is((select freight from public.v_order_margin where order_id = pg_temp.u('10')), 500.00::numeric, 'at its cost net of input tax (550 - 50), the estimate of 400 not added');
select is((select freight_estimate from public.v_order_margin where order_id = pg_temp.u('10')), 400.00::numeric, 'the estimate is kept, just not counted');
insert into public.expenses (id, order_id, amount_pkr, category_id, paid_on) values
  (pg_temp.u('51'), pg_temp.u('10'), 100, 'ca7e0000-0000-4000-8000-000000000013', public.today_pkt());
select is((select freight from public.v_order_margin where order_id = pg_temp.u('10')), 600.00::numeric, 'a Clearing expense adds to the booked freight');
select is((select expected_margin from public.v_order_margin where order_id = pg_temp.u('10')), 1500.00::numeric, 'expected margin: 2800 - 700 - 600');

-- ================================================================== courier from the challan: admin and sales, never an engineer
select is(pg_temp.code_('admin', $q$select ((public.create_delivery_challan(@10)).id is not null)::text$q$, true), 'ok:true', 'a challan is issued');
select is(pg_temp.code_('engineer', $q$select public.record_courier_charge(@10, 250)::text$q$), 'E:42501:', 'an engineer cannot book a courier charge');
select is(pg_temp.code_('sales', $q$select public.record_courier_charge(@10, 0)::text$q$), 'E:22023:courier_amount', 'a charge of 0 is refused');
select is(pg_temp.code_('sales', $q$select public.record_courier_charge(@10, 250, @99)::text$q$), 'E:22023:courier_challan', 'a challan of another order is refused');
select is(pg_temp.code_('sales', $q$select (public.record_courier_charge(@10, 250, (select c.id from public.delivery_challans c where c.order_id = @10 limit 1)) is not null)::text$q$, true), 'ok:true', 'sales book 250 of courier against the challan');
select is((select count(*)::int from public.expenses where order_id = pg_temp.u('10') and category_id = 'ca7e0000-0000-4000-8000-000000000036'
             and amount_pkr = 250 and paid_via = 'cash' and paid_on = public.today_pkt() and description like 'Courier for challan DC-%'
             and created_by = 'a0000000-0000-4000-8000-000000000002'), 1, 'one cash expense of the order, today, named after the challan, made by the sales user');
select is(pg_temp.code_('sales', $q$select count(*)::text from public.expenses where order_id = @10$q$), 'ok:0', 'sales still read no expense');
select is((select courier from public.v_order_margin where order_id = pg_temp.u('10')), 250.00::numeric, 'the courier reaches the expected margin');
select is((select expected_margin from public.v_order_margin where order_id = pg_temp.u('10')), 1250.00::numeric, 'expected margin: 2800 - 700 - 600 - 250');
select is((select actual_cost from public.v_order_money where order_id = pg_temp.u('10')), 850.00::numeric, 'and the order''s actual cost: 500 + 100 + 250');

-- ================================================================== basis unknown
select is((select expected_margin from public.v_order_margin where order_id = pg_temp.u('11')), null::numeric, 'no expected margin while the price basis is unknown');

-- ================================================================== admin only
select is(pg_temp.code_('sales', 'select count(*)::text from public.v_order_margin'), 'ok:0', 'sales see no row');
select is(pg_temp.code_('engineer', 'select count(*)::text from public.v_order_margin'), 'E:42501:', 'an engineer cannot read the margin view at all');
select isnt(pg_temp.code_('admin', 'select count(*)::text from public.v_order_margin'), 'ok:0', 'the admin sees rows');
select ok((select coalesce(c.reloptions, '{}') @> array['security_invoker=true'] from pg_class c where c.oid = 'public.v_order_margin'::regclass), 'security_invoker');
select ok(not exists (select 1 from pg_class c cross join lateral aclexplode(c.relacl) a where c.oid = 'public.v_order_margin'::regclass and a.grantee in (0, 'anon'::regrole::oid)), 'anon and PUBLIC have no privilege on the view');
select ok(not has_function_privilege('anon', 'public.record_courier_charge(uuid, numeric, uuid)', 'execute'), 'anon cannot book a courier charge');
select ok(not has_function_privilege('qtech_engineer', 'public.record_courier_charge(uuid, numeric, uuid)', 'execute'), 'qtech_engineer cannot even call it');

select * from finish();
rollback;
