'use strict';
// Phones used as microphones, connected directly over the local network.
const phones = {
  count: 0,

  async answer(offer) {
    if (this.count >= 6) throw new Error('Enough microphones');
    const pc = new RTCPeerConnection();
    this.count++;
    let stream, player;
    const end = () => {
      if (!pc.connectionState || pc.ended) return;
      pc.ended = true;
      this.count--;
      if (stream) mic.remove(stream);
      if (player) player.srcObject = null;
      pc.close();
      showMic();
    };
    pc.addEventListener('track', ({ track, receiver }) => {
      if (track.kind !== 'audio' || stream) return;
      receiver.jitterBufferTarget = 0; // singers need the shortest delay
      stream = new MediaStream([track]);
      // Remote sound only flows into Web Audio while an element also plays it.
      player = Object.assign(new Audio(), { muted: true, srcObject: stream });
      player.play().catch(() => {});
      mic.add(stream);
    });
    pc.addEventListener('connectionstatechange', () => {
      if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) end();
    });
    setTimeout(() => { if (pc.connectionState !== 'connected') end(); }, 15000);
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: offer });
      await pc.setLocalDescription();
      if (pc.iceGatheringState !== 'complete') {
        await new Promise((done) => {
          pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') done(); });
          setTimeout(done, 1500);
        });
      }
    } catch (e) { end(); throw e; }
    showMic();
    return pc.localDescription.sdp;
  },
};
