// Records tools/tune.js to assets/music/an-evening-of-forever.mp3. Needs Windows and Chrome: node tools/render-music.js
const { spawn, spawnSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const out = path.join(__dirname, "../assets/music/an-evening-of-forever.mp3");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tune-")), wav = path.join(tmp, "tune.wav"), port = 9900 + Math.floor(Math.random() * 90);
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--user-data-dir=" + path.join(tmp, "chrome"), "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const sleep = (n) => new Promise((r) => setTimeout(r, n));

// Runs in the page: records eight bars at a time, lays the pieces end to end, evens out the volume
async function record() {
  const SR = 44100, PART = 8, TAIL = 7, parts = [];
  const probe = new OfflineAudioContext(2, 1, SR), total = window.ReceptionTune(probe, probe.destination, 1).bars * 2;
  for (let from = 0; from < total; from += PART) parts.push(from);
  const done = await Promise.all(parts.map(async (from) => {
    const oc = new OfflineAudioContext(2, SR * (PART * 2.4 + TAIL + (from + PART >= total ? 5 : 0)), SR);
    const tune = window.ReceptionTune(oc, oc.destination, 7 + from);
    let end = tune.play(from, from + PART, 0.1);
    const next = end - 0.1;
    if (from + PART >= total) end = tune.finish(end);
    return { next, end, buf: await oc.startRendering() };
  }));
  let at = 0, length = 0;
  done.forEach((p) => { p.at = at; length = at + p.end + 3.5; at += p.next; });
  const mix = new OfflineAudioContext(2, Math.ceil(length * SR), SR), soft = mix.createDynamicsCompressor();
  soft.threshold.value = -16; soft.ratio.value = 2.5; soft.attack.value = 0.02; soft.release.value = 0.4;
  soft.connect(mix.destination);
  done.forEach((p) => { const s = mix.createBufferSource(); s.buffer = p.buf; s.connect(soft); s.start(p.at); });
  const res = await mix.startRendering(), l = res.getChannelData(0), r = res.getChannelData(1), n = l.length, pcm = new Int16Array(n * 2);
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  for (let i = 0; i < n; i++) {
    const k = 0.75 / peak * 32767 * Math.min(1, (n - i) / (SR * 1.5));
    pcm[2 * i] = Math.round(l[i] * k); pcm[2 * i + 1] = Math.round(r[i] * k);
  }
  window.__pcm = new Uint8Array(pcm.buffer);
  return { bytes: window.__pcm.length, seconds: length, starts: done.map((p) => +p.at.toFixed(3)) };
}
const take = (from, to) => { let s = ""; const a = window.__pcm.subarray(from, to); for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); };

(async () => {
  let page;
  for (let i = 0; i < 80 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch (e) {} if (!page) await sleep(150); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (wait[d.id]) { wait[d.id](d.result || d.error); delete wait[d.id]; } };
  const send = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (!r.result || r.exceptionDetails) throw new Error(JSON.stringify(r)); return r.result.value; };
  await run(fs.readFileSync(path.join(__dirname, "tune.js"), "utf8") + ";1");
  const info = await run(`(${record})()`), chunks = [];
  for (let i = 0; i < info.bytes; i += 3e6) chunks.push(Buffer.from(await run(`(${take})(${i},${Math.min(info.bytes, i + 3e6)})`), "base64"));
  await send("Browser.close");
  const head = Buffer.alloc(44);
  head.write("RIFF", 0); head.writeUInt32LE(36 + info.bytes, 4); head.write("WAVEfmt ", 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22);
  head.writeUInt32LE(44100, 24); head.writeUInt32LE(176400, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(info.bytes, 40);
  fs.writeFileSync(wav, Buffer.concat([head, ...chunks]));
  console.log("recorded", info.seconds.toFixed(1) + "s", "parts start at", info.starts.join(" "));

  // Windows' own encoder makes the MP3
  const ps = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]; [void][Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime]; [void][Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime]
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()
$op=$m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'}
$ac=$m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress\`1'}
function Get-Result($o,$t){$k=$op.MakeGenericMethod($t).Invoke($null,@($o)); $k.Wait(); $k.Result}
$src=Get-Result ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:TUNE_WAV)) ([Windows.Storage.StorageFile])
$dir=Get-Result ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($env:TUNE_DIR)) ([Windows.Storage.StorageFolder])
$dst=Get-Result ($dir.CreateFileAsync('tune.mp3',[Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$pro=[Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Medium)
$pre=Get-Result ((New-Object Windows.Media.Transcoding.MediaTranscoder).PrepareFileTranscodeAsync($src,$dst,$pro)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if(-not $pre.CanTranscode){throw $pre.FailureReason}
$ac.MakeGenericMethod([double]).Invoke($null,@($pre.TranscodeAsync())).Wait()`;
  const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { env: Object.assign({}, process.env, { TUNE_WAV: wav, TUNE_DIR: tmp }), encoding: "utf8" });
  if (r.status) throw new Error(r.stderr || r.stdout);
  fs.copyFileSync(path.join(tmp, "tune.mp3"), out);
  console.log("wrote", path.basename(out), (fs.statSync(out).size / 1e6).toFixed(2) + " MB", "(working files in " + tmp + ")");
})().catch((e) => { console.error(e); process.exitCode = 1; chrome.kill(); }).then(() => process.exit());
