// Public settings of the KataGoVast website (these values are safe to publish).
export const SUPABASE_URL = "https://oufxjpnahaqmlbacrdds.supabase.co";
export const SUPABASE_KEY = "sb_publishable_57T8C7cWGIAhsk-Gcx46KA_FSDNYTLY";
export const API = `${SUPABASE_URL}/functions/v1/kgv/api`;
// 이용약관 판 (2026-11-26, policy.html): 회원이 다시 동의해야 하는 변경일 때만 올린다 — KataGo Cloud(index.html)와
// 바둑 복기 사이트(review/index.html)가 같이 읽는다(2026-12-21, 같은 계정이라 한쪽만 올리면 다른 쪽에서 묻지 않음).
export const TERMS_VERSION = 1;
