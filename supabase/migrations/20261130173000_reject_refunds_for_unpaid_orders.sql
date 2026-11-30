-- A return refund is an accounting record for money already received.
-- Never mark an unpaid order as refunded or partially refunded.
CREATE OR REPLACE FUNCTION public.apply_return_request_refund()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
  v_gross numeric(14,2);
  v_discount_share numeric(14,2);
  v_refund numeric(14,2);
  v_remaining numeric(14,2);
  v_new_refunded numeric(14,2);
  v_all_items_returned boolean;
  v_returned_quantity integer;
BEGIN
  IF new.status <> 'approved'
     OR old.status = 'approved'
     OR new.request_type <> 'return'
     OR new.refunded_at IS NOT NULL THEN
    RETURN new;
  END IF;

  IF (SELECT auth.uid()) IS NULL OR NOT (SELECT public.is_admin()) THEN
    RAISE EXCEPTION 'فقط مدیر می‌تواند بازپرداخت مرجوعی را نهایی کند.';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = new.order_id
  FOR UPDATE;

  IF NOT FOUND OR v_order.status IN ('cancelled', 'returned') THEN
    RAISE EXCEPTION 'سفارش برای ثبت بازپرداخت معتبر نیست.';
  END IF;

  IF v_order.payment_status IS NULL
     OR v_order.payment_status NOT IN ('paid', 'partially_refunded') THEN
    RAISE EXCEPTION 'برای سفارش پرداخت‌نشده امکان ثبت بازپرداخت وجود ندارد.';
  END IF;

  SELECT * INTO v_item
  FROM public.order_items
  WHERE id = new.order_item_id AND order_id = new.order_id
  FOR UPDATE;

  IF NOT FOUND OR new.quantity < 1 OR new.quantity > v_item.quantity THEN
    RAISE EXCEPTION 'کالای مرجوعی یا تعداد آن معتبر نیست.';
  END IF;

  SELECT COALESCE(SUM(rr.quantity), 0)::integer
  INTO v_returned_quantity
  FROM public.return_requests rr
  WHERE rr.order_item_id = new.order_item_id
    AND rr.request_type = 'return'
    AND rr.status = 'approved'
    AND rr.refunded_at IS NOT NULL
    AND rr.id <> new.id;

  IF v_returned_quantity + new.quantity > v_item.quantity THEN
    RAISE EXCEPTION 'تعداد مرجوعی از تعداد خریداری‌شده بیشتر می‌شود.';
  END IF;

  v_gross := ROUND(v_item.unit_price * new.quantity, 2);
  v_discount_share := CASE
    WHEN v_order.subtotal > 0
      THEN ROUND(v_order.discount_amount * v_gross / v_order.subtotal, 2)
    ELSE 0
  END;
  v_refund := GREATEST(0, v_gross - v_discount_share);
  v_remaining := GREATEST(0, v_order.total - COALESCE(v_order.refunded_amount, 0));
  v_refund := LEAST(v_refund, v_remaining);
  v_new_refunded := COALESCE(v_order.refunded_amount, 0) + v_refund;

  UPDATE public.return_requests
  SET refund_amount = v_refund, refunded_at = NOW()
  WHERE id = new.id;

  SELECT NOT EXISTS (
    SELECT 1
    FROM public.order_items oi
    WHERE oi.order_id = new.order_id
      AND COALESCE((
        SELECT SUM(rr.quantity)
        FROM public.return_requests rr
        WHERE rr.order_item_id = oi.id
          AND rr.request_type = 'return'
          AND rr.status = 'approved'
          AND rr.refunded_at IS NOT NULL
      ), 0) < oi.quantity
  ) INTO v_all_items_returned;

  UPDATE public.orders
  SET refunded_amount = v_new_refunded,
      payment_status = CASE
        WHEN v_new_refunded >= total THEN 'refunded'
        ELSE 'partially_refunded'
      END,
      status = CASE
        WHEN v_all_items_returned THEN 'returned'
        ELSE 'partially_returned'
      END
  WHERE id = new.order_id;

  RETURN new;
END;
$function$;
