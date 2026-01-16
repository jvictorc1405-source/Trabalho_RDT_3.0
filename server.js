import dgram from "dgram";
import { checksum } from "./checksum.js";

const server = dgram.createSocket("udp4");
const HOST = "127.0.0.1";
const PORT = 5000;

let expected = 0;

server.on("message", (msg, rinfo) => {
  const parts = msg.toString().split("|");
  if (parts.length !== 3) {
    console.log("[SERVER] Formato inválido — ignorado.");
    return;
  }

  const data = Buffer.from(parts[0]);
  const seq = Number(parts[1]);
  const recvCk = Number(parts[2]);
  const calc = checksum(data);

  console.log(`\n[SERVER] --- PACOTE RECEBIDO ---`);
  console.log(`[SERVER] Conteúdo: ${data}`);
  console.log(`[SERVER] Seq: ${seq}`);
  console.log(`[SERVER] Checksum Recebido: ${recvCk} | Calculado: ${calc}`);

  if (calc !== recvCk) {
    console.log("[SERVER] ERRO: Pacote corrompido. Ignorando.");
    return;
  }

  if (seq === expected) {
    console.log("[SERVER] Pacote correto. Enviando ACK.");
    server.send(`ACK|${seq}`, rinfo.port, rinfo.address);
    expected = 1 - expected;
  } else {
    console.log("[SERVER] Pacote repetido. Reenviando ACK antigo.");
    server.send(`ACK|${1 - expected}`, rinfo.port, rinfo.address);
  }
});

server.bind(PORT, HOST, () => {
  console.log(`[SERVER] Servidor UDP rodando em ${HOST}:${PORT}`);
});
