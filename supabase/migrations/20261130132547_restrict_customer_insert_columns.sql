-- Restrict customer inserts to fields supplied by the storefront.
-- Moderation, workflow, and accounting fields remain database/admin controlled.
REVOKE INSERT ON TABLE public.return_requests FROM anon, authenticated;
GRANT INSERT (id, order_id, order_item_id, user_id, request_type, quantity, reason, details, evidence_path)
  ON TABLE public.return_requests TO authenticated;

REVOKE INSERT ON TABLE public.support_messages FROM anon, authenticated;
GRANT INSERT (user_id, customer_name, customer_email, subject, message)
  ON TABLE public.support_messages TO authenticated;

REVOKE INSERT ON TABLE public.reviews FROM anon, authenticated;
GRANT INSERT (product_id, user_id, rating, comment, is_approved)
  ON TABLE public.reviews TO authenticated;
