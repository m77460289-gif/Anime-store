-- Payment status is independent from order fulfillment.
-- Confirmation/refund must be recorded explicitly by an administrator.
DROP TRIGGER IF EXISTS orders_apply_status_accounting ON public.orders;
DROP FUNCTION IF EXISTS public.apply_order_status_accounting();
