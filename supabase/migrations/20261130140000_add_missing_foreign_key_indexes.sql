-- Add indexes for foreign-key columns that are not covered by an existing
-- leading-column index. This improves FK checks and common joins/deletes.
CREATE INDEX IF NOT EXISTS order_items_product_id_idx
  ON public.order_items (product_id);

CREATE INDEX IF NOT EXISTS order_items_variant_id_idx
  ON public.order_items (variant_id);

CREATE INDEX IF NOT EXISTS order_status_history_changed_by_idx
  ON public.order_status_history (changed_by);

CREATE INDEX IF NOT EXISTS orders_shipping_method_id_idx
  ON public.orders (shipping_method_id);

CREATE INDEX IF NOT EXISTS return_requests_order_id_idx
  ON public.return_requests (order_id);

CREATE INDEX IF NOT EXISTS reviews_user_id_idx
  ON public.reviews (user_id);

CREATE INDEX IF NOT EXISTS support_messages_user_id_idx
  ON public.support_messages (user_id);
