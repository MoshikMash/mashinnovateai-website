// Rent division: envy-free prices that make the worst-off person as well off as possible
// (the maximin solution; Gal, Mash, Procaccia and Zick, Journal of the ACM, 2017).
// Among fair splits, negative prices are avoided whenever that is possible.
function splitRent(v,rent){
  const n=v.length,sum=a=>a.reduce((x,y)=>x+y,0),perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
  // 1. Give rooms to people so the total value is highest. room[i] is person i's room.
  let room,best=-Infinity;
  for(const p of perms([...v.keys()])){const s=sum(p.map((r,i)=>v[i][r]));if(s>best+1e-9){best=s;room=p}}
  // 2. No envy means gain[i] - gain[j] >= v[i][room j] - v[j][room j].
  //    lead = each person's smallest lead over the worst off; cap = the most each can gain before a price goes below zero.
  const lead=Array(n).fill(0),cap=room.map((r,i)=>v[i][r]);
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){const w=v[i][room[j]]-v[j][room[j]];lead[i]=Math.max(lead[i],w+lead[j]);cap[j]=Math.min(cap[j],cap[i]-w)}
  // 3. Raise the lowest gain as far as it can go, then share out anything left over.
  const total=best-rent;let low=(total-sum(lead))/n,gain;
  const most=Math.min(low,...cap.map((c,i)=>c-lead[i]));
  gain=lead.map(l=>l+low);
  if(most<low-1e-9&&sum(cap)>=total-1e-9){
    const floor=lead.map(l=>l+most),room4=sum(cap)-sum(floor),part=room4>1e-9?(total-sum(floor))/room4:0;
    gain=floor.map((f,i)=>f+part*(cap[i]-f));
  }
  return {room,price:room.map((r,i)=>v[i][r]-gain[i])};
}
if(typeof module!='undefined')module.exports=splitRent;
