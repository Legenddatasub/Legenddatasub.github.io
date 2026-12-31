export default async function handler(req,res){
 const services=["mtn_sme","mtn_gifting","airtel_sme","airtel_gifting","airtel_cg","glo_sme","glo_cg","glo_gifting","etisalat_sme","t2_sme"];
 let out=[];
 for(const s of services){
  try{
   const r=await fetch("https://api.gsubz.com/api/plans/?service="+s);
   const j=await r.json();
   const plans=j.plans||j.data||[];
   plans.forEach(p=>out.push({service:s,name:p.displayname||p.plan_name||p.description||p.title||p.size||p.value,value:p.value,cost:Number(p.api_price||p.price),price:Math.ceil(Number(p.api_price||p.price)+200, raw:p}));
  }catch(e){}
 }
 res.json({plans:out});
}
