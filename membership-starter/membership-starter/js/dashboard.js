const members=DB.getMembers(), tx=DB.getTransactions();
document.getElementById('totalMembers').textContent=members.length;
document.getElementById('totalPoints').textContent=members.reduce((s,m)=>s+Number(m.points||0),0).toLocaleString();
document.getElementById('redeemed').textContent=tx.filter(t=>t.kind==='redeem').length;
const rows=members.slice(-5).reverse().map(m=>`<tr><td><span class="person">${escapeHtml(m.name)}</span><span class="subtext">${escapeHtml(m.email||'No email')}</span></td><td>${m.id}</td><td><span class="tier">${DB.tier(m.points)}</span></td><td>${m.points}</td></tr>`).join('');
document.getElementById('recentMembers').innerHTML=rows||'<tr><td colspan="4">No members yet. Add your first member.</td></tr>';
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
