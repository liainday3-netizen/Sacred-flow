import { useEffect, useRef, useState } from "react";
import { GATES } from "./data/gates.js";
import { startTone, setTone, setVolume, stopTone } from "./lib/audio.js";
import { connectEvm, connectSolana, disconnectWallet, watchWallet } from "./lib/wallet.js";
import { readWalletBalance } from "./lib/blockchain.js";

function Icon({ name }) {
  const paths = {
    sound: <><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></>,
    mute: <><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m17 9 5 6m0-6-5 6"/></>,
    wallet: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 8h18"/><path d="M16 14h.01"/></>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    orbit: <><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function App() {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const walletRef = useRef(null);
  const [activeGate, setActiveGate] = useState(GATES[0]);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolumeState] = useState(0.16);
  const [wallet, setWallet] = useState(null);
  const [walletBusy, setWalletBusy] = useState(false);
  const [walletError, setWalletError] = useState("");
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletBalanceLoading, setWalletBalanceLoading] = useState(false);
  const [sceneError, setSceneError] = useState("");
  const [audioError, setAudioError] = useState("");
  const [walletMenu, setWalletMenu] = useState(false);
 
  useEffect(() => {
    let disposed = false;
    import("./scene/createUniverse.js")
      .then(({ createUniverse }) => {
        if (disposed || !canvasRef.current) return;
        try {
          sceneRef.current = createUniverse(canvasRef.current, activeGate.color);
        } catch {
          setSceneError("This browser could not initialize WebGL. Try an updated browser with hardware acceleration enabled.");
        }
      })
      .catch(() => {
        if (!disposed) setSceneError("The 3D scene could not be loaded. Refresh the page or try an updated browser.");
      });
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setGate(activeGate.id, activeGate.color);
    if (soundOn) setTone(activeGate.tone);
  }, [activeGate, soundOn]);

  useEffect(() => {
    if (!wallet) { setWalletBalance(null); return; }
    let current = true;
    setWalletBalanceLoading(true);
    readWalletBalance(wallet)
      .then((balance) => { if (current) setWalletBalance(balance); })
      .catch(() => { if (current) setWalletBalance(null); })
      .finally(() => { if (current) setWalletBalanceLoading(false); });
    return () => { current = false; };
  }, [wallet?.family, wallet?.address, wallet?.chainId]);

  useEffect(() => {
    if (!wallet) return;
    const cleanup = watchWallet(wallet, setWallet);
    return cleanup;
  }, [wallet?.family, wallet?.address, wallet?.chainId]);

  useEffect(() => () => stopTone(), []);

  async function toggleSound() {
    try {
      if (soundOn) {
        stopTone();
        setSoundOn(false);
      } else {
        await startTone(activeGate.tone, volume);
        setSoundOn(true);
      }
    } catch (error) {
      setAudioError(error.message || "Audio could not start.");
    }
  }

  async function handleConnect(family) {
    setWalletBusy(true);
    setWalletError("");
    try {
      const connected = family === "solana" ? await connectSolana() : await connectEvm();
      walletRef.current = connected;
      setWallet(connected);
      setWalletBalance(null);
      setWalletMenu(false);
    } catch (error) {
      setWalletError(error.message || "Wallet connection failed.");
    } finally {
      setWalletBusy(false);
    }
  }

  async function handleDisconnect() {
    try { await disconnectWallet(walletRef.current || wallet); }
    catch (error) { setWalletError(error.message || "Wallet disconnect failed."); }
    walletRef.current = null;
    setWallet(null);
    setWalletBalance(null);
  }

  function selectGate(gate) {
    setActiveGate(gate);
   }

  return (
    <main className="universe-shell">
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Sacred Flow home">
          <span className="brand-mark"><Icon name="orbit" /></span>
          <span><b>SACRED FLOW</b><small>GEOMETRY UNIVERSE</small></span>
        </a>
        <div className="top-meta"><span className="live-dot" /> AN IMMERSIVE FIELD OF FORM & SOUND</div>
        <div className="top-actions">
          <button className={soundOn ? "icon-button active" : "icon-button"} onClick={toggleSound} aria-label={soundOn ? "Mute ambient tone" : "Play ambient tone"} title={soundOn ? "Mute ambient tone" : "Play ambient tone"}><Icon name={soundOn ? "sound" : "mute"} /></button>
          <div className="wallet-wrap">
            {wallet ? (
              <button className="wallet-button connected" onClick={() => setWalletMenu(!walletMenu)}><span className="wallet-indicator" />{wallet.shortAddress}<span className="wallet-chain">{wallet.network}</span></button>
            ) : (
              <button className="wallet-button" onClick={() => setWalletMenu(!walletMenu)}><Icon name="wallet" /> CONNECT WALLET</button>
            )}
            {walletMenu && <div className="wallet-popover">
              <div className="popover-heading">{wallet ? "CONNECTED IDENTITY" : "CONNECT A WALLET"}<button onClick={() => setWalletMenu(false)} aria-label="Close wallet menu"><Icon name="close" /></button></div>
              {wallet ? <><p className="wallet-full">{wallet.address}</p><p className="wallet-network">{wallet.family.toUpperCase()} · {wallet.network}</p><p className="wallet-network">{walletBalanceLoading ? "Reading native balance…" : walletBalance ? `BALANCE · ${walletBalance.amount} ${walletBalance.symbol}` : "Native balance unavailable · check RPC or network settings"}</p>{wallet.explorer && <a className="explorer-link" href={`${wallet.explorer}/account/${wallet.address}`} target="_blank" rel="noreferrer">VIEW ON EXPLORER <Icon name="arrow" /></a>}<button className="disconnect-button" onClick={handleDisconnect}>DISCONNECT</button></> : <><button className="wallet-option" disabled={walletBusy} onClick={() => handleConnect("solana")}><b>Solana</b><span>Phantom and compatible wallets</span></button><button className="wallet-option" disabled={walletBusy} onClick={() => handleConnect("evm")}><b>EVM / Base</b><span>MetaMask, Coinbase Wallet and compatible</span></button></>}
              {walletError && <p className="wallet-error" role="alert">{walletError}</p>}
              <p className="wallet-note">Self-custody connection only. This experience never requests a seed phrase or sends transactions.</p>
            </div>}
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span /> SEVEN GATES · ONE CONTINUUM</div>
          <h1>Enter the<br/><em>Sacred Flow.</em></h1>
          <p className="hero-description">A living universe of crystalline form, ancient pattern and ambient sound. Move through seven gates — each a different expression of the same unfolding.</p>
          <div className="hero-actions">
            <button className="primary-cta" onClick={() => document.getElementById("gates")?.scrollIntoView({ behavior: "smooth" })}>EXPLORE THE GATES <Icon name="arrow" /></button>
            <span className="hero-note">AN EXPERIENCE IN PRESENCE</span>
          </div>
        </div>
        <div className="scene-frame">
          <canvas ref={canvasRef} aria-label="Interactive 3D sacred geometry universe. Drag to rotate; pinch or scroll to zoom." />
          <div className="scene-controls" aria-label="3D view controls">
            <button type="button" onClick={() => sceneRef.current?.zoomIn()} aria-label="Zoom in" title="Zoom in">+</button>
            <button type="button" onClick={() => sceneRef.current?.zoomOut()} aria-label="Zoom out" title="Zoom out">−</button>
            <button type="button" onClick={() => sceneRef.current?.resetView()} aria-label="Reset 3D view" title="Reset view">↺</button>
          </div>
          <div className="scene-interaction-hint">DRAG TO ROTATE · PINCH / SCROLL TO ZOOM</div>
          {sceneError && <div className="scene-fallback" role="status">{sceneError}</div>}
          <div className="scene-label scene-label-top"><span>FIG. 01</span> · THE LIVING LATTICE</div>
          <div className="scene-label scene-label-bottom"><span>FORM / FIELD / FLOW</span><i>◌</i></div>
          <div className="scene-crosshair" aria-hidden="true">✧</div>
        </div>
        <div className="hero-index"><span>01</span><span className="index-line"/><span>07</span></div>
      </section>

      <section className="gate-section" id="gates">
        <div className="section-heading"><div><div className="eyebrow">THE SEVENFOLD PATH</div><h2>Seven gates.<br/><em>One unfolding.</em></h2></div><p>Each world is a threshold into a different language of geometry. The sequence builds from elemental foundations toward the final convergence.</p></div>
        <div className="gate-grid">
          {GATES.map((gate) => <button key={gate.id} className={activeGate.id === gate.id ? "gate-card selected" : "gate-card"} style={{ "--gate-color": gate.color }} onClick={() => selectGate(gate)}>
            <span className="gate-number">{gate.number}</span><span className="gate-symbol">{gate.id === "one" ? "✧" : gate.id === "crystal" ? "⬡" : gate.id === "ether" ? "◉" : gate.id === "air" ? "〰" : gate.id === "fire" ? "△" : gate.id === "water" ? "◌" : "◇"}</span>
            <span className="gate-name">{gate.name}</span><span className="gate-subtitle">{gate.subtitle}</span><span className="gate-element">{gate.element}</span><span className="gate-open">ENTER <Icon name="arrow" /></span>
          </button>)}
        </div>
        <div className="gate-detail" style={{ "--gate-color": activeGate.color }}>
          <div className="detail-index">{activeGate.number} / 07</div><div><div className="detail-kicker">CURRENT THRESHOLD</div><h3>{activeGate.name} <span>— {activeGate.subtitle}</span></h3><p>{activeGate.description}</p></div>
          <div className="detail-tone"><span>AMBIENT TONE</span><b>{activeGate.tone} <small>Hz</small></b><span>SYMBOLIC SOUND DESIGN</span></div>
        </div>
      </section>

      <section className="sound-section">
        <div className="sound-orbit"><div className="sound-orbit-inner">♪</div><span className="orbit-dot dot-a"/><span className="orbit-dot dot-b"/></div>
        <div className="sound-copy"><div className="eyebrow">THE RESONANCE CHAMBER</div><h2>Let the form<br/><em>become sound.</em></h2><p>Seven generated ambient tones accompany the seven gates. Choose a threshold and let its frequency become part of the atmosphere. Sound begins only when you choose to play.</p>
          <div className="frequency-row"><span>MASTER VOLUME</span><input aria-label="Master volume" type="range" min="0.02" max="0.35" step="0.01" value={volume} onChange={e => { const next = Number(e.target.value); setVolumeState(next); setVolume(next); }} /><b>{Math.round(volume * 100)}%</b></div>
          <button className={soundOn ? "sound-toggle playing" : "sound-toggle"} onClick={toggleSound} aria-pressed={soundOn}>{soundOn ? "PAUSE AMBIENCE" : "ACTIVATE AMBIENCE"} <span>{soundOn ? "Ⅱ" : "▶"}</span></button>
          {audioError && <small className="wallet-error" role="alert">{audioError}</small>}
          <small className="sound-disclaimer">Creative ambient tones only — not a medical or therapeutic treatment.</small>
        </div>
      </section>

      <footer className="footer"><div className="footer-brand">SACRED FLOW <span>·</span> GEOMETRY UNIVERSE</div><p>Seven forms. Seven tones. One unfolding.</p><div className="footer-status"><span/> WALLET CONNECTION OPTIONAL · NO TRANSACTIONS</div></footer>
    </main>
  );
}
