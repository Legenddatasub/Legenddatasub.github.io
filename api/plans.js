export default async function handler(req,res){
 const services=["mtn_sme","mtn_gifting","airtel_sme","airtel_gifting","airtel_cg","glo_sme","glo_cg","glo_gifting","etisalat_sme","t2_sme"];
 let out=[];
 for(const s of services){
  try{
   const r=await fetch("https://api.gsubz.com/api/plans/?service="+s);
   const j=await r.json();
   const plans=j.plans||j.data||[];
   plans.forEach(p=>{
    const cost=Math.ceil(Number(p.api_price||p.price));
    if(!cost) return;
    let profit=cost<=500?50:cost<=1500?80:cost<=3000?120:200;
    let price=Math.ceil((cost+profit)/10)*10;
    let type=s.includes("sme")?"SME":s.includes("_cg")?"CGIFTING":"GIFTING";
    out.push({service:s,type,name:p.displayName,value:p.value,cost,price});
   });
  }catch(e){}
 }
 out.sort((a,b)=>a.price-b.price);
 res.json({plans:out});
}
