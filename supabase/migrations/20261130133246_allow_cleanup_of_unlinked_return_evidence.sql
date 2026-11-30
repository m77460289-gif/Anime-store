CREATE POLICY "Customers delete unlinked own return evidence"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'niga-return-evidence'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND NOT EXISTS (
    SELECT 1
    FROM public.return_requests rr
    WHERE rr.evidence_path = storage.objects.name
      AND rr.user_id = (select auth.uid())
  )
);
