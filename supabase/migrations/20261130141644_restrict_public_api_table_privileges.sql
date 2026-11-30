-- Restrict anonymous clients to the storefront's explicitly public read model.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON TABLE
  public.categories,
  public.products,
  public.product_variants,
  public.reviews,
  public.shipping_methods
TO anon;

-- Profiles are created only by the trusted auth.users trigger.
REVOKE INSERT ON TABLE public.profiles FROM authenticated;

-- These privileges are not needed by browser clients and bypass row-level controls.
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;

-- New objects created by the project owner must be explicitly exposed and granted.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;
