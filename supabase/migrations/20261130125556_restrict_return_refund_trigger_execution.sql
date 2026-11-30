-- This function is invoked by the return_requests_apply_refund trigger only.
-- Direct RPC execution is not part of the application API.
REVOKE EXECUTE ON FUNCTION public.apply_return_request_refund() FROM PUBLIC, anon, authenticated;
