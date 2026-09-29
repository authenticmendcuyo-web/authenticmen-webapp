-- Run once after migration_add_sermons.sql. A sermon's audio file is deleted
-- from storage once it's published to /teachings (Telegram keeps the original),
-- so audio_path becomes null at that point. Only touches the sermons table.
alter table public.sermons alter column audio_path drop not null;
