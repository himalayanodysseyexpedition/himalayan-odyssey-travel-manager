-- REVIEW CANDIDATE ONLY. Not in supabase/migrations; never apply to production automatically.
begin;
alter table public.bookings add column source_lead_id uuid;
alter table public.bookings add constraint bookings_owner_source_lead_unique unique(owner_id,source_lead_id);

create function public.convert_lead_once(
 p_lead_id uuid,p_quantity integer,p_unit_price numeric,p_supplier_cost numeric,p_supplier_details text,p_advance numeric
) returns uuid language plpgsql security invoker set search_path='' as $$
declare
 v_owner uuid := auth.uid();
 v_lead public.leads%rowtype;
 v_booking uuid;
 v_channel text := 'unknown';
 v_city text := 'unknown';
 v_candidate text;
 v_notes text;
begin
 if v_owner is null or p_lead_id is null then raise exception 'Authentication and lead required' using errcode='42501'; end if;
 if p_quantity is null or p_quantity<1 or p_unit_price is null or p_advance is null
 or p_unit_price::text in ('NaN','Infinity','-Infinity') or p_advance::text in ('NaN','Infinity','-Infinity')
 or p_unit_price<0 or p_advance<0 or (p_supplier_cost is not null and (p_supplier_cost<0 or p_supplier_cost::text in ('NaN','Infinity','-Infinity'))) then
 raise exception 'Invalid conversion amounts' using errcode='22023'; end if;
 -- Serialize calls for this owner/lead; hash collision can only cause extra waiting.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_owner::text||':'||p_lead_id::text,0));
 select id into v_booking from public.bookings where owner_id=v_owner and source_lead_id=p_lead_id;
 if found then return v_booking; end if;
 select * into v_lead from public.leads where id=p_lead_id and owner_id=v_owner for update;
 if not found then raise exception 'Lead unavailable' using errcode='42501'; end if;
 -- A historical marker with a surviving lead requires reconciliation, not another booking.
 if exists(select 1 from public.bookings b where b.owner_id=v_owner and b.notes like '%Marketing lead ID: '||p_lead_id::text||chr(10)||'Marketing origin city: %'||chr(10)||'Marketing channel: %') then
 raise exception 'Existing historical conversion requires review' using errcode='23505'; end if;
 if lower(trim(v_lead.source))='website' then
 v_candidate:=substring(v_lead.source_details from '^Website lead form · Channel: ([a-z_]+) · Landing: ');
 if v_candidate in ('google_business_profile','google_search','bing_search','instagram','facebook','chatgpt','gemini','perplexity','tripoto','whatsapp','travel_referral','pinterest','quora','paid_campaign','other_campaign','referral','unknown') then v_channel:=v_candidate; end if;
 if v_candidate is not null then
 v_candidate:=trim(substring(v_lead.notes from '^Home city: ([^\r\n]{1,80})(?:\r?\n|$)'));
 if v_candidate ~ '^[[:alpha:]][[:alpha:] .’''-]*$' and lower(v_candidate) not in ('unknown','not provided') then v_city:=v_candidate; end if;
 end if;
 elsif lower(trim(v_lead.source))='google' then v_channel:='google_search';
 elsif lower(trim(v_lead.source)) in ('instagram','facebook','whatsapp','tripoto','referral','manual') then v_channel:=lower(trim(v_lead.source)); end if;
 v_notes:=concat_ws(chr(10),nullif(trim(v_lead.notes),''),case when nullif(trim(v_lead.source_details),'') is not null then 'Marketing source details: '||regexp_replace(left(trim(v_lead.source_details),300),'[\r\n]+',' ','g') end,
 'Marketing lead ID: '||p_lead_id::text,'Marketing origin city: '||v_city,'Marketing channel: '||v_channel);
 insert into public.bookings(owner_id,source_lead_id,customer_id,destination,start_date,travellers,package_quantity,total_amount,supplier_cost_per_package,supplier_details,amount_paid,notes)
 values(v_owner,p_lead_id,v_lead.customer_id,v_lead.destination,v_lead.travel_date,v_lead.travellers,p_quantity,p_unit_price*p_quantity,p_supplier_cost,nullif(trim(p_supplier_details),''),p_advance,v_notes)
 returning id into v_booking;
 delete from public.leads where id=p_lead_id and owner_id=v_owner;
 if not found then raise exception 'Lead cleanup failed'; end if;
 return v_booking;
end;
$$;
revoke all on function public.convert_lead_once(uuid,integer,numeric,numeric,text,numeric) from public,anon;
grant execute on function public.convert_lead_once(uuid,integer,numeric,numeric,text,numeric) to authenticated;
commit;
