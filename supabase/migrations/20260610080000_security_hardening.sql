-- Security hardening: restrict order UPDATE to staff only.
--
-- Previously `orders_staff_update` allowed `user_id = auth.uid()` which let
-- any authenticated user set their own order to "approved", bypassing payment
-- verification entirely.
--
-- User-initiated status transitions (e.g. awaiting_payment → verifying) now
-- go through the server function which uses the service-role client.

DROP POLICY IF EXISTS "orders_staff_update" ON public.orders;

CREATE POLICY "orders_staff_update"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (public.is_staff(auth.uid()));
