-- The December 12 event uses a single pass across Half VOM and VOM Live.
ALTER TABLE public.point_shop_products
  DROP CONSTRAINT point_shop_products_benefit_scope_check,
  ADD CONSTRAINT point_shop_products_benefit_scope_check
  CHECK (benefit_scope IN ('BUSKING', 'VOM_LIVE', 'ALL', 'HALF_VOM_OR_VOM_LIVE'));

INSERT INTO public.point_shop_products
  (code, title, description, benefit_scope, purchase_mode, sort_order)
VALUES
  ('ONE_TWO_DAY_20261212_FIRST_PRIORITY', '하프봄 또는 봄라이브 우선 참가권',
   '12월 12일 출석 1등 혜택입니다. 하프봄과 봄라이브 중 한 행사에 1회 우선 신청할 수 있습니다.',
   'HALF_VOM_OR_VOM_LIVE', 'ADMIN_GRANT_ONLY', 30),
  ('ONE_TWO_DAY_20261212_SECOND_FREE', '하프봄 또는 봄라이브 무료 참가권',
   '12월 12일 출석 2등 혜택입니다. 하프봄과 봄라이브 중 한 행사에 1회 무료로 참가할 수 있습니다.',
   'HALF_VOM_OR_VOM_LIVE', 'ADMIN_GRANT_ONLY', 31),
  ('ONE_TWO_DAY_20261212_THIRD_DISCOUNT70', '하프봄 또는 봄라이브 참가비 70% 할인권',
   '12월 12일 출석 3등 혜택입니다. 하프봄과 봄라이브 중 한 행사의 참가비를 1회 70% 할인받을 수 있습니다.',
   'HALF_VOM_OR_VOM_LIVE', 'ADMIN_GRANT_ONLY', 32)
ON CONFLICT (code) DO UPDATE SET benefit_scope = EXCLUDED.benefit_scope
WHERE point_shop_products.benefit_scope IS DISTINCT FROM EXCLUDED.benefit_scope;

-- Serialise eligible writes before assigning the official time. The existing
-- daily check-in uniqueness constraint still governs repeated requests.
CREATE FUNCTION private.vom_stamp_20261212_checkin() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(20261212, 1212);
  NEW.checked_in_at := pg_catalog.clock_timestamp();
  NEW.checkin_date := (NEW.checked_in_at AT TIME ZONE 'Asia/Seoul')::date;
  RETURN NEW;
END;
$$;

CREATE FUNCTION private.vom_issue_20261212_checkin_reward(target_member bigint) RETURNS void
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$
  WITH prizes(place, code) AS (VALUES
    (1, 'ONE_TWO_DAY_20261212_FIRST_PRIORITY'),
    (2, 'ONE_TWO_DAY_20261212_SECOND_FREE'),
    (3, 'ONE_TWO_DAY_20261212_THIRD_DISCOUNT70')
  ), catalog AS (
    SELECT p.id, prizes.place FROM prizes
    JOIN public.point_shop_products p ON p.code = prizes.code
  ), next_prize AS (
    SELECT c.id, c.place FROM catalog c
    WHERE NOT EXISTS (SELECT 1 FROM public.member_coupons held WHERE held.product_id = c.id)
    ORDER BY c.place LIMIT 1
  )
  INSERT INTO public.member_coupons (member_id, product_id, issued_note)
  SELECT m.id, n.id, '2026-12-12 원투데이 출석 이벤트 ' || n.place || '등'
  FROM public.members m CROSS JOIN next_prize n
  WHERE m.id = target_member AND m.is_active
    AND btrim(coalesce(m.role, '')) <> '모임장'
    AND NOT EXISTS (
      SELECT 1 FROM public.member_coupons held JOIN catalog c ON c.id = held.product_id
      WHERE held.member_id = m.id
    );
$$;

CREATE FUNCTION private.vom_award_20261212_checkin() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM private.vom_issue_20261212_checkin_reward(NEW.member_id);
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION private.vom_stamp_20261212_checkin(),
  private.vom_issue_20261212_checkin_reward(bigint), private.vom_award_20261212_checkin()
  FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;
GRANT EXECUTE ON FUNCTION private.vom_stamp_20261212_checkin(),
  private.vom_issue_20261212_checkin_reward(bigint), private.vom_award_20261212_checkin()
  TO service_role;

CREATE TRIGGER vom_stamp_20261212_checkin BEFORE INSERT ON public.member_daily_checkins
  FOR EACH ROW WHEN (NEW.checkin_date = DATE '2026-12-12')
  EXECUTE FUNCTION private.vom_stamp_20261212_checkin();

CREATE TRIGGER vom_award_20261212_checkin AFTER INSERT ON public.member_daily_checkins
  FOR EACH ROW WHEN (NEW.checkin_date = DATE '2026-12-12'
    AND NEW.checked_in_at >= TIMESTAMPTZ '2026-12-12 12:12:00+09'
    AND NEW.checked_in_at < TIMESTAMPTZ '2026-12-13 00:00:00+09')
  EXECUTE FUNCTION private.vom_award_20261212_checkin();

-- Trigger installation holds the table against concurrent writers until commit.
-- Pick up genuine earlier check-ins and preserve the coupon already granted.
DO $$
DECLARE entrant bigint;
BEGIN
  FOR entrant IN
    SELECT d.member_id FROM public.member_daily_checkins d
    WHERE d.checkin_date = DATE '2026-12-12'
      AND d.checked_in_at >= TIMESTAMPTZ '2026-12-12 12:12:00+09'
      AND d.checked_in_at < TIMESTAMPTZ '2026-12-13 00:00:00+09'
    ORDER BY d.checked_in_at, d.id
  LOOP
    PERFORM private.vom_issue_20261212_checkin_reward(entrant);
  END LOOP;
END;
$$;
