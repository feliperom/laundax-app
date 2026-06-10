-- Congela o preço do pacote no rol no momento da criação.
-- Antes, receita e recibos derivavam de packages.price_cents atual:
-- reajustar um pacote alterava o histórico financeiro retroativamente.

alter table rols add column price_cents integer;

update rols r
set price_cents = p.price_cents
from packages p
where r.package_id = p.id
  and r.price_cents is null;

alter table rols alter column price_cents set not null;
