CREATE OR REPLACE FUNCTION public.validate_return_request()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  v_order_user uuid;
  v_order_status text;
  v_item_order uuid;
  v_item_quantity integer;
BEGIN
  SELECT o.user_id, o.status
    INTO v_order_user, v_order_status
    FROM public.orders o
    WHERE o.id = new.order_id;

  IF NOT FOUND OR v_order_user <> new.user_id OR new.user_id <> (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'درخواست فقط برای سفارش متعلق به حساب خودتان مجاز است.';
  END IF;

  IF new.evidence_path IS NOT NULL
     AND new.evidence_path !~ (
       '^' || new.user_id::text || '/' || new.id::text || '/evidence[.](jpg|png|webp)$'
     ) THEN
    RAISE EXCEPTION 'مسیر مدرک مرجوعی با حساب و شناسه درخواست مطابقت ندارد.';
  END IF;

  IF lower(coalesce(v_order_status,'')) IN ('cancelled','canceled') THEN
    RAISE EXCEPTION 'برای سفارش لغوشده امکان ثبت درخواست وجود ندارد.';
  END IF;

  SELECT oi.order_id, oi.quantity
    INTO v_item_order, v_item_quantity
    FROM public.order_items oi
    WHERE oi.id = new.order_item_id;

  IF NOT FOUND OR v_item_order <> new.order_id THEN
    RAISE EXCEPTION 'کالای انتخاب‌شده متعلق به این سفارش نیست.';
  END IF;

  IF new.quantity > v_item_quantity THEN
    RAISE EXCEPTION 'تعداد درخواستی از تعداد خریداری‌شده بیشتر است.';
  END IF;

  RETURN new;
END;
$function$;
