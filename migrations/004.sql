alter table members add column if not exists suspended boolean not null default false
    check (not suspended or role <> 'Owner');
