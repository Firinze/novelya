alter table user_settings
  add column if not exists reader_theme text not null default 'night';
