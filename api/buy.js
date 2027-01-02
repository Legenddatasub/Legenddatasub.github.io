export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"POST only"});
 const token=(req.headers.authorization||"").replace("Bearer ","");
 const u=await fetch(process.env.SUPABASE_URL+"/auth/v1/user",{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+token}});
 const user=await u.json();
 if(!user.id)return res.status(401).json({error:"Login first"});
 const {phone,service,value,type,amount}=req.body||{};
 let price,plan=value,amt="";
 if(type==="airtime"){price=Number(amount);plan=String(amount);amt=amount;}
 else{
  const r=await fetch("https://api.gsubz.com/api/plans/?service="+service);
  const j=await r.json();const p=(j.plans||[]).find(x=>String(x.value)===String(value));
  if(!p)return res.status(400).json({error:"Plan not found"});
  const cost=Math.ceil(Number(p.api_price||p.price));
  let profit=cost<=500?50:cost<=1500?80:cost<=3000?120:200;
  price=Math.ceil((cost+profit)/10)*10;
 }
 if(!price||price<10)return res.status(400).json({error:"Bad amount"});
 const reference="buy_"+Date.now()+"_"+Math.random().toString(36).slice(2,8);
 const headers={apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+process.env.SUPABASE_SERVICE_ROLE_KEY,"Content-Type":"application/json"};
 const d=await fetch(process.env.SUPABASE_URL+"/rest/v1/rpc/debit_wallet",{method:"POST",headers,body:JSON.stringify({p_user:user.id,p_amount:price,p_ref:reference,p_type:type})});
 const balance=await d.json();
 if(!d.ok||balance<0)return res.status(400).json({error:"Insufficient wallet balance"});
 const form=new FormData();
 form.append("serviceID",service);form.append("plan",plan);form.append("api",process.env.GSUBZ_API_KEY);
 form.append("amount",amt);form.append("phone",phone);form.append("requestID",reference);
 const g=await fetch("https://api.gsubz.com/api/pay/",{method:"POST",headers:{Authorization:"Bearer "+process.env.GSUBZ_API_KEY},body:form});
 const gj=await g.json();
 const ok=gj.status===true||gj.code==200||gj.status==="success";
 if(!ok){
  await fetch(process.env.SUPABASE_URL+"/rest/v1/rpc/refund_wallet",{method:"POST",headers,body:JSON.stringify({p_ref:reference})});
  return res.status(400).json({error:"Purchase failed, wallet refunded",details:gj});
 }
 await fetch(process.env.SUPABASE_URL+"/rest/v1/transactions?reference=eq."+reference,{method:"PATCH",headers,body:JSON.stringify({status:"success"})});
 res.json({status:true,balance,reference,details:gj});
}
