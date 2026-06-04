
ALTER VIEW public.referral_leaderboard SET (security_invoker = true);

REVOKE EXECUTE ON FUNCTION public.credit_coins(UUID, BIGINT, TEXT, TEXT, UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.claim_daily_reward() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.calc_profile_completion() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_daily_reward() TO authenticated;
GRANT EXECUTE ON FUNCTION public.credit_coins(UUID, BIGINT, TEXT, TEXT, UUID) TO service_role;
