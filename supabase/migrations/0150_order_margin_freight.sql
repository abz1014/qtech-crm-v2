-- 0150_order_margin_freight (owner decisions 30 Nov 2026): everything is logged in PKR; one freight figure per order; the courier cost is
-- booked at dispatch; the expected margin is net sale less supplier cost, freight and courier. EXPAND-ONLY: one column, one category, one
-- function and one view are added; nothing existing changes and no row is rewritten.
--
--   A. order_costs.freight_estimate_pkr (numeric(14,2), optional, >= 0): the admin's "Freight, estimate" for the whole order (the forwarder
--      collects every supplier's goods and ships once; his charge already includes customs and clearing). order_costs is admin only by row
--      security for all four operations (0009), so this is the admin-only write path, the same as expected_cost_pkr. It is an estimate, not a
--      figure in any closed month, so the month lock (0136's enforce_month_lock) does not watch it.
--   B. Expense category "Courier to customer" (fixed id ca7e0000-0000-4000-8000-000000000036, group Order costs, kind order_cost, paid by cash).
--      "Courier & postage" stays an office overhead. An expense in this category tagged to an order is that order's cost, so it reaches
--      v_order_money.actual_cost and the P&L like every other order expense.
--   C. record_courier_charge(order, amount, challan): admin AND SALES book the courier charge typed on the delivery challan as an expense of
--      that order, paid today by cash. SECURITY DEFINER because expenses are admin only by row security; the role is checked inside (an
--      engineer, a deactivated user or anyone without a role gets 42501). The month lock and every expense trigger still run. Granted to
--      authenticated only, like convert_rfq_to_order (0081's no-execute list): qtech_engineer cannot even call it.
--   D. v_order_margin (admin only, security_invoker): per order, the expected margin
--        net_sale - supplier_cost - freight - courier
--      net_sale        v_order_money.net_sale (invoiced net, else the items' net; GST is outside the margin).
--      supplier_cost   Σ qty x supplier price of the goods lines on PKR supplier orders, without GST; a line on an issued PO takes the price of
--                      the PO's latest revision (as costEstimate.ts does). A line on a supplier order in another currency (older orders, before
--                      30 Nov 2026) or with no price is NOT converted and NOT counted: supplier_lines_left_out says how many.
--      freight         NEVER BOTH: the booked Freight and Clearing expenses of the order (net of input tax) once at least one is booked;
--                      until then the estimate; 0 with neither. freight_source says which ('booked', 'estimate', 'none').
--      courier         the booked "Courier to customer" expenses of the order (net of input tax).
--      expected_margin null while the order's price basis is unknown (as v_order_money.margin).
--      v_order_money (net sale less every expense paid so far) is not changed.

-- ================================================================ A. the freight estimate
alter table public.order_costs
  add column freight_estimate_pkr numeric(14,2) check (freight_estimate_pkr >= 0);

comment on column public.order_costs.freight_estimate_pkr is
  '0150: the admin''s freight estimate for the whole order, PKR (the forwarder''s one charge, customs and clearing included). Replaced in the expected margin by the booked Freight and Clearing expenses once one is booked (v_order_margin), never added to them.';

-- ================================================================ B. the courier category (seed data, not a person's edit: the audit log stays empty)
alter table public.expense_categories disable trigger expense_categories_audit;

insert into public.expense_categories (id, name, grp, group_id, default_paid_via, sort)
select 'ca7e0000-0000-4000-8000-000000000036'::uuid,
       case when exists (select 1 from public.expense_categories c where lower(btrim(c.name)) = 'courier to customer')
            then 'Courier to customer (order)' else 'Courier to customer' end,
       'order_cost', 'ca7e9000-0000-4000-8000-000000000005'::uuid, 'cash', 135
where not exists (select 1 from public.expense_categories c where c.id = 'ca7e0000-0000-4000-8000-000000000036');

alter table public.expense_categories enable trigger expense_categories_audit;

-- ================================================================ C. book a courier charge (admin and sales)
create function public.record_courier_charge(p_order_id uuid, p_amount_pkr numeric, p_challan_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role   text := public.current_user_role();
  v_number text;
  v_id     uuid;
begin
  if v_role is null or v_role not in ('admin', 'sales') then
    raise exception 'Only admin and sales record a courier charge.' using errcode = '42501';
  end if;
  if p_amount_pkr is null or p_amount_pkr <= 0 or p_amount_pkr > 999999999999.99 then
    raise exception 'Type the courier charges in PKR, more than 0.' using errcode = '22023', hint = 'courier_amount';
  end if;
  if not exists (select 1 from public.orders o where o.id = p_order_id) then
    raise exception 'That order could not be found.' using errcode = 'P0002';
  end if;
  if p_challan_id is not null then
    select c.number into v_number from public.delivery_challans c where c.id = p_challan_id and c.order_id = p_order_id;
    if not found then
      raise exception 'That challan is not on this order.' using errcode = '22023', hint = 'courier_challan';
    end if;
  end if;
  insert into public.expenses (amount_pkr, category_id, paid_on, paid_via, description, order_id)
  values (round(p_amount_pkr, 2), 'ca7e0000-0000-4000-8000-000000000036', public.today_pkt(), 'cash',
          case when v_number is null then 'Courier' else 'Courier for challan ' || v_number end, p_order_id)
  returning id into v_id;
  return v_id;
end;
$$;

comment on function public.record_courier_charge(uuid, numeric, uuid) is
  '0150: admin and sales book the courier charge of a delivery as an expense of the order (category Courier to customer, cash, today). Engineers are refused.';

revoke all on function public.record_courier_charge(uuid, numeric, uuid) from public, anon, authenticated;
grant execute on function public.record_courier_charge(uuid, numeric, uuid) to authenticated;

-- ================================================================ D. the expected margin
create view public.v_order_margin with (security_invoker = true) as
select
  m.order_id,
  m.net_sale,
  sc.supplier_cost,
  sc.lines_left_out as supplier_lines_left_out,
  oc.freight_estimate_pkr as freight_estimate,
  fb.booked as freight_booked,
  coalesce(fb.booked, oc.freight_estimate_pkr, 0) as freight,
  case when fb.booked is not null then 'booked' when oc.freight_estimate_pkr is not null then 'estimate' else 'none' end as freight_source,
  cb.courier,
  case when m.margin_state = 'basis_unknown' or m.net_sale is null then null
       else m.net_sale - sc.supplier_cost - coalesce(fb.booked, oc.freight_estimate_pkr, 0) - cb.courier end as expected_margin
from public.v_order_money m
left join public.order_costs oc on oc.order_id = m.order_id
cross join lateral (
  select coalesce(round(sum(i.qty * p.price) filter (where p.price is not null and so.currency = 'PKR'), 2), 0) as supplier_cost,
         (count(*) filter (where p.price is null or so.currency is distinct from 'PKR'))::int as lines_left_out
  from public.order_items i
  left join public.supplier_orders so on so.id = i.supplier_order_id
  cross join lateral (
    select coalesce(
      (select (l ->> 'unit_price')::numeric
       from (select po.lines from public.purchase_orders po
             where po.supplier_order_id = i.supplier_order_id
             order by po.revision desc limit 1) lp
       cross join lateral jsonb_array_elements(case when jsonb_typeof(lp.lines) = 'array' then lp.lines else '[]'::jsonb end) l
       where l ->> 'order_item_id' = i.id::text and (l ->> 'unit_price') ~ '^[0-9]+(\.[0-9]+)?$'
       limit 1),
      i.supplier_unit_price) as price
  ) p
  where i.order_id = m.order_id and not i.is_service
) sc
cross join lateral (
  -- Freight and Clearing (0025's fixed ids): one booked replaces the estimate. NULL when none is booked.
  select sum(x.amount_pkr - x.input_tax_pkr) as booked
  from public.expenses x
  where x.order_id = m.order_id
    and x.category_id in ('ca7e0000-0000-4000-8000-000000000012', 'ca7e0000-0000-4000-8000-000000000013')
) fb
cross join lateral (
  select coalesce(sum(x.amount_pkr - x.input_tax_pkr), 0) as courier
  from public.expenses x
  where x.order_id = m.order_id and x.category_id = 'ca7e0000-0000-4000-8000-000000000036'
) cb
where (select public.current_user_role()) = 'admin';

comment on view public.v_order_margin is
  '0150: per order, expected margin = net sale - supplier cost (PKR supplier orders, PO price first) - freight (booked Freight and Clearing, else the estimate, never both) - courier (booked). Admin only.';

revoke all on public.v_order_margin from public, anon, authenticated;
grant select on public.v_order_margin to authenticated;
grant select on public.v_order_margin to qtech_engineer;   -- 0081 mirror; the view has no row for anyone but an admin
