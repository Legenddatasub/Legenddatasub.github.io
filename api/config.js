export default function handler(req,res){
 res.json({paystackPublicKey:process.env.PAYSTACK_PUBLIC_KEY});
}
