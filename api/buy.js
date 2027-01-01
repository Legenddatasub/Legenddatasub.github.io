export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"POST only"});
 const {reference,phone,service,value,type,amount}=req.body||{};
 const v=await fetch("https://api.paystack.co/transaction/verify/"+reference,{headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY}});
 const pj=await v.json();
 if(!pj.status||pj.data.status!=="success")return res.status(400).json({error:"Payment not verified"});
 let expected,plan=value,amt="";
 if(type==="airtime"){expected=Number(amount)*100;plan="";amt=amount;}
 else{
  const r=await fetch("https://api.gsubz.com/api/plans/?service="+service);
  const j=await r.json();const p=(j.plans||[]).find(x=>String(x.value)===String(value));
  if(!p)return res.status(400).json({error:"Plan not found"});
  const cost=Math.ceil(Number(p.api_price||p.price));
  let profit=cost<=500?50:cost<=1500?80:cost<=3000?120:200;
  let price=Math.ceil((cost+profit)/10)*10;
  expected=price*100;
 }
 if(pj.data.amount<expected)return res.status(400).json({error:"Amount too small"});
 const form=new FormData();
 form.append("serviceID",service);form.append("plan",plan);form.append("api",process.env.GSUBZ_API_KEY);
 form.append("amount",amt);form.append("phone",phone);form.append("requestID",reference);
 const g=await fetch("https://api.gsubz.com/api/pay/",{method:"POST",headers:{Authorization:"Bearer "+process.env.GSUBZ_API_KEY},body:form});
 const gj=await g.json();
 res.json(gj);
}
