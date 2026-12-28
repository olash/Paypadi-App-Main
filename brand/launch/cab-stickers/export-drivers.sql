-- Run in the Supabase SQL editor, then "Download CSV" and load it into generator.html.
-- Only approved drivers. Full names stay in the CSV; the sticker prints the first name only.
-- The CSV holds driver details: keep it off GitHub, chats and shared drives, and delete it after the print run.
select
  d.cab_number,
  d.user_id,
  p.full_name as name,
  coalesce(nullif(d.vehicle, ''), 'danfo') as vehicle,
  '' as route,   -- optional: stops separated by |, e.g. Yaba | Unilag gate | Akoka
  '' as copies   -- optional: leave empty to use the defaults by vehicle
from public.driver_details d
join public.profiles p on p.id = d.user_id
where d.approved = true
  and p.role = 'driver'
order by d.cab_number;
