// MODE: 1 normal, 2 corromper, 3 atrasar, 4 perder pacote
export const applyChannel = (packet, MODE, callback) => {
  if (MODE === 2) {
    console.log("[CANAL] Corrupção forçada.");
    packet = packet.replace("|", "X");
  }

  if (MODE === 3) {
    console.log("[CANAL] Atraso artificial (2s).");
    return setTimeout(() => callback(packet), 2000);
  }

  if (MODE === 4) {
    console.log("[CANAL] Perda simulada. Nada enviado.");
    return;
  }

  callback(packet);
};
