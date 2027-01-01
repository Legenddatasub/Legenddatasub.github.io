export default function handler(req,res){
 res.json({
  paystackPublicKey:process.env.PAYSTACK_PUBLIC_KEY,
  supabaseUrl:process.env.SUPABASE_URL,
  supabaseKey:process.env.SUPABASE_ANON_KEY
 });
}
