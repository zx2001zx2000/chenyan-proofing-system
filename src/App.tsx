import React, { useState, useEffect, useRef } from "react";

// 👑 已為您永久寫死專屬 API 網址
const API_URL = "https://script.google.com/macros/s/AKfycbwQVg5AThydVG62Gti7cN-X1Dntv_lfq8oJFJkarQ9jSkMUhULgkO07GIVJIWN9Py0YFw/exec";

const GLOBAL_STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
  body, html { background-color: #080808; color: #fff; width: 100%; height: 100%; overflow: hidden; user-select: none; }
  
  .viewport-modal { position: fixed; inset: 0; display: flex; justify-content: center; align-items: center; background: #080808; z-index: 1000; padding: 20px; }
  
  .brand-logo-text { font-family: "Montserrat", "Helvetica Neue", sans-serif; font-weight: 700; font-size: 3.2rem; letter-spacing: 5px; color: #d4af37; margin-bottom: 6px; text-align: center; }
  .brand-subtitle { font-size: 0.72rem; font-weight: 600; letter-spacing: 1.5px; color: #888; margin-bottom: 25px; text-align: center; }
  .brand-logo-text-small { font-family: "Montserrat", "Helvetica Neue", sans-serif; font-weight: 700; font-size: 1.1rem; letter-spacing: 2px; color: #d4af37; }
  .brand-title { color: #d4af37; letter-spacing: 2px; margin-bottom: 20px; font-weight: bold; border-bottom: 1px solid #222; padding-bottom: 15px; }
  
  .login-box { width: 100%; max-width: 460px; padding: 40px; background-color: #121212; border: 1px solid #222; border-radius: 8px; box-shadow: 0 20px 50px rgba(0,0,0,0.9); text-align: center; }
  .login-input { width: 100%; padding: 12px; background: #000; border: 1px solid #333; color: #fff; border-radius: 4px; outline: none; font-size: 0.95rem;}
  .login-input:focus { border-color: #d4af37; }
  .login-btn { padding: 12px 20px; background: #d4af37; color: #000; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; transition: 0.2s; white-space: nowrap; font-size: 0.95rem; }
  .login-btn:hover:not(:disabled) { background: #f1c40f; }
  .login-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .copy-link-btn { padding: 12px 20px; background: #1a1a1a; color: #d4af37; border: 1px solid #333; border-radius: 4px; font-weight: bold; cursor: pointer; transition: 0.2s; white-space: nowrap; font-size: 0.95rem;}
  .copy-link-btn:hover { background: #222; border-color: #d4af37; }
  .copy-link-btn.success-border { border-color: #4CAF50; color: #4CAF50; background: #112211; }
  .legal-content { font-size: 0.9rem; color: #bbb; line-height: 1.8; margin-bottom: 20px; }
  
  /* CSS Grid 三段死鎖佈局 */
  .app-grid-shell { display: grid; grid-template-rows: auto 1fr auto; width: 100vw; height: 100vh; background: #080808; overflow: hidden; }
  .header-bar { padding: 15px 30px; background: #0c0c0c; border-bottom: 1px solid #1a1a1a; display: flex; justify-content: space-between; align-items: center; z-index: 10; }
  
  /* 🔥 修復關鍵：加回 perspective: 2500px，啟動 3D 景深 */
  .stage-center-area { display: flex; justify-content: center; align-items: center; width: 100%; height: 100%; padding: 15px 20px; overflow: hidden; perspective: 2500px; }
  .album-book-container { position: relative; display: flex; width: 84vw; max-width: 960px; max-height: 70vh; box-shadow: 0 35px 70px rgba(0,0,0,0.95); transition: aspect-ratio 0.3s ease; }
  
  .footer-controls-area { padding: 15px 20px 25px 20px; background: #080808; display: flex; justify-content: center; align-items: center; gap: 15px; z-index: 10; }
  
  .logout-btn { background: transparent; color: #777; border: 1px solid #333; padding: 6px 16px; border-radius: 20px; cursor: pointer; transition: 0.2s; font-weight: bold; }
  .logout-btn:hover { color: #fff; border-color: #fff; }
  .page-btn { padding: 12px 25px; background: #1a1a1a; color: #ccc; border: 1px solid #333; border-radius: 30px; cursor: pointer; font-size: 0.9rem; font-weight: bold; transition: 0.2s; min-width: 110px; }
  .page-btn:hover:not(:disabled) { background: #252525; color: #fff; border-color: #555; }
  .page-btn:disabled { opacity: 0.25; cursor: not-allowed; }
  .page-indicator { text-align: center; min-width: 180px; letter-spacing: 1px; color: #aaa; font-weight: bold; font-size: 0.9rem; }
  .finish-btn { padding: 12px 28px; background: #4CAF50; color: #fff; border: none; border-radius: 30px; cursor: pointer; font-size: 0.95rem; font-weight: bold; transition: 0.2s; min-width: 120px; box-shadow: 0 4px 15px rgba(76,175,80,0.3); }
  .finish-btn:hover { background: #43A047; transform: scale(1.04); }
  
  .album-page-base { position: absolute; top: 0; bottom: 0; width: 50%; background: #fff; overflow: hidden; display: flex; justify-content: center; align-items: center; }
  .base-left { left: 0; border-radius: 3px 0 0 3px; }
  .base-right { right: 0; border-radius: 0 3px 3px 0; }
  .album-flipper { position: absolute; top: 0; bottom: 0; width: 50%; transform-style: preserve-3d; z-index: 30; transition: transform 0.8s cubic-bezier(0.645,0.045,0.355,1); }
  .flipping-next { right: 0; transform-origin: left center; }
  .flipping-prev { left: 0; transform-origin: right center; }
  .flipping-next.active { transform: rotateY(-180deg); }
  .flipping-prev.active { transform: rotateY(180deg); }
  .flipper-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; background: #fff; overflow: hidden; display: flex; justify-content: center; align-items: center; }
  .flipping-next .flipper-front { border-radius: 0 3px 3px 0; }
  .flipping-next .flipper-back { transform: rotateY(180deg); border-radius: 3px 0 0 3px; }
  .flipping-prev .flipper-front { border-radius: 3px 0 0 3px; }
  .flipping-prev .flipper-back { transform: rotateY(-180deg); border-radius: 0 3px 3px 0; }
  .blank-page { width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; color: #666; font-style: italic; background: #0a0a0a; }
  .cover-spine { position: absolute; left: 0; top: 0; bottom: 0; width: 20px; background: linear-gradient(to right, rgba(255,255,255,0.5), rgba(0,0,0,0.12) 35%, rgba(0,0,0,0.25) 100%); z-index: 10; pointer-events: none; }
  .shadow-left-edge { position: absolute; left: 0; top: 0; bottom: 0; width: 35px; background: linear-gradient(to right, rgba(0,0,0,0.35), transparent); z-index: 10; pointer-events: none; }
  .shadow-right-edge { position: absolute; right: 0; top: 0; bottom: 0; width: 35px; background: linear-gradient(to left, rgba(0,0,0,0.35), transparent); z-index: 10; pointer-events: none; }
  
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); backdrop-filter: blur(6px); display: flex; justify-content: center; align-items: center; z-index: 9999; }
  .final-modal-box { position: relative; background: #121212; border: 1px solid #282828; padding: 40px; border-radius: 12px; width: 90%; max-width: 680px; box-shadow: 0 30px 60px rgba(0,0,0,0.95); }
  .close-modal-btn { position: absolute; top: 20px; right: 20px; background: transparent; border: none; color: #666; font-size: 22px; cursor: pointer; transition: 0.2s; }
  .close-modal-btn:hover { color: #fff; transform: scale(1.1); }
  .action-cards-container { display: flex; gap: 20px; margin-top: 20px; }
  @media (max-width: 768px) { .action-cards-container { flex-direction: column; } .album-book-container { width: 94vw; } }
  .action-card { flex: 1; background: #080808; border: 1px solid #1f1f1f; padding: 25px; border-radius: 8px; text-align: left; display: flex; flex-direction: column; }
  .card-title { margin-bottom: 8px; font-size: 1.05rem; }
  .card-desc { color: #999; font-size: 0.85rem; line-height: 1.5; margin-bottom: 20px; flex: 1; }
  .feedback-textarea { width: 100%; height: 85px; background: #141414; border: 1px solid #333; color: #fff; padding: 10px; border-radius: 4px; resize: none; margin-bottom: 15px; outline: none; font-size: 0.9rem; line-height: 1.4; }
  .feedback-textarea:focus { border-color: #d4af37; }
  .copy-btn { width: 100%; padding: 12px; background: #d4af37; color: #000; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; transition: 0.2s; }
  .copy-btn.outline { background: transparent; color: #ccc; border: 1px solid #444; }
  .copy-btn:hover { background: #f1c40f; color: #000; border-color: #f1c40f; }
  .copy-btn.success { background: #4CAF50 !important; color: #fff !important; }
  .copy-btn.success-outline { background: #4CAF50 !important; border-color: #4CAF50 !important; color: #fff !important; }
`;

interface Photo { id: string; name: string; url: string; }

export default function App() {
  const [folderId, setFolderId] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [gatePassed, setGatePassed] = useState(false);

  const [albumSpreadIndex, setAlbumSpreadIndex] = useState(0);
  const [flipState, setFlipState] = useState<{ direction: "next" | "prev"; from: number; to: number; active: boolean; } | null>(null);

  const [showFinalUI, setShowFinalUI] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [copyStatus, setCopyStatus] = useState<"approve" | "feedback" | "link" | null>(null);

  const maxSpreads = Math.max(0, photos.length - 1);
  const albumRef = useRef<HTMLDivElement>(null);

  const is8x6 = photos.some(p => (p.name || "").toLowerCase().includes("8x6")) || folderId.toLowerCase().includes("8x6");
  const dynamicAspectRatio = is8x6 ? (16 / 6) : 2;

  const checkIsSinglePage = (photo: Photo | null, pageIdx: number) => {
    if (!photo) return false;
    const n = (photo.name || "");
    if (pageIdx === 0) {
      if (n.includes("展示盒") || n.includes("8x6")) return true;
      if (n.includes("水晶相冊") && (n.includes("8吋") || n.includes("10吋"))) return false;
      if (n.includes("封面") && !n.includes("封底")) return true;
    }
    if (pageIdx === photos.length - 1 && n.includes("封底") && !n.includes("封面")) return true;
    return false;
  };

  const fetchPhotos = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true); setError("");
    try {
      const response = await fetch(`${API_URL}?folder=${encodeURIComponent(id.trim())}`);
      const rawData: Photo[] = await response.json();
      if ((rawData as any).error) throw new Error((rawData as any).error);
      
      const sortedData = [...rawData].sort((a, b) => {
        const getWeight = (filename = "") => {
          const n = filename.toLowerCase();
          if (n.includes("封面") || n.startsWith("000")) return -999999;
          if (n.includes("封底")) return 999999;
          const match = filename.match(/_(\d+)/);
          return (match && match[1]) ? parseInt(match[1], 10) : 0;
        };
        return getWeight(a.name) - getWeight(b.name);
      });

      setPhotos(sortedData);
      setAlbumSpreadIndex(0);
      setFlipState(null);
      setShowFinalUI(false);
      setFeedbackText("");
    } catch (err: any) {
      setError(err.message || "連線失敗，請確認案號或稍後再試。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get("id");
    if (urlId) { setFolderId(urlId); fetchPhotos(urlId); }
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPhotos(folderId);
  };

  const handleCopyLink = () => {
    if (!folderId.trim()) { setError("請先輸入案號，才能產生專屬連結喔！"); return; }
    setError("");
    const directLink = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(folderId.trim())}`;
    navigator.clipboard.writeText(directLink).then(() => {
      setCopyStatus("link");
      setTimeout(() => setCopyStatus(null), 2500);
    });
  };

  const handlePageChange = (newIndex: number) => {
    if (newIndex === albumSpreadIndex || flipState) return;
    const direction = newIndex > albumSpreadIndex ? "next" : "prev";
    setFlipState({ direction, from: albumSpreadIndex, to: newIndex, active: false });
    
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setFlipState(prev => prev ? { ...prev, active: true } : null));
    });
    setTimeout(() => { setAlbumSpreadIndex(newIndex); setFlipState(null); }, 800);
  };

  const handleCopyText = (type: "approve" | "feedback") => {
    let textToCopy = "";
    if (type === "approve") {
      textToCopy = `【CHEN YAN 相冊線上校稿確認】\n案號：${folderId}\n狀態：✅ 排版確認無誤，請安排印務製作，謝謝！`;
    } else {
      if (!feedbackText.trim()) { alert("請先填寫您希望更換或微調的內容喔！"); return; }
      textToCopy = `【CHEN YAN 相冊校稿調整需求】\n案號：${folderId}\n狀態：⚠️ 希望更換或微調\n\n📌 客戶說明：\n${feedbackText}`;
    }
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopyStatus(type);
      setTimeout(() => setCopyStatus(null), 3000);
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gatePassed || photos.length === 0 || showFinalUI) return;
      if (e.code === "ArrowRight") handlePageChange(Math.min(maxSpreads, albumSpreadIndex + 1));
      if (e.code === "ArrowLeft") handlePageChange(Math.max(0, albumSpreadIndex - 1));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gatePassed, albumSpreadIndex, maxSpreads, flipState, photos.length, showFinalUI]);

  const getIndicatorLabel = () => {
    const p = photos[albumSpreadIndex];
    if (!p) return "";
    const n = p.name || "";
    if (albumSpreadIndex === 0) return checkIsSinglePage(p, 0) ? "Cover 封面" : "Cover 封面與封底";
    if (albumSpreadIndex === photos.length - 1 && n.includes("封底")) return "Back Cover 封底";
    
    const match = n.match(/_(\d+)/);
    return match ? `Spread ${match[1]} 跨頁` : `Spread ${albumSpreadIndex} 跨頁`;
  };

  if (photos.length === 0) {
    return (
      <React.Fragment>
        <style>{GLOBAL_STYLES}</style>
        <div className="viewport-modal">
          <div className="login-box">
            <h1 className="brand-logo-text">CHEN YAN</h1>
            <p className="brand-subtitle">INTERNATIONAL CULTURE & ENTERTAINMENT</p>
            <p className="text-gray text-sm mb-6 mt-4">Album Layout Proofing / 頂級實體相冊線上校稿</p>
            
            <form onSubmit={handleManualSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              <input className="login-input" value={folderId} onChange={e => setFolderId(e.target.value)} placeholder="輸入案號 (e.g. SGP-051425-049)" />
              <div style={{ display: "flex", gap: "10px" }}>
                <button className="login-btn" style={{ flex: 1 }} type="submit" disabled={loading}>{loading ? "載入中..." : "進入校稿"}</button>
                <button type="button" className={`copy-link-btn ${copyStatus === "link" ? "success-border" : ""}`} style={{ flex: 1 }} onClick={handleCopyLink}>{copyStatus === "link" ? "✓ 已複製連結" : "🔗 複製專屬連結"}</button>
              </div>
            </form>
            {error && <p className="text-red mt-4">{error}</p>}
          </div>
        </div>
      </React.Fragment>
    );
  }

  if (!gatePassed) {
    return (
      <React.Fragment>
        <style>{GLOBAL_STYLES}</style>
        <div className="viewport-modal">
          <div className="login-box text-left">
            <h2 className="brand-title">Copyright Notice 著作權聲明</h2>
            <div className="legal-content">
              <p>1. 本系統顯示即為定稿印刷排版。確認無誤後將由印務工坊直接輸出製作。</p>
              <p>1. Visual simulation of the final physical print layout. Crafting begins immediately upon your approval.</p>
            </div>
            <button className="login-btn w-full mt-4" onClick={() => setGatePassed(true)}>I Agree / 我同意並開始校稿</button>
          </div>
        </div>
      </React.Fragment>
    );
  }

  let baseLeftIndex = albumSpreadIndex;
  let baseRightIndex = albumSpreadIndex;
  if (flipState) {
    baseLeftIndex = flipState.direction === "next" ? flipState.from : flipState.to;
    baseRightIndex = flipState.direction === "next" ? flipState.to : flipState.from;
  }

  const renderPageInner = (photo: Photo | null, pageIdx: number, side: "left" | "right") => {
    if (!photo) return <div className="blank-page">Blank Page 留白</div>;
    const isSingle = checkIsSinglePage(photo, pageIdx);

    if (isSingle) {
      if (pageIdx === 0) {
        if (side === "left") return <div style={{ width: "100%", height: "100%", backgroundColor: "#080808" }} />;
        return (
          <>
            <div className="cover-spine" />
            <div style={{ width: "100%", height: "100%", backgroundColor: "#fff", backgroundImage: `url(${photo.url})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
          </>
        );
      } else {
        if (side === "right") return <div style={{ width: "100%", height: "100%", backgroundColor: "#080808" }} />;
        return (
          <>
            <div className="shadow-right-edge" />
            <div style={{ width: "100%", height: "100%", backgroundColor: "#fff", backgroundImage: `url(${photo.url})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
          </>
        );
      }
    }

    return (
      <>
        {pageIdx === 0 && <div className="cover-spine" />}
        {pageIdx !== 0 && side === "left" && <div className="shadow-right-edge" />}
        {pageIdx !== 0 && side === "right" && <div className="shadow-left-edge" />}
        <div style={{ width: "100%", height: "100%", backgroundColor: "#fff", backgroundImage: `url(${photo.url})`, backgroundSize: "200% 100%", backgroundPosition: side === "left" ? "left center" : "right center", backgroundRepeat: "no-repeat" }} />
      </>
    );
  };

  return (
    <React.Fragment>
      <style>{GLOBAL_STYLES}</style>
      <div className="app-grid-shell" ref={albumRef} tabIndex={0} style={{ outline: 'none' }}>
        
        <header className="header-bar">
          <div className="brand-logo-text-small">CHEN YAN PROOFING</div>
          <button className="logout-btn" onClick={() => { setPhotos([]); setFolderId(""); setGatePassed(false); setShowFinalUI(false); window.history.replaceState({}, '', window.location.pathname); }}>離開 Exit</button>
        </header>

        <main className="stage-center-area">
          <div className="album-book-container" style={{ aspectRatio: dynamicAspectRatio }}>
            <div className={`album-page-base base-left ${baseLeftIndex === 0 ? "is-cover" : ""}`} style={{ visibility: photos[baseLeftIndex] ? "visible" : "hidden" }}>
              {renderPageInner(photos[baseLeftIndex], baseLeftIndex, "left")}
            </div>
            
            <div className={`album-page-base base-right ${baseRightIndex === 0 ? "is-cover" : ""}`} style={{ visibility: photos[baseRightIndex] ? "visible" : "hidden" }}>
              {renderPageInner(photos[baseRightIndex], baseRightIndex, "right")}
            </div>
            
            {flipState && (
              <div className={`album-flipper flipping-${flipState.direction} ${flipState.active ? "active" : ""}`}>
                <div className={`flipper-face flipper-front ${(flipState.direction === "next" ? flipState.from : flipState.to) === 0 ? "is-cover" : ""}`}>
                  {renderPageInner(photos[flipState.from], flipState.from, flipState.direction === "next" ? "right" : "left")}
                </div>
                <div className={`flipper-face flipper-back ${(flipState.direction === "prev" ? flipState.from : flipState.to) === 0 ? "is-cover" : ""}`}>
                  {renderPageInner(photos[flipState.to], flipState.to, flipState.direction === "next" ? "left" : "right")}
                </div>
              </div>
            )}
          </div>
        </main>

        <footer className="footer-controls-area">
          <button className="page-btn" onClick={() => handlePageChange(Math.max(0, albumSpreadIndex - 1))} disabled={albumSpreadIndex === 0 || !!flipState}>← 上一頁</button>
          
          <div className="page-indicator">
            {getIndicatorLabel()}
          </div>

          {albumSpreadIndex < maxSpreads ? (
            <button className="page-btn" onClick={() => handlePageChange(Math.min(maxSpreads, albumSpreadIndex + 1))} disabled={!!flipState}>下一頁 →</button>
          ) : (
            <button className="finish-btn" onClick={() => setShowFinalUI(true)}>✓ 完成校稿 Finish</button>
          )}
        </footer>

      </div>

      {showFinalUI && (
        <div className="modal-overlay">
          <div className="final-modal-box">
            <button className="close-modal-btn" onClick={() => setShowFinalUI(false)}>✕</button>
            <h2 className="brand-title" style={{ textAlign: "center", marginBottom: "10px" }}>Layout Proofing 校稿結果</h2>
            <p className="text-gray text-sm mb-6 text-center">點擊按鈕複製訊息，直接貼回與我們的 WhatsApp / Line 溝通群組中。</p>
            <div className="action-cards-container">
              <div className="action-card">
                <h3 className="card-title text-gold">✅ 選項一：校稿沒有問題</h3>
                <p className="card-desc">相冊跨頁排版皆無誤，請印務團隊照此定稿版本進行印刷製作。</p>
                <button className={`copy-btn ${copyStatus === "approve" ? "success" : ""}`} onClick={() => handleCopyText("approve")}>{copyStatus === "approve" ? "✓ 已複製！(請貼至溝通群)" : "📋 校稿無誤，請繼續製作"}</button>
              </div>
              <div className="action-card">
                <h3 className="card-title text-red">⚠️ 選項二：希望更換或調整</h3>
                <p className="card-desc">請在下方填寫您希望微調的內容（例如：第3跨頁左邊獨照想更換）。</p>
                <textarea className="feedback-textarea" placeholder="請在此說明希望調整的內容..." value={feedbackText} onChange={e => setFeedbackText(e.target.value)} />
                <button className={`copy-btn outline ${copyStatus === "feedback" ? "success-outline" : ""}`} onClick={() => handleCopyText("feedback")}>{copyStatus === "feedback" ? "✓ 已複製！(請貼至溝通群)" : "📋 複製調整內容說明"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}