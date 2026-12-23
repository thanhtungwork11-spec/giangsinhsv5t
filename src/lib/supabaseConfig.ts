// Cấu hình kết nối Supabase dùng chung cho cả CLB 5SS UET.
// Ưu tiên biến môi trường (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY);
// nếu trống sẽ dùng project công khai bên dưới (chỉ dùng publishable key, an toàn với RLS).
// TUYỆT ĐỐI không điền service_role / secret key vào đây.
export const PUBLIC_SUPABASE_URL = 'https://eexdivsefymmiolkknss.supabase.co';
export const PUBLIC_SUPABASE_ANON_KEY = 'sb_publishable_QeK8wkRXQnxyVj5j_ifDNA_hFb2hwAg';
