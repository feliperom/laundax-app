-- Migration to add payment tracking to rols table

drop type if exists payment_method cascade;
create type payment_method as enum ('pix', 'credit_card', 'debit_card', 'cash', 'other');

drop type if exists payment_status cascade;
create type payment_status as enum ('pending', 'paid');

alter table rols 
  add column payment_method payment_method,
  add column payment_status payment_status not null default 'pending',
  add column paid_at timestamptz;
