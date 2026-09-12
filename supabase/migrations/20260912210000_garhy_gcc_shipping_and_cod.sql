begin;

alter table public.commerce_shipping_rates
  add column if not exists maximum_subtotal numeric(14,3);

update public.commerce_shipping_rates
set maximum_subtotal = null
where country_code = 'EG' and currency_code = 'OMR' and price = 0;

update public.commerce_shipping_rates
set minimum_subtotal = 200.001,
    maximum_subtotal = null,
    description_ar = 'مجاني للطلبات التي تتجاوز قيمتها 200 ريال عماني.',
    description_en = 'Free for orders with subtotal above OMR 200.'
where country_code in ('OM','SA','AE','KW','QA','BH')
  and currency_code = 'OMR' and price = 0;

insert into public.commerce_shipping_rates (
  country_code,name_ar,name_en,description_ar,description_en,
  price,currency_code,display_order,is_active,minimum_subtotal,maximum_subtotal
)
select code,'توصيل قياسي','Standard delivery',
  'تكلفة التوصيل 25 ريال عماني للطلبات حتى 200 ريال عماني.',
  'OMR 25 delivery for orders up to and including OMR 200.',
  25,'OMR',20,true,0,200.000
from unnest(array['OM','SA','AE','KW','QA','BH']) code
where not exists (
  select 1 from public.commerce_shipping_rates r
  where r.country_code=code and r.currency_code='OMR' and r.price=25
    and r.minimum_subtotal=0 and r.maximum_subtotal=200.000 and r.is_active=true
);

insert into public.commerce_payment_methods (
  id,title_ar,title_en,description_ar,description_en,
  requires_fields,headless_supported,display_order,is_active
) values (
  'cod','الدفع عند الاستلام','Cash on delivery',
  'ادفع قيمة الطلب عند الاستلام.','Pay for your order when it is delivered.',
  false,true,10,true
)
on conflict (id) do update set
  title_ar=excluded.title_ar,
  title_en=excluded.title_en,
  description_ar=excluded.description_ar,
  description_en=excluded.description_en,
  requires_fields=false,
  headless_supported=true,
  display_order=10,
  is_active=true,
  updated_at=now();

commit;