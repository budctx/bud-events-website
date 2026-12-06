-- Owner-managed BU'D design gallery. No sample work, no public mutations.
begin;
create table if not exists bud_platform.site_designs (
 id uuid primary key default gen_random_uuid(),
 title text not null check (length(btrim(title)) between 2 and 100),
 image_url text not null check (length(image_url) between 12 and 500),
 description text not null default '' check (length(description) <= 280),
 sort_order integer not null default 0 check (sort_order between 0 and 999),
 visible boolean not null default false,
 created_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp()
);
create index if not exists site_designs_visible_order on bud_platform.site_designs(visible,sort_order,id);
alter table bud_platform.site_designs enable row level security;
revoke all on bud_platform.site_designs from public,anon,authenticated;
grant select,insert,update,delete on bud_platform.site_designs to service_role;

-- Public object delivery, but uploads are restricted to the server service role.
-- Images are not confidential; unpublished assets must not be linked publicly.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('bud-site-designs','bud-site-designs',true,4194304,array['image/png','image/jpeg','image/webp'])
 on conflict(id) do nothing;

create function public.bud_site_designs_public() returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'title',title,'imageUrl',image_url,'description',description)
  order by sort_order,created_at,id),'[]'::jsonb)
 from bud_platform.site_designs where visible;
$$;
create function public.bud_site_designs_owner(p_actor uuid,p_discord text) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
begin
 perform bud_platform.require_owner(p_actor,p_discord);
 return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'title',title,'imageUrl',image_url,'description',description,'sortOrder',sort_order,'visible',visible)
  order by sort_order,created_at,id),'[]'::jsonb) from bud_platform.site_designs);
end;
$$;
create function public.bud_site_design_command(p_actor uuid,p_discord text,p_operation uuid,p_kind text,p_body jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_prior bud_platform.owner_audit;v_id uuid;v_title text;v_image text;v_description text;v_sort integer;v_visible boolean;v_reason text;v_result jsonb;
begin
 perform bud_platform.require_owner(p_actor,p_discord);
 if p_actor is null or p_operation is null or p_kind not in ('designSave','designDelete') or p_body is null or jsonb_typeof(p_body)<>'object' then
  raise exception 'BUD_INVALID_REQUEST';
 end if;
 v_reason:=nullif(btrim(p_body->>'reason'),'');
 if v_reason is null or length(v_reason)<3 or length(v_reason)>300 then raise exception 'BUD_INVALID_REQUEST'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text||p_operation::text,29));
 select * into v_prior from bud_platform.owner_audit where actor=p_actor and operation_id=p_operation;
 if found then
  if v_prior.kind<>p_kind or v_prior.outcome->'request' is distinct from p_body then raise exception 'BUD_KEY_REUSED'; end if;
  return (v_prior.outcome-'request')||jsonb_build_object('replayed',true);
 end if;
 if p_kind='designSave' then
  if (select count(*) from bud_platform.site_designs)>=120 and nullif(p_body->>'id','') is null then raise exception 'BUD_INVALID_REQUEST'; end if;
  if nullif(p_body->>'id','') is not null and (p_body->>'id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then raise exception 'BUD_INVALID_REQUEST'; end if;
  v_title:=btrim(p_body->>'title');v_image:=p_body->>'imageUrl';v_description:=coalesce(p_body->>'description','');
  if v_title is null or length(v_title) not between 2 and 100 or v_image is null or length(v_image)>500 or
    v_image !~* '^https://[^/?#[:space:]]+/.+\.(png|jpg|jpeg|webp)(\?[^#[:space:]]*)?$' or
    length(v_description)>280 or (p_body->>'sortOrder') !~ '^[0-9]{1,3}$' or
    (p_body->>'visible') not in ('true','false') then raise exception 'BUD_INVALID_REQUEST'; end if;
  v_sort:=(p_body->>'sortOrder')::integer;v_visible:=(p_body->>'visible')::boolean;
  if v_sort>999 then raise exception 'BUD_INVALID_REQUEST'; end if;
  if nullif(p_body->>'id','') is not null then
   v_id:=(p_body->>'id')::uuid;
   update bud_platform.site_designs set title=v_title,image_url=v_image,description=v_description,sort_order=v_sort,
    visible=v_visible,updated_at=clock_timestamp() where id=v_id;
   if not found then raise exception 'BUD_RESOURCE_NOT_FOUND'; end if;
  else
   insert into bud_platform.site_designs(title,image_url,description,sort_order,visible)
    values(v_title,v_image,v_description,v_sort,v_visible) returning id into v_id;
  end if;
  v_result:=jsonb_build_object('id',v_id,'saved',true,'visible',v_visible,'replayed',false);
 else
  if (p_body->>'id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then raise exception 'BUD_INVALID_REQUEST'; end if;
  v_id:=(p_body->>'id')::uuid;
  delete from bud_platform.site_designs where id=v_id;
  if not found then raise exception 'BUD_RESOURCE_NOT_FOUND'; end if;
  v_result:=jsonb_build_object('id',v_id,'deleted',true,'replayed',false);
 end if;
 insert into bud_platform.owner_audit(actor,operation_id,kind,subject,reason,outcome)
 values(p_actor,p_operation,p_kind,v_id::text,v_reason,v_result||jsonb_build_object('request',p_body));
 return v_result;
end;
$$;
revoke all on function public.bud_site_designs_public(),public.bud_site_designs_owner(uuid,text),
 public.bud_site_design_command(uuid,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.bud_site_designs_public(),public.bud_site_designs_owner(uuid,text),
 public.bud_site_design_command(uuid,text,uuid,text,jsonb) to service_role;
commit;
