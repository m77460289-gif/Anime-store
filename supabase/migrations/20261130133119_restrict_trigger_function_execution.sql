-- Trigger functions are invoked by PostgreSQL triggers, not by client RPC calls.
-- Existing trigger bindings remain intact; only direct EXECUTE grants are removed.
REVOKE EXECUTE ON FUNCTION public.apply_order_payment_accounting() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.apply_order_status_accounting() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_return_request_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_return_request() FROM PUBLIC, anon, authenticated;
