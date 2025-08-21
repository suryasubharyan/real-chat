import React, { useEffect, useRef, useState } from "react";
import socket from "../socket";

export default function RandomChat({ mode = "video", onExit }) {
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const pcRef = useRef(null);

  const [status, setStatus] = useState("Searching for a partner...");
  const [connecting, setConnecting] = useState(true);

  // Utility: handle remote tracks
  const handleRemoteTrack = (event) => {
    if (remoteRef.current) {
      try { remoteRef.current.srcObject = event.streams[0]; } catch {}
    }
    setStatus("Connected");
    setConnecting(false);
  };

  // Utility: send ICE candidate
  const handleIceCandidate = (event) => {
    if (event.candidate) socket.emit("iceCandidate", event.candidate);
  };

  // Setup peer connection
  useEffect(() => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    pcRef.current = pc;

    // get user media
    navigator.mediaDevices.getUserMedia({ video: mode === "video", audio: true })
      .then(stream => {
        if (localRef.current) localRef.current.srcObject = stream;
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
      })
      .catch(() => setStatus("Unable to access camera/microphone"));

    pc.ontrack = handleRemoteTrack;
    pc.onicecandidate = handleIceCandidate;

    // Signaling events
    socket.emit("findStranger", { mode });

    const offerHandler = async (offer) => {
      try {
        await pc.setRemoteDescription(offer);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit("answer", answer);
      } catch (err) { console.error(err); }
    };

    const answerHandler = async (answer) => {
      try { await pc.setRemoteDescription(answer); } catch { }
    };

    const candidateHandler = async (candidate) => {
      try { await pc.addIceCandidate(candidate); } catch {}
    };

    const matchedHandler = async ({ initiator }) => {
      if (initiator) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit("offer", offer);
      }
    };

    const noMatchHandler = () => { setStatus("No partner found, try again."); setConnecting(false); };
    const partnerLeftHandler = () => { setStatus("Partner left. You can try again."); setConnecting(false); };

    socket.on("offer", offerHandler);
    socket.on("answer", answerHandler);
    socket.on("iceCandidate", candidateHandler);
    socket.on("matched", matchedHandler);
    socket.on("noMatch", noMatchHandler);
    socket.on("partnerLeft", partnerLeftHandler);

    return () => {
      socket.emit("leaveStranger");
      pc.close();
      pcRef.current = null;
      socket.off("offer", offerHandler);
      socket.off("answer", answerHandler);
      socket.off("iceCandidate", candidateHandler);
      socket.off("matched", matchedHandler);
      socket.off("noMatch", noMatchHandler);
      socket.off("partnerLeft", partnerLeftHandler);
    };
  }, [mode]);

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", background:"#000", color:"white" }}>
      <header style={{ padding:14, borderBottom:"1px solid #111", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <strong>{mode === "video" ? "Random Video Chat" : "Random Audio Chat"}</strong>
        <span style={{ fontSize:13, color:"#9CA3AF" }}>{status}</span>
      </header>

      <main style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:20, padding:20 }}>
        {mode === "video" ? (
          <>
            <video ref={localRef} autoPlay muted playsInline style={{ width:300, borderRadius:8, background:"#111" }} />
            <video ref={remoteRef} autoPlay playsInline style={{ width:300, borderRadius:8, background:"#111" }} />
          </>
        ) : (
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:18, marginBottom:10 }}>{status}</div>
            <div>Audio only — connect to a random partner</div>
            <audio ref={remoteRef} autoPlay />
          </div>
        )}
      </main>

      <footer style={{ padding:14, borderTop:"1px solid #111", display:"flex", justifyContent:"center" }}>
        <button onClick={onExit} style={{ padding:"10px 16px", background:"#ef4444", color:"white", border:"none", borderRadius:8, cursor:"pointer" }}>
          End Chat
        </button>
      </footer>
    </div>
  );
}
