(function(root){
  class Runner {
    constructor(WorkerClass = root.Worker, loadMs = 60000, runMs = 5000) { this.WorkerClass=WorkerClass; this.loadMs=loadMs; this.runMs=runMs; this.pending=new Set(); }
    run(code,input) {
      return new Promise(resolve=>{
        let worker, timer, done=false;
        const finish=result=>{ if(done) return; done=true; clearTimeout(timer); worker?.terminate(); this.pending.delete(cancel); resolve(result); };
        const cancel=()=>finish({output:'',error:'執行已取消', infrastructure:true});
        try { worker=new this.WorkerClass('/static/apcs-worker.js'); } catch(error) { finish({output:'',error:String(error), infrastructure:true}); return; }
        this.pending.add(cancel);
        timer=setTimeout(()=>finish({output:'',error:'Python 載入逾時，請檢查網路後重試。', infrastructure:true}),this.loadMs);
        worker.onmessage=({data})=>{
          if(data.type==='ready') {clearTimeout(timer);timer=setTimeout(()=>finish({output:'',error:'TLE：超過本站每組測資 5 秒限制。',timedOut:true}),this.runMs);worker.postMessage({type:'run',code,input});}
          else if(data.type==='result') finish(data);
          else if(data.type==='load-error') finish({output:'',error:'Python 載入失敗：'+data.error, infrastructure:true});
        };
        worker.onerror=event=>finish({output:'',error:event.message || 'Python 執行程序失敗', infrastructure:true});
      });
    }
    cancel() { for(const cancel of [...this.pending]) cancel(); }
  }
  root.ApcsRunner=Runner;
  if(typeof module!=='undefined') module.exports=Runner;
})(typeof window!=='undefined'?window:globalThis);
