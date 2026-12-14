create table if not exists storage_key(singleton boolean primary key check(singleton), fingerprint text not null);
alter table groups add column if not exists sealed boolean not null default false;
alter table receipts add column if not exists sealed boolean not null default false;
alter table receipts drop constraint if exists receipts_image_check;
alter table receipts add constraint receipts_image_check check(octet_length(image) between 1 and 2000028);
