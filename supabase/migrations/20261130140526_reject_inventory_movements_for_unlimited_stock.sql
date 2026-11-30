-- Prevent inventory operations from converting NULL (unlimited) stock into a numeric quantity.
CREATE OR REPLACE FUNCTION public.adjust_inventory(
  p_item_type text,
  p_item_id uuid,
  p_movement_type text,
  p_quantity integer,
  p_reason text,
  p_note text DEFAULT NULL::text
)
RETURNS TABLE(stock_before integer, stock_after integer, quantity_delta integer)
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  v_before integer;
  v_after integer;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT (SELECT public.is_admin()) THEN
    RAISE EXCEPTION 'برای مدیریت موجودی دسترسی مدیر لازم است.';
  END IF;

  IF p_item_type NOT IN ('product','variant') THEN
    RAISE EXCEPTION 'نوع کالا معتبر نیست.';
  END IF;
  IF p_movement_type NOT IN ('inbound','outbound','adjustment') THEN
    RAISE EXCEPTION 'نوع عملیات انبار معتبر نیست.';
  END IF;
  IF p_quantity IS NULL OR p_quantity < 0 OR p_quantity > 1000000 THEN
    RAISE EXCEPTION 'تعداد باید عددی بین صفر تا یک میلیون باشد.';
  END IF;
  IF p_movement_type IN ('inbound','outbound') AND p_quantity < 1 THEN
    RAISE EXCEPTION 'تعداد ورود یا خروج باید حداقل یک باشد.';
  END IF;
  IF length(trim(coalesce(p_reason,''))) < 3 OR length(trim(coalesce(p_reason,''))) > 120 THEN
    RAISE EXCEPTION 'دلیل عملیات باید بین ۳ تا ۱۲۰ نویسه باشد.';
  END IF;
  IF length(coalesce(p_note,'')) > 1000 THEN
    RAISE EXCEPTION 'توضیحات نباید بیشتر از ۱۰۰۰ نویسه باشد.';
  END IF;

  IF p_item_type = 'product' THEN
    SELECT p.stock INTO v_before
    FROM public.products p
    WHERE p.id = p_item_id
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'محصول موردنظر پیدا نشد.';
    END IF;
  ELSE
    SELECT pv.stock INTO v_before
    FROM public.product_variants pv
    WHERE pv.id = p_item_id
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'تنوع محصول موردنظر پیدا نشد.';
    END IF;
  END IF;

  IF v_before IS NULL THEN
    RAISE EXCEPTION 'برای کالای با موجودی نامحدود امکان ثبت گردش انبار وجود ندارد.';
  END IF;

  IF p_movement_type = 'inbound' THEN
    v_after := v_before + p_quantity;
  ELSIF p_movement_type = 'outbound' THEN
    IF p_quantity > v_before THEN
      RAISE EXCEPTION 'موجودی برای خروج این تعداد کافی نیست.';
    END IF;
    v_after := v_before - p_quantity;
  ELSE
    v_after := p_quantity;
  END IF;

  PERFORM pg_catalog.set_config('niga.inventory_movement_type',p_movement_type,true);
  PERFORM pg_catalog.set_config('niga.inventory_reason',trim(p_reason),true);
  PERFORM pg_catalog.set_config('niga.inventory_note',coalesce(nullif(trim(coalesce(p_note,'')),''),''),true);
  PERFORM pg_catalog.set_config('niga.inventory_order_id','',true);

  IF p_item_type = 'product' THEN
    UPDATE public.products SET stock = v_after, updated_at = now() WHERE id = p_item_id;
  ELSE
    UPDATE public.product_variants SET stock = v_after, updated_at = now() WHERE id = p_item_id;
  END IF;

  RETURN QUERY SELECT v_before,v_after,v_after-v_before;
END;
$function$;
