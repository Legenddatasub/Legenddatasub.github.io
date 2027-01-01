export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"POST only"});
 const token=(req.headers.authorization||"").replace("Bearer ","");
 const u=await fetch(process.env.SUPABASE_URL+"/auth/v1/user",{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+token}});
 const user=await u.json();
 if(!user.id)return res.status(401).json({error:"Login first"});
 const {reference}=req.body||{};
 const v=await fetch("https://api.paystack.co/transaction/verify/"+reference,{headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY}});
 const pj=await v.json();
 if(!pj.status||pj.data.status!=="success")return res.status(400).json({error:"Payment not verified"});
 if(pj.data.metadata?.user_id!==user.id)return res.status(400).json({error:"Wrong user"});
 const amount=Math.floor(pj.data.amount/100);
 const r=await fetch(process.env.SUPABASE_URL+"/rest/v1/rpc/credit_wallet",{method:"POST",headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+process.env.SUPABASE_SERVICE_ROLE_KEY,"Content-Type":"application/json"},body:JSON.stringify({p_user:user.id,p_amount:amount,p_ref:reference})});
 const balance=await r.json();
 if(!r.ok)return res.status(500).json({error:"Wallet credit failed",details:balance});
 res.json({status:true,balance});
}
