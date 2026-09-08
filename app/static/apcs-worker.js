const INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let runtime;
self.onmessage = async ({data}) => {
  if (!runtime || data.type !== 'run') return;
  const globals = runtime.globals.get('dict')();
  try {
    globals.set('_source', String(data.code));
    globals.set('_stdin', String(data.input || ''));
    await runtime.runPythonAsync(`
import sys, io, traceback
class _LimitedOutput(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 100000:
            raise RuntimeError('輸出超過本站 100000 字元上限')
        return super().write(text)
sys.stdin = io.StringIO(_stdin)
sys.stdout = _LimitedOutput()
sys.stderr = _LimitedOutput()
_failure = ''
try:
    exec(compile(_source, 'answer.py', 'exec'), {'__name__': '__main__'})
except SystemExit as error:
    if error.code not in (None, 0):
        _failure = traceback.format_exc()
except BaseException:
    _failure = traceback.format_exc()
`, {globals});
    self.postMessage({type:'result', output:String(runtime.runPython('sys.stdout.getvalue()', {globals})), error:String(globals.get('_failure') || '')});
  } catch(error) {
    self.postMessage({type:'result', output:'', error:String(error)});
  } finally { globals.destroy(); }
};
(async()=>{
  try { importScripts(INDEX + 'pyodide.js'); runtime = await loadPyodide({indexURL:INDEX}); self.postMessage({type:'ready'}); }
  catch(error) { self.postMessage({type:'load-error',error:String(error)}); }
})();
