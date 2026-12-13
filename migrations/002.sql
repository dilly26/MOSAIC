create table if not exists receipts(
  gid uuid not null,
  event uuid primary key,
  image bytea not null check(octet_length(image) between 1 and 2000000),
  foreign key(gid,event) references events(gid,id)
);
