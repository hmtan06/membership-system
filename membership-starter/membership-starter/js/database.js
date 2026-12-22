// Simple browser storage for this starter demo. Replace with a real backend before launch.
const DB = {
  getMembers(){ return JSON.parse(localStorage.getItem('mh_members') || '[]'); },
  saveMembers(items){ localStorage.setItem('mh_members', JSON.stringify(items)); },
  getTransactions(){ return JSON.parse(localStorage.getItem('mh_transactions') || '[]'); },
  saveTransactions(items){ localStorage.setItem('mh_transactions', JSON.stringify(items)); },
  nextId(){ return 'MH' + String(Date.now()).slice(-6); },
  seed(){
    if(localStorage.getItem('mh_seeded')) return;
    const members={};
    this.saveMembers(members);
    this.saveTransactions([{id:1,memberId:'MH0001',memberName:'Jamie Lee',kind:'earn',amount:30,note:'Sample purchase',date:new Date().toISOString()}]);
    localStorage.setItem('mh_seeded','yes');
  }
};
DB.seed();
